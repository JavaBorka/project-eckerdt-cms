import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

const author = { id: 12, name: "José" };
const sql = mock.fn<(strings: TemplateStringsArray, ...values: unknown[]) => Promise<typeof author[]>>(
  async () => { throw new Error("Unexpected SQL call"); },
);
const getDatabase = mock.fn(() => ({ sql }));
mock.module("@netlify/database", { namedExports: { getDatabase } });

const { config, default: handler } = await import("../netlify/functions/authors.mts");

beforeEach(() => {
  getDatabase.mock.resetCalls();
  sql.mock.resetCalls();
});

function request(method: string, body?: string) {
  return handler(
    new Request("http://localhost/api/cms/authors", {
      method,
      ...(body === undefined ? {} : { body, headers: { "Content-Type": "application/json" } }),
    }),
  );
}

test("GET lists authors by name with Unknown last and maps only id and name", async () => {
  assert.equal(config.path, "/api/cms/authors");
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
