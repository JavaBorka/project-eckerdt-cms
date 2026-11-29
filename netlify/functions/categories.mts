import { getDatabase } from "@netlify/database";
import type { Config } from "@netlify/functions";

// PostgreSQL row shape (snake_case)
interface CategoryRow {
  id: number;
  name: string;
  is_system: boolean;
}

// OpenAPI response shape (camelCase)
interface Category {
  id: number;
  name: string;
  isSystem: boolean;
}

export default async (request: Request) => {
  // Support GET and POST only.
  if (request.method !== "GET" && request.method !== "POST") {
    return Response.json(
      { message: "Method not allowed" },
      { status: 405, headers: { Allow: "GET, POST" } },
    );
  }

  try {
    // GET: Retrieve all categories.
    if (request.method === "GET") {
      const db = getDatabase();
      const rows = await db.sql<CategoryRow>`
        SELECT id, name, is_system
        FROM categories
        ORDER BY name ASC
      `;

      const categories: Category[] = rows.map((row) => ({
        id: row.id,
        name: row.name,
        isSystem: row.is_system,
      }));

      return Response.json(categories, { status: 200 });
    }

    // POST: Read and validate the JSON body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json({ message: "Invalid JSON body" }, { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return Response.json(
        { message: "Request body must be an object" },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    if (typeof input.name !== "string") {
      return Response.json(
        { message: "Category name is required and must be a string" },
        { status: 400 },
      );
    }

    const name = input.name.trim();

    if (name.length < 1 || name.length > 255) {
      return Response.json(
        { message: "Category name must contain 1 to 255 characters" },
        { status: 400 },
      );
    }

    // POST: Insert the validated category into PostgreSQL.
    // The database generates id and uses is_system = false by default.
    const db = getDatabase();
    const insertedRows = await db.sql<CategoryRow>`
      INSERT INTO categories (name)
      VALUES (${name})
      ON CONFLICT DO NOTHING
      RETURNING id, name, is_system
    `;

    // A conflicting category name was not inserted.
    if (insertedRows.length === 0) {
      return Response.json(
        { message: "Category name already exists" },
        { status: 400 },
      );
    }

    const row = insertedRows[0];
    const category: Category = {
      id: row.id,
      name: row.name,
      isSystem: row.is_system,
    };

    return Response.json(category, { status: 201 });
  } catch (error) {
    console.error("Categories API error:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/cms/categories",
};
