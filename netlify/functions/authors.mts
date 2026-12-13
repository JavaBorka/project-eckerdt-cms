import { getDatabase } from "@netlify/database";
import type { Config, Context } from "@netlify/functions";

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

function readAuthorId(param: string): number | FieldError {
  if (param !== param.trim() || !/^-?\d+$/.test(param)) {
    return {
      field: "id",
      code: "INVALID_FORMAT",
      message: "Use an integer author ID.",
    };
  }
  const id = Number(param);
  if (id !== -1 && (id < 1 || id > 2_147_483_647)) {
    return {
      field: "id",
      code: "OUT_OF_RANGE",
      message: "Author ID is out of range.",
    };
  }
  return id;
}

function validationError(errors: FieldError[]) {
  return Response.json(
    { code: "VALIDATION_FAILED", message: "Check the request fields.", errors },
    { status: 400 },
  );
}

function protectedAuthor() {
  return Response.json(
    {
      code: "AUTHOR_PROTECTED",
      message: "The Unknown author cannot be modified or deleted",
    },
    { status: 400 },
  );
}

function authorNotFound() {
  return Response.json(
    { code: "AUTHOR_NOT_FOUND", message: "Author not found" },
    { status: 404 },
  );
}

function authorNameConflict() {
  return Response.json(
    { code: "AUTHOR_NAME_CONFLICT", message: "Author name already exists" },
    { status: 400 },
  );
}

function isAuthorNameConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "authors_name_normalized_uq"
  );
}

function logAuthorFailure(message: string, method: string, error: unknown) {
  const code =
    error instanceof Error && "code" in error ? error.code : undefined;
  // Error objects can contain SQL and input values.
  console.error(message, {
    method,
    sqlState:
      typeof code === "string" &&
      code.length === 5 &&
      /^[0-9A-Z]{5}$/.test(code)
        ? code
        : undefined,
  });
}

async function deleteAuthor(authorId: number) {
  const client = await getDatabase().pool.connect();
  let transactionActive = false;
  let discardClient = false;

  try {
    await client.query("BEGIN");
    transactionActive = true;

    // Lock the author while moving its articles so a new reference cannot slip in.
    const existing = await client.query<{ id: number }>(
      "SELECT id FROM authors WHERE id = $1 FOR UPDATE",
      [authorId],
    );
    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionActive = false;
      return authorNotFound();
    }

    await client.query(
      "UPDATE articles SET author_id = $1, updated_at = NOW() WHERE author_id = $2",
      [-1, authorId],
    );
    await client.query("DELETE FROM authors WHERE id = $1", [authorId]);
    await client.query("COMMIT");
    transactionActive = false;
    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    if (transactionActive) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        discardClient = true;
        logAuthorFailure(
          "Author deletion rollback failed",
          "DELETE",
          rollbackError,
        );
      }
    } else {
      discardClient = true;
    }
    throw error;
  } finally {
    if (discardClient) client.release(true);
    else client.release();
  }
}

export default async (request: Request, context: Context) => {
  const { method } = request;
  const idParam = context.params.id;
  const isItemRoute = idParam !== undefined;
  const allowedMethods = isItemRoute ? "PUT, DELETE" : "GET, POST";
  if (
    (isItemRoute && method !== "PUT" && method !== "DELETE") ||
    (!isItemRoute && method !== "GET" && method !== "POST")
  ) {
    return Response.json(
      { code: "METHOD_NOT_ALLOWED", message: "Method not allowed" },
      { status: 405, headers: { Allow: allowedMethods } },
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

    if (idParam !== undefined && method === "DELETE") {
      const authorId = readAuthorId(idParam);
      if (typeof authorId !== "number") return validationError([authorId]);
      if (authorId === -1) return protectedAuthor();
      return await deleteAuthor(authorId);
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

    const authorId = idParam === undefined ? undefined : readAuthorId(idParam);
    const input = readAuthorInput(body);
    if (typeof authorId === "object" || "errors" in input) {
      const errors = "errors" in input ? input.errors : [];
      if (typeof authorId === "object") errors.unshift(authorId);
      return validationError(errors);
    }
    if (authorId === -1) return protectedAuthor();

    const db = getDatabase();
    if (authorId === undefined) {
      const rows = await db.sql<AuthorRow>`
        INSERT INTO authors (name)
        VALUES (${input.name})
        ON CONFLICT (lower(btrim(name))) DO NOTHING
        RETURNING id, name
      `;
      if (rows.length === 0) return authorNameConflict();
      return Response.json(toAuthor(rows[0]), { status: 201 });
    }

    const rows = await db.sql<AuthorRow>`
      UPDATE authors
      SET name = ${input.name}
      WHERE id = ${authorId}
      RETURNING id, name
    `;
    if (rows.length === 0) return authorNotFound();
    return Response.json(toAuthor(rows[0]), { status: 200 });
  } catch (error) {
    const cause =
      typeof error === "object" && error !== null && "cause" in error
        ? error.cause
        : undefined;
    if (
      method === "PUT" &&
      (isAuthorNameConflict(error) || isAuthorNameConflict(cause))
    ) {
      return authorNameConflict();
    }
    logAuthorFailure(
      isItemRoute
        ? "Author item request failed"
        : "Author collection request failed",
      method,
      error,
    );
    return Response.json(
      { code: "INTERNAL_ERROR", message: "Internal server error" },
      { status: 500 },
    );
  }
};

export const config: Config = {
  path: ["/api/cms/authors", "/api/cms/authors/:id"],
};
