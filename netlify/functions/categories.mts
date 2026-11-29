import { getDatabase } from "@netlify/database";
import type { Config, Context } from "@netlify/functions";

// PostgreSQL row shape (snake_case)
interface CategoryRow {
  id: number;
  name: string;
  is_system: boolean;
}

// API response shape (camelCase)
interface Category {
  id: number;
  name: string;
  isSystem: boolean;
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    isSystem: row.is_system,
  };
}

function readCategoryName(body: unknown): string | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }

  const input = body as Record<string, unknown>;
  if (typeof input.name !== "string") {
    return null;
  }

  const name = input.name.trim();
  return name.length >= 1 && name.length <= 255 ? name : null;
}

export default async (request: Request, context: Context) => {
  const idParam = context.params.id;
  const isItemRoute = idParam !== undefined;
  const allowedMethods = isItemRoute ? "PUT" : "GET, POST";

  if (
    (isItemRoute && request.method !== "PUT") ||
    (!isItemRoute && request.method !== "GET" && request.method !== "POST")
  ) {
    return Response.json(
      { message: "Method not allowed" },
      { status: 405, headers: { Allow: allowedMethods } },
    );
  }

  try {
    const db = getDatabase();

    // GET /api/cms/categories
    if (request.method === "GET") {
      const rows = await db.sql<CategoryRow>`
        SELECT id, name, is_system
        FROM categories
        ORDER BY name ASC
      `;

      return Response.json(rows.map(toCategory), { status: 200 });
    }

    // PUT /api/cms/categories/:id — validate ID from the URL.
    let categoryId: number | undefined;
    if (isItemRoute) {
      if (!/^-?\d+$/.test(idParam)) {
        return Response.json(
          { message: "Category ID must be an integer" },
          { status: 400 },
        );
      }

      categoryId = Number(idParam);
      if (!Number.isSafeInteger(categoryId)) {
        return Response.json(
          { message: "Invalid category ID" },
          { status: 400 },
        );
      }

      // The Unknown system category is protected.
      if (categoryId === -1) {
        return Response.json(
          { message: "System category cannot be modified" },
          { status: 400 },
        );
      }
    }

    // POST and PUT both use CategoryInput: { name: string }.
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ message: "Invalid JSON body" }, { status: 400 });
    }

    const name = readCategoryName(body);
    if (name === null) {
      return Response.json(
        {
          message:
            "Category name must be a string of 1 to 255 non-whitespace characters",
        },
        { status: 400 },
      );
    }

    // POST /api/cms/categories
    if (request.method === "POST") {
      const insertedRows = await db.sql<CategoryRow>`
        INSERT INTO categories (name)
        VALUES (${name})
        ON CONFLICT DO NOTHING
        RETURNING id, name, is_system
      `;

      if (insertedRows.length === 0) {
        return Response.json(
          { message: "Category name already exists" },
          { status: 400 },
        );
      }

      return Response.json(toCategory(insertedRows[0]), { status: 201 });
    }

    // PUT /api/cms/categories/:id
    // Protect system rows in the SQL statement as well as above.
    const updatedRows = await db.sql<CategoryRow>`
      UPDATE categories
      SET name = ${name}
      WHERE id = ${categoryId!} AND is_system = false
      RETURNING id, name, is_system
    `;

    if (updatedRows.length > 0) {
      return Response.json(toCategory(updatedRows[0]), { status: 200 });
    }

    // No row was updated: distinguish a missing ID from a protected row.
    const matchingRows = await db.sql<CategoryRow>`
      SELECT id, name, is_system
      FROM categories
      WHERE id = ${categoryId!}
    `;

    if (matchingRows.length > 0 && matchingRows[0].is_system) {
      return Response.json(
        { message: "System category cannot be modified" },
        { status: 400 },
      );
    }

    return Response.json({ message: "Category not found" }, { status: 404 });
  } catch (error) {
    // PostgreSQL unique-constraint violation (SQLSTATE 23505).
    // Error wrappers vary, so inspect the error and its immediate cause.
    const err = error as { code?: string; cause?: { code?: string } };
    if (err?.code === "23505" || err?.cause?.code === "23505") {
      return Response.json(
        { message: "Category name already exists" },
        { status: 400 },
      );
    }

    console.error("Categories API error:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
};

export const config: Config = {
  path: ["/api/cms/categories", "/api/cms/categories/:id"],
};
