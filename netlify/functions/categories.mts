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

interface FieldError {
  field: "body" | "id" | "name";
  code: string;
  message: string;
}

function errorResponse(
  status: 400 | 404 | 405 | 500,
  code: string,
  message: string,
  headers?: Record<string, string>,
) {
  return Response.json({ code, message }, { status, headers });
}

function validationError(error: FieldError) {
  return Response.json(
    { code: "VALIDATION_FAILED", message: "Check the request fields.", errors: [error] },
    { status: 400 },
  );
}

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    isSystem: row.is_system,
  };
}

function readCategoryName(body: unknown): { name: string } | { error: FieldError } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: { field: "body", code: "INVALID_TYPE", message: "Send a JSON object." } };
  }

  if (!("name" in body)) {
    return { error: { field: "name", code: "REQUIRED", message: "Provide a category name." } };
  }
  if (typeof body.name !== "string") {
    return { error: { field: "name", code: "INVALID_TYPE", message: "Use a string for the category name." } };
  }

  const name = body.name.trim();
  if (!name) {
    return { error: { field: "name", code: "REQUIRED", message: "Provide a category name." } };
  }
  if (name.length > 255) {
    return { error: { field: "name", code: "TOO_LONG", message: "Use at most 255 characters." } };
  }
  return { name };
}

export default async (request: Request, context: Context) => {
  const idParam = context.params.id;
  const isItemRoute = idParam !== undefined;
  const allowedMethods = isItemRoute ? "PUT, DELETE" : "GET, POST";

  if (
    (isItemRoute && request.method !== "PUT" && request.method !== "DELETE") ||
    (!isItemRoute && request.method !== "GET" && request.method !== "POST")
  ) {
    return errorResponse(405, "METHOD_NOT_ALLOWED", "Method not allowed", { Allow: allowedMethods });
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

    // PUT or DELETE /api/cms/categories/:id — validate ID from the URL.
    let categoryId: number | undefined;
    if (isItemRoute) {
      if (!/^-?\d+$/.test(idParam)) {
        return validationError({ field: "id", code: "INVALID_FORMAT", message: "Use an integer category ID." });
      }

      categoryId = Number(idParam);
      if (!Number.isSafeInteger(categoryId)) {
        return validationError({ field: "id", code: "OUT_OF_RANGE", message: "Category ID is out of range." });
      }

      // The Unknown system category is protected.
      if (categoryId === -1) {
        return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be modified or deleted");
      }
    }

    // DELETE /api/cms/categories/:id
    // Reassign articles and remove the category in one transaction.
    if (request.method === "DELETE") {
      const client = await db.pool.connect();

      try {
        await client.query("BEGIN");

        // Lock the category row so concurrent updates/deletes cannot change it
        // between checking its status and deleting it.
        const existing = await client.query<CategoryRow>(
          "SELECT id, name, is_system FROM categories WHERE id = $1 FOR UPDATE",
          [categoryId!],
        );

        if (existing.rows.length === 0) {
          await client.query("ROLLBACK");
          return errorResponse(404, "CATEGORY_NOT_FOUND", "Category not found");
        }

        if (existing.rows[0].is_system) {
          await client.query("ROLLBACK");
          return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be deleted");
        }

        // Move every article assigned to this category to protected Unknown.
        await client.query(
          "UPDATE articles SET category_id = $1 WHERE category_id = $2",
          [-1, categoryId!],
        );

        // Delete the category only after its articles have been reassigned.
        await client.query(
          "DELETE FROM categories WHERE id = $1 AND is_system = false",
          [categoryId!],
        );

        await client.query("COMMIT");
        return Response.json({ success: true }, { status: 200 });
      } catch (error) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          console.error(
            "Failed to roll back category deletion:",
            rollbackError,
          );
        }
        throw error;
      } finally {
        client.release();
      }
    }

    // POST and PUT both use CategoryInput: { name: string }.
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse(400, "INVALID_JSON", "Invalid JSON body");
    }

    const categoryInput = readCategoryName(body);
    if ("error" in categoryInput) return validationError(categoryInput.error);
    const { name } = categoryInput;

    // POST /api/cms/categories
    if (request.method === "POST") {
      const insertedRows = await db.sql<CategoryRow>`
        INSERT INTO categories (name)
        VALUES (${name})
        ON CONFLICT DO NOTHING
        RETURNING id, name, is_system
      `;

      if (insertedRows.length === 0) {
        return errorResponse(400, "CATEGORY_NAME_CONFLICT", "Category name already exists");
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
      return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be modified");
    }

    return errorResponse(404, "CATEGORY_NOT_FOUND", "Category not found");
  } catch (error) {
    // PostgreSQL unique-constraint violation (SQLSTATE 23505).
    // Error wrappers vary, so inspect the error and its immediate cause.
    const err = error as { code?: string; cause?: { code?: string } };
    if (err?.code === "23505" || err?.cause?.code === "23505") {
      return errorResponse(400, "CATEGORY_NAME_CONFLICT", "Category name already exists");
    }

    console.error("Categories API error:", error);
    return errorResponse(500, "INTERNAL_ERROR", "Internal server error");
  }
};

export const config: Config = {
  path: ["/api/cms/categories", "/api/cms/categories/:id"],
};
