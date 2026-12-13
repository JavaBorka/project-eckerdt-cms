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

function validationError(errors: FieldError[]) {
  return Response.json(
    { code: "VALIDATION_FAILED", message: "Check the request fields.", errors },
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

  // Count Unicode code points in the submitted value, including surrounding whitespace.
  if ([...body.name].length > 255) {
    return { error: { field: "name", code: "TOO_LONG", message: "Use at most 255 characters." } };
  }
  const name = body.name.trim();
  if (!name) {
    return { error: { field: "name", code: "REQUIRED", message: "Provide a category name." } };
  }
  return { name };
}

function readCategoryId(param: string): number | FieldError {
  if (param !== param.trim() || !/^-?\d+$/.test(param)) {
    return { field: "id", code: "INVALID_FORMAT", message: "Use an integer category ID." };
  }

  const id = Number(param);
  if (id !== -1 && (id < 1 || id > 2_147_483_647)) {
    return { field: "id", code: "OUT_OF_RANGE", message: "Category ID is out of range." };
  }
  return id;
}

function isCategoryNameConflict(error: unknown): boolean {
  return typeof error === "object" && error !== null &&
    "code" in error && error.code === "23505" &&
    "constraint" in error && error.constraint === "categories_name_normalized_uq";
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
    // GET /api/cms/categories
    if (request.method === "GET") {
      const db = getDatabase();
      const rows = await db.sql<CategoryRow>`
        SELECT id, name, is_system
        FROM categories
        ORDER BY (id = -1) ASC, name ASC
      `;

      return Response.json(rows.map(toCategory), { status: 200 });
    }

    // DELETE /api/cms/categories/:id
    // Reassign articles and remove the category in one transaction.
    if (idParam !== undefined && request.method === "DELETE") {
      const categoryId = readCategoryId(idParam);
      if (typeof categoryId !== "number") return validationError([categoryId]);
      if (categoryId === -1) {
        return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be modified or deleted");
      }
      const db = getDatabase();
      const client = await db.pool.connect();

      try {
        await client.query("BEGIN");

        // Lock the category row so concurrent updates/deletes cannot change it
        // between checking its status and deleting it.
        const existing = await client.query<CategoryRow>(
          "SELECT id, name, is_system FROM categories WHERE id = $1 FOR UPDATE",
          [categoryId],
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
          "UPDATE articles SET category_id = $1, updated_at = NOW() WHERE category_id = $2",
          [-1, categoryId],
        );

        // Delete the category only after its articles have been reassigned.
        await client.query(
          "DELETE FROM categories WHERE id = $1 AND is_system = false",
          [categoryId],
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

    const categoryId = idParam === undefined ? undefined : readCategoryId(idParam);
    const categoryInput = readCategoryName(body);
    if (typeof categoryId === "object" || "error" in categoryInput) {
      const errors: FieldError[] = [];
      if (typeof categoryId === "object") errors.push(categoryId);
      if ("error" in categoryInput) errors.push(categoryInput.error);
      return validationError(errors);
    }
    if (categoryId === -1) {
      return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be modified or deleted");
    }
    const { name } = categoryInput;
    const db = getDatabase();

    // POST /api/cms/categories
    if (categoryId === undefined) {
      const insertedRows = await db.sql<CategoryRow>`
        INSERT INTO categories (name)
        VALUES (${name})
        ON CONFLICT (lower(btrim(name))) DO NOTHING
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
      WHERE id = ${categoryId} AND is_system = false
      RETURNING id, name, is_system
    `;

    if (updatedRows.length > 0) {
      return Response.json(toCategory(updatedRows[0]), { status: 200 });
    }

    // No row was updated: distinguish a missing ID from a protected row.
    const matchingRows = await db.sql<CategoryRow>`
      SELECT id, name, is_system
      FROM categories
      WHERE id = ${categoryId}
    `;

    if (matchingRows.length > 0 && matchingRows[0].is_system) {
      return errorResponse(400, "CATEGORY_PROTECTED", "System category cannot be modified");
    }

    return errorResponse(404, "CATEGORY_NOT_FOUND", "Category not found");
  } catch (error) {
    const cause = typeof error === "object" && error !== null && "cause" in error ? error.cause : undefined;
    if (request.method === "PUT" && (isCategoryNameConflict(error) || isCategoryNameConflict(cause))) {
      return errorResponse(400, "CATEGORY_NAME_CONFLICT", "Category name already exists");
    }

    console.error("Categories API error:", error);
    return errorResponse(500, "INTERNAL_ERROR", "Internal server error");
  }
};

export const config: Config = {
  path: ["/api/cms/categories", "/api/cms/categories/:id"],
};
