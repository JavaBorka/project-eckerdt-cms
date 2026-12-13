import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import type { TestContext } from "node:test";
import type { Context } from "@netlify/functions";

const author = { id: 12, name: "José" };
const sql = mock.fn<(strings: TemplateStringsArray, ...values: unknown[]) => Promise<typeof author[]>>(
  async () => { throw new Error("Unexpected SQL call"); },
);
type TransactionClient = {
  query: (statement: string, values?: number[]) => Promise<{ rows: { id: number }[] }>;
  release: (discard?: boolean) => void;
};
const connect = mock.fn(async (): Promise<TransactionClient> => {
  throw new Error("Unexpected connection checkout");
});
const getDatabase = mock.fn(() => ({ sql, pool: { connect } }));
mock.module("@netlify/database", { namedExports: { getDatabase } });

const { config, default: handler } = await import("../netlify/functions/authors.mts");

beforeEach(() => {
  getDatabase.mock.resetCalls();
  sql.mock.resetCalls();
  connect.mock.resetCalls();
});

function request(method: string, body?: string, id?: string) {
  const path = id === undefined ? "/api/cms/authors" : "/api/cms/authors/" + encodeURIComponent(id);
  return handler(
    new Request("http://localhost" + path, {
      method,
      ...(body === undefined ? {} : { body, headers: { "Content-Type": "application/json" } }),
    }),
    // The test supplies the route parameters normally set by Netlify.
    { params: id === undefined ? {} : { id } } as Context,
  );
}

test("GET lists authors by name with Unknown last and maps only id and name", async () => {
  assert.deepEqual(config.path, ["/api/cms/authors", "/api/cms/authors/:id"]);
  const rows = [
    { ...author, extra: true },
    { id: 23, name: "Zoe" },
    { id: -1, name: "Unknown" },
  ];
  sql.mock.mockImplementationOnce(async () => rows);
  const response = await request("GET");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [author, { id: 23, name: "Zoe" }, { id: -1, name: "Unknown" }]);
  assert.equal(sql.mock.callCount(), 1);
  assert.match(sql.mock.calls[0].arguments[0].join(""), /ORDER BY \(id = -1\) ASC, name ASC/);
});

test("POST trims the submitted name and returns the created author", async () => {
  sql.mock.mockImplementationOnce(async () => [author]);
  const response = await request("POST", '{"name":" José "}');
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), author);
  assert.equal(sql.mock.callCount(), 1);
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), ["José"]);
});

test("POST accepts a name with 255 Unicode code points", async () => {
  const name = "🌿".repeat(255);
  sql.mock.mockImplementationOnce(async () => [{ ...author, name }]);
  const response = await request("POST", JSON.stringify({ name }));
  assert.equal(response.status, 201);
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), [name]);
});

test("POST reports malformed JSON before accessing the database", async () => {
  const response = await request("POST", '{"name":');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { code: "INVALID_JSON", message: "Invalid JSON body" });
  assert.equal(getDatabase.mock.callCount(), 0);
});

test("POST reports all invalid fields before accessing the database", async (t) => {
  const cases = [
    { body: [], expected: [["body", "INVALID_TYPE"]] },
    { body: {}, expected: [["name", "REQUIRED"]] },
    { body: { name: 7 }, expected: [["name", "INVALID_TYPE"]] },
    { body: { name: " " }, expected: [["name", "REQUIRED"]] },
    { body: { name: " " + "a".repeat(255) }, expected: [["name", "TOO_LONG"]] },
    { body: { name: "José", isSystem: true }, expected: [["isSystem", "UNEXPECTED_FIELD"]] },
    { body: { name: " ", id: 12 }, expected: [["id", "UNEXPECTED_FIELD"], ["name", "REQUIRED"]] },
  ];
  for (const { body, expected } of cases) {
    await t.test(JSON.stringify(expected), async () => {
      const response = await request("POST", JSON.stringify(body));
      assert.equal(response.status, 400);
      const error = await response.json();
      assert(error && typeof error === "object" && "code" in error && "message" in error && "errors" in error);
      assert.equal(error.code, "VALIDATION_FAILED");
      assert.equal(typeof error.message, "string");
      assert(Array.isArray(error.errors));
      const fieldErrors: unknown[] = error.errors;
      assert.deepEqual(fieldErrors.map((entry) => {
        assert(entry && typeof entry === "object" && "field" in entry && "code" in entry && "message" in entry);
        assert.equal(typeof entry.message, "string");
        return [entry.field, entry.code];
      }), expected);
      assert.equal(getDatabase.mock.callCount(), 0);
    });
  }
});

test("POST maps a normalized name conflict to 400", async () => {
  sql.mock.mockImplementationOnce(async () => []);
  const response = await request("POST", '{"name":"josé"}');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    code: "AUTHOR_NAME_CONFLICT",
    message: "Author name already exists",
  });
  assert.match(sql.mock.calls[0].arguments[0].join(""), /ON CONFLICT \(lower\(btrim\(name\)\)\) DO NOTHING/);
});

test("Unsupported methods return 405 and Allow before body validation or database access", async () => {
  const response = await request("PATCH", '{"name":');
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "GET, POST");
  assert.deepEqual(await response.json(), { code: "METHOD_NOT_ALLOWED", message: "Method not allowed" });
  assert.equal(getDatabase.mock.callCount(), 0);
});

test("Unexpected failures return 500 and log only sanitized diagnostics", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  for (const method of ["GET", "POST"]) {
    sql.mock.mockImplementationOnce(async () => {
      throw Object.assign(new Error("Fixture secret and raw SQL"), {
        code: "23505",
        detail: "Fixture input value",
        constraint: "authors_pkey",
      });
    });
    const response = await request(method, method === "POST" ? '{"name":"José"}' : undefined);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { code: "INTERNAL_ERROR", message: "Internal server error" });
  }
  assert.deepEqual(log.mock.calls.map(({ arguments: args }) => args), [
    ["Author collection request failed", { method: "GET", sqlState: "23505" }],
    ["Author collection request failed", { method: "POST", sqlState: "23505" }],
  ]);
});

test("PUT renames an author using the validated ID and trimmed name", async () => {
  const renamed = { ...author, name: "Ada" };
  sql.mock.mockImplementationOnce(async () => [renamed]);
  const response = await request("PUT", '{"name":" Ada "}', "12");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), renamed);
  assert.equal(sql.mock.callCount(), 1);
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), ["Ada", 12]);
  assert.match(sql.mock.calls[0].arguments[0].join(""), /UPDATE authors/);
});

test("PUT reports an invalid ID, blank name and extra property together", async () => {
  const response = await request("PUT", '{"name":" ","isSystem":true}', "0");
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    code: "VALIDATION_FAILED",
    message: "Check the request fields.",
    errors: [
      { field: "id", code: "OUT_OF_RANGE", message: "Author ID is out of range." },
      { field: "isSystem", code: "UNEXPECTED_FIELD", message: "Only the name field is accepted." },
      { field: "name", code: "REQUIRED", message: "Provide an author name." },
    ],
  });
  assert.equal(getDatabase.mock.callCount(), 0);
});

test("PUT rejects malformed JSON before accessing the database", async () => {
  const response = await request("PUT", '{"name":', "12");
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { code: "INVALID_JSON", message: "Invalid JSON body" });
  assert.equal(getDatabase.mock.callCount(), 0);
});

test("PUT maps the author-name index violation to a conflict", async () => {
  const cause = Object.assign(new Error("Fixture name"), {
    code: "23505", constraint: "authors_name_normalized_uq",
  });
  for (const error of [cause, new Error("Query failed", { cause })]) {
    sql.mock.mockImplementationOnce(async () => { throw error; });
    const response = await request("PUT", '{"name":"Ada"}', "12");
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { code: "AUTHOR_NAME_CONFLICT", message: "Author name already exists" });
  }
});

test("PUT treats an unrelated unique violation as an internal error", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  sql.mock.mockImplementationOnce(async () => {
    throw Object.assign(new Error("Fixture details"), { code: "23505", constraint: "authors_pkey" });
  });
  const response = await request("PUT", '{"name":"Ada"}', "12");
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { code: "INTERNAL_ERROR", message: "Internal server error" });
  assert.deepEqual(log.mock.calls[0].arguments, ["Author item request failed", { method: "PUT", sqlState: "23505" }]);
});

test("PUT accepts the largest PostgreSQL integer ID and returns 404 for a missing author", async () => {
  sql.mock.mockImplementationOnce(async () => []);
  const response = await request("PUT", '{"name":"Ada"}', "2147483647");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { code: "AUTHOR_NOT_FOUND", message: "Author not found" });
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), ["Ada", 2_147_483_647]);
});

test("PUT and DELETE reject invalid IDs before accessing the database", async (t) => {
  for (const id of ["abc", "0", "-2", "2147483648", "12\n"]) {
    for (const method of ["PUT", "DELETE"]) {
      await t.test(method + " " + JSON.stringify(id), async () => {
        const response = await request(method, method === "PUT" ? '{"name":"Ada"}' : undefined, id);
        assert.equal(response.status, 400);
        const invalidFormat = id === "abc" || id === "12\n";
        assert.deepEqual(await response.json(), {
          code: "VALIDATION_FAILED",
          message: "Check the request fields.",
          errors: [{
            field: "id",
            code: invalidFormat ? "INVALID_FORMAT" : "OUT_OF_RANGE",
            message: invalidFormat ? "Use an integer author ID." : "Author ID is out of range.",
          }],
        });
        assert.equal(getDatabase.mock.callCount(), 0);
      });
    }
  }
});

test("PUT and DELETE protect the Unknown author", async () => {
  for (const method of ["PUT", "DELETE"]) {
    const response = await request(method, method === "PUT" ? '{"name":"Ada"}' : undefined, "-1");
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      code: "AUTHOR_PROTECTED",
      message: "The Unknown author cannot be modified or deleted",
    });
  }
  assert.equal(getDatabase.mock.callCount(), 0);
});

test("Unsupported item methods return 405 and Allow before touching the database", async () => {
  const response = await request("GET", undefined, "12");
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "PUT, DELETE");
  assert.deepEqual(await response.json(), { code: "METHOD_NOT_ALLOWED", message: "Method not allowed" });
  assert.equal(getDatabase.mock.callCount(), 0);
});

const lockAuthor = "SELECT id FROM authors WHERE id = $1 FOR UPDATE";
const reassignArticles = "UPDATE articles SET author_id = $1, updated_at = NOW() WHERE author_id = $2";
const deleteAuthor = "DELETE FROM authors WHERE id = $1";

function mockTransaction(t: TestContext, rows: { id: number }[], failAt: string[] = []) {
  const query = t.mock.fn<TransactionClient["query"]>(async (statement) => {
    if (failAt.includes(statement)) {
      throw Object.assign(new Error("Fixture database details"), { code: "23503" });
    }
    return { rows: statement === lockAuthor ? rows : [] };
  });
  const release = t.mock.fn<TransactionClient["release"]>();
  connect.mock.mockImplementationOnce(async () => ({ query, release }));
  return { query, release };
}

test("DELETE locks the author, reassigns articles with a new timestamp and commits", async (t) => {
  const { query, release } = mockTransaction(t, [{ id: 12 }]);
  const response = await request("DELETE", undefined, "12");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(connect.mock.callCount(), 1);
  assert.deepEqual(query.mock.calls.map(({ arguments: args }) => args), [
    ["BEGIN"], [lockAuthor, [12]], [reassignArticles, [-1, 12]], [deleteAuthor, [12]], ["COMMIT"],
  ]);
  assert.deepEqual(release.mock.calls.map(({ arguments: args }) => args), [[]]);
});

test("DELETE rolls back and returns 404 for a missing author", async (t) => {
  const { query, release } = mockTransaction(t, []);
  const response = await request("DELETE", undefined, "12");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { code: "AUTHOR_NOT_FOUND", message: "Author not found" });
  assert.deepEqual(query.mock.calls.map(({ arguments: args }) => args), [
    ["BEGIN"], [lockAuthor, [12]], ["ROLLBACK"],
  ]);
  assert.equal(release.mock.callCount(), 1);
});

test("DELETE rolls back after a failed removal and returns a sanitized 500", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const { query, release } = mockTransaction(t, [{ id: 12 }], [deleteAuthor]);
  const response = await request("DELETE", undefined, "12");
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { code: "INTERNAL_ERROR", message: "Internal server error" });
  assert.deepEqual(query.mock.calls.map(({ arguments: args }) => args), [
    ["BEGIN"], [lockAuthor, [12]], [reassignArticles, [-1, 12]], [deleteAuthor, [12]], ["ROLLBACK"],
  ]);
  assert.deepEqual(release.mock.calls.map(({ arguments: args }) => args), [[]]);
  assert.deepEqual(log.mock.calls[0].arguments, ["Author item request failed", { method: "DELETE", sqlState: "23503" }]);
});

test("DELETE discards the connection if rollback fails", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const { release } = mockTransaction(t, [{ id: 12 }], [deleteAuthor, "ROLLBACK"]);
  const response = await request("DELETE", undefined, "12");
  assert.equal(response.status, 500);
  assert.deepEqual(release.mock.calls.map(({ arguments: args }) => args), [[true]]);
  assert.deepEqual(log.mock.calls.map(({ arguments: args }) => args), [
    ["Author deletion rollback failed", { method: "DELETE", sqlState: "23503" }],
    ["Author item request failed", { method: "DELETE", sqlState: "23503" }],
  ]);
});
