import { getDatabase } from "@netlify/database";
import type { Config } from "@netlify/functions";

interface AuthorRow {
  id: number;
  name: string;
}

interface Author {
  id: number;
  name: string;
}

interface FieldError {
  field: string;
  code: string;
  message: string;
}

function toAuthor(row: AuthorRow): Author {
  return { id: row.id, name: row.name };
}

function readAuthorInput(
  body: unknown,
): { name: string } | { errors: FieldError[] } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      errors: [
        { field: "body", code: "INVALID_TYPE", message: "Send a JSON object." },
      ],
    };
  }

  const errors = Object.keys(body)
    .filter((field) => field !== "name")
    .map((field) => ({
      field,
      code: "UNEXPECTED_FIELD",
      message: "Only the name field is accepted.",
    }));
  let name = "";

  if (!Object.hasOwn(body, "name")) {
    errors.push({
      field: "name",
      code: "REQUIRED",
      message: "Provide an author name.",
    });
  } else if (!("name" in body) || typeof body.name !== "string") {
    errors.push({
      field: "name",
      code: "INVALID_TYPE",
      message: "Use a string for the author name.",
    });
  } else if (body.name.length > 510 || [...body.name].length > 255) {
    // Code points can use two UTF-16 code units. Skip counting when the input is already too long.
    errors.push({
      field: "name",
      code: "TOO_LONG",
      message: "Use at most 255 characters.",
    });
  } else {
    name = body.name.trim();
    if (!name)
      errors.push({
        field: "name",
        code: "REQUIRED",
        message: "Provide an author name.",
      });
  }

  return errors.length > 0 ? { errors } : { name };
}

export default async (request: Request) => {
  const { method } = request;
  if (method !== "GET" && method !== "POST") {
    return Response.json(
      { code: "METHOD_NOT_ALLOWED", message: "Method not allowed" },
      { status: 405, headers: { Allow: "GET, POST" } },
    );
  }

  try {
    if (method === "GET") {
      const db = getDatabase();
      const rows = await db.sql<AuthorRow>`
        SELECT id, name
        FROM authors
        ORDER BY (id = -1) ASC, name ASC
      `;
      return Response.json(rows.map(toAuthor), { status: 200 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { code: "INVALID_JSON", message: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const input = readAuthorInput(body);
    if ("errors" in input) {
      return Response.json(
        {
          code: "VALIDATION_FAILED",
          message: "Check the request fields.",
          errors: input.errors,
        },
        { status: 400 },
      );
    }

    const db = getDatabase();
    const rows = await db.sql<AuthorRow>`
      INSERT INTO authors (name)
      VALUES (${input.name})
      ON CONFLICT (lower(btrim(name))) DO NOTHING
      RETURNING id, name
    `;
    if (rows.length === 0) {
      return Response.json(
        { code: "AUTHOR_NAME_CONFLICT", message: "Author name already exists" },
        { status: 400 },
      );
    }
    return Response.json(toAuthor(rows[0]), { status: 201 });
  } catch (error) {
    const code =
      error instanceof Error && "code" in error ? error.code : undefined;
    // Log a database error code when available. Error objects can contain SQL and input values.
    console.error("Author collection request failed", {
      method,
      sqlState:
        typeof code === "string" &&
        code.length === 5 &&
        /^[0-9A-Z]{5}$/.test(code)
          ? code
          : undefined,
    });
    return Response.json(
      { code: "INTERNAL_ERROR", message: "Internal server error" },
      { status: 500 },
    );
  }
};

export const config: Config = {
  path: "/api/cms/authors",
};
