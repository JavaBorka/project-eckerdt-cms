import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import type { TestContext } from "node:test";
import type { Context } from "@netlify/functions";

const categoryRow = { id: 12, name: "Paintings", is_system: false };
const category = { id: 12, name: "Paintings", isSystem: false };
const unknownRow = { id: -1, name: "Unknown", is_system: true };
const selectForUpdate = "SELECT id, name, is_system FROM categories WHERE id = $1 FOR UPDATE";
const reassignArticles = "UPDATE articles";
const deleteCategory = "DELETE FROM categories";

type TransactionClient = {
  query: (statement: string, values?: number[]) => Promise<{ rows: typeof categoryRow[] }>;
  release: () => void;
};

const sql = mock.fn<(strings: TemplateStringsArray, ...values: unknown[]) => Promise<typeof categoryRow[]>>(
  async () => {
    throw new Error("Unexpected tagged SQL call");
  },
);
const connect = mock.fn(async (): Promise<TransactionClient> => {
  throw new Error("Unexpected connection checkout");
});
mock.module("@netlify/database", {
  namedExports: { getDatabase: () => ({ sql, pool: { connect } }) },
});
const { default: handler } = await import("../netlify/functions/categories.mts");

beforeEach(() => {
  sql.mock.resetCalls();
  connect.mock.resetCalls();
});

function request(method: string, id?: string, body?: string) {
  const url = new URL("http://localhost/api/cms/categories");
  if (id !== undefined) url.pathname += "/" + id;
  const options = body === undefined
    ? { method }
    : { method, body, headers: { "Content-Type": "application/json" } };
  // The handler only reads params. Netlify supplies the rest of Context at runtime.
  const context = { params: id === undefined ? {} : { id } } as Context;
  return handler(new Request(url, options), context);
}

function mockTransaction(
  t: TestContext,
  rows: typeof categoryRow[],
  deleteError?: Error,
) {
  const query = t.mock.fn<TransactionClient["query"]>(async (statement) => {
    const sql = statement.replace(/\s+/g, " ").trim();
    if (sql === selectForUpdate) return { rows };
    if (sql.startsWith(deleteCategory) && deleteError) throw deleteError;
    return { rows: [] };
  });
  const release = t.mock.fn();
  connect.mock.mockImplementationOnce(async () => ({ query, release }));
  return { query, release };
}

function transactionSteps(query: ReturnType<typeof mockTransaction>["query"]) {
  return query.mock.calls.map(({ arguments: [statement, ...values] }) => {
    const sql = statement.replace(/\s+/g, " ").trim();
    const operation = [reassignArticles, deleteCategory].find((prefix) => sql.startsWith(prefix));
    return [operation ?? sql, ...values];
  });
}

test("GET maps database rows to the category response shape", async () => {
  sql.mock.mockImplementationOnce(async () => [categoryRow, unknownRow]);
  const response = await request("GET");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [
    category,
    { id: -1, name: "Unknown", isSystem: true },
  ]);
  assert.equal(sql.mock.callCount(), 1);
});

test("POST binds the trimmed name and returns the created category", async () => {
  sql.mock.mockImplementationOnce(async () => [categoryRow]);
  const response = await request("POST", undefined, '{"name":" Paintings "}');
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), category);
  assert.equal(sql.mock.callCount(), 1);
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), ["Paintings"]);
});

test("POST returns 400 for malformed JSON without issuing SQL", async () => {
  const response = await request("POST", undefined, '{"name":');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    code: "INVALID_JSON",
    message: "Invalid JSON body",
  });
  assert.equal(sql.mock.callCount(), 0);
  assert.equal(connect.mock.callCount(), 0);
});

test("POST reports field errors without issuing SQL", async (t) => {
  for (const [label, body, field, code, message] of [
    ["array", [], "body", "INVALID_TYPE", "Send a JSON object."],
    ["missing name", {}, "name", "REQUIRED", "Provide a category name."],
    ["non-string name", { name: 7 }, "name", "INVALID_TYPE", "Use a string for the category name."],
    ["blank name", { name: "   " }, "name", "REQUIRED", "Provide a category name."],
    ["over 255 characters", { name: "a".repeat(256) }, "name", "TOO_LONG", "Use at most 255 characters."],
  ] as const) {
    await t.test(label, async () => {
      const response = await request("POST", undefined, JSON.stringify(body));
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        code: "VALIDATION_FAILED",
        message: "Check the request fields.",
        errors: [{ field, code, message }],
      });
      assert.equal(sql.mock.callCount(), 0);
    });
  }
});

test("POST returns 400 when the insert reports a duplicate", async () => {
  sql.mock.mockImplementationOnce(async () => []);
  const response = await request("POST", undefined, '{"name":"paintings"}');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    code: "CATEGORY_NAME_CONFLICT",
    message: "Category name already exists",
  });
  assert.equal(sql.mock.callCount(), 1);
});

test("PUT binds the name and ID and returns the renamed category", async () => {
  const responseRow = { ...categoryRow, name: "Drawings" };
  sql.mock.mockImplementationOnce(async () => [responseRow]);
  const response = await request("PUT", "12", '{"name":" Drawings "}');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ...category, name: "Drawings" });
  assert.equal(sql.mock.callCount(), 1);
  assert.deepEqual(sql.mock.calls[0].arguments.slice(1), ["Drawings", 12]);
});

test("PUT uses the same conflict code when PostgreSQL rejects a duplicate name", async () => {
  sql.mock.mockImplementationOnce(async () => {
    throw Object.assign(new Error("Duplicate entry"), { code: "23505" });
  });
  const response = await request("PUT", "12", '{"name":"Drawings"}');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    code: "CATEGORY_NAME_CONFLICT",
    message: "Category name already exists",
  });
});

test("PUT returns 404 when the category does not exist", async () => {
  sql.mock.mockImplementationOnce(async () => [], 0);
  sql.mock.mockImplementationOnce(async () => [], 1);
  const response = await request("PUT", "12", '{"name":"Drawings"}');
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    code: "CATEGORY_NOT_FOUND",
    message: "Category not found",
  });
  assert.equal(sql.mock.callCount(), 2);
});

test("PUT and DELETE reject malformed and unsafe IDs and protect Unknown", async (t) => {
  for (const id of ["-1", "abc", "9007199254740992"]) {
    for (const method of ["PUT", "DELETE"]) {
      await t.test(method + " " + id, async () => {
        const response = await request(method, id, method === "PUT" ? '{"name":"Drawings"}' : undefined);
        assert.equal(response.status, 400);
        const body = await response.json();
        if (id === "-1") {
          assert.deepEqual(body, {
            code: "CATEGORY_PROTECTED",
            message: "System category cannot be modified or deleted",
          });
        } else {
          assert.deepEqual(body, {
            code: "VALIDATION_FAILED",
            message: "Check the request fields.",
            errors: id === "abc"
              ? [{ field: "id", code: "INVALID_FORMAT", message: "Use an integer category ID." }]
              : [{ field: "id", code: "OUT_OF_RANGE", message: "Category ID is out of range." }],
          });
        }
        assert.equal(sql.mock.callCount(), 0);
        assert.equal(connect.mock.callCount(), 0);
      });
    }
  }
});

test("Unsupported methods retain Allow and return a generic error code", async () => {
  for (const [id, allow] of [[undefined, "GET, POST"], ["12", "PUT, DELETE"]] as const) {
    const response = await request("PATCH", id);
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("Allow"), allow);
    assert.deepEqual(await response.json(), {
      code: "METHOD_NOT_ALLOWED",
      message: "Method not allowed",
    });
  }
  assert.equal(sql.mock.callCount(), 0);
  assert.equal(connect.mock.callCount(), 0);
});

test("DELETE reassigns articles before removing the category and commits", async (t) => {
  const { query, release } = mockTransaction(t, [categoryRow]);
  const response = await request("DELETE", "12");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(connect.mock.callCount(), 1);
  assert.deepEqual(transactionSteps(query), [
    ["BEGIN"],
    [selectForUpdate, [12]],
    [reassignArticles, [-1, 12]],
    [deleteCategory, [12]],
    ["COMMIT"],
  ]);
  assert.equal(release.mock.callCount(), 1);
});

test("DELETE rolls back and releases the client when the category is missing", async (t) => {
  const { query, release } = mockTransaction(t, []);
  const response = await request("DELETE", "12");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    code: "CATEGORY_NOT_FOUND",
    message: "Category not found",
  });
  assert.deepEqual(transactionSteps(query), [
    ["BEGIN"],
    [selectForUpdate, [12]],
    ["ROLLBACK"],
  ]);
  assert.equal(release.mock.callCount(), 1);
});

test("DELETE rolls back and releases the client if removal fails after reassignment", async (t) => {
  const { query, release } = mockTransaction(t, [categoryRow], new Error("Simulated delete failure"));
  t.mock.method(console, "error", () => {});
  const response = await request("DELETE", "12");
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    code: "INTERNAL_ERROR",
    message: "Internal server error",
  });
  assert.deepEqual(transactionSteps(query), [
    ["BEGIN"],
    [selectForUpdate, [12]],
    [reassignArticles, [-1, 12]],
    [deleteCategory, [12]],
    ["ROLLBACK"],
  ]);
  assert.equal(release.mock.callCount(), 1);
});

test.todo("GET places Unknown after regular categories (DEC-064)");
test.todo("POST and PUT enforce the length limit before trimming (DEC-014)");
test.todo("PUT and DELETE reject IDs outside the approved PostgreSQL range (DEC-024)");
test.todo("DELETE updates updatedAt for reassigned articles (DEC-039)");
