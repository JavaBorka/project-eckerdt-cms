# Category API checks in Postman

Start Netlify Dev with a disposable local PostgreSQL database and apply migration 0001. Set the Postman variable `baseUrl` to the URL printed by Netlify Dev. Use `Content-Type: application/json` for POST and PUT. Run the checks in order on fresh data. The CMS routes currently require a trusted development environment.

Use the category ID returned by the first POST as `categoryId`. Set `missingId` to a positive PostgreSQL integer that you have confirmed is absent from `categories`.

| Request | Body | Expected result and database effect |
|---|---|---|
| POST `{{baseUrl}}/api/cms/categories` | `{"name":" Paintings "}` | `201` with `id`, `name: "Paintings"` and `isSystem: false`. One trimmed name is stored. |
| GET `{{baseUrl}}/api/cms/categories` | None | `200` with an array containing the new category and `{"id":-1,"name":"Unknown","isSystem":true}`. No write. The approved order puts Unknown last. |
| POST `{{baseUrl}}/api/cms/categories` | `{"name":"paintings"}` | `400 CATEGORY_NAME_CONFLICT`. The unique name index prevents a duplicate. The original category is unchanged. |
| POST `{{baseUrl}}/api/cms/categories` | Raw malformed JSON such as `{"name":` | `400 INVALID_JSON`. No new category. |
| POST `{{baseUrl}}/api/cms/categories` | `{"name":" "}` | `400 VALIDATION_FAILED`, with a `name` error coded `REQUIRED`. No new category. |
| PUT `{{baseUrl}}/api/cms/categories/{{categoryId}}` | `{"name":" Drawings "}` | `200` with the same ID, `name: "Drawings"` and `isSystem: false`. The stored name changes. |
| PUT `{{baseUrl}}/api/cms/categories/{{missingId}}` | `{"name":"Drawings"}` | `404 CATEGORY_NOT_FOUND`. No write. |
| PUT `{{baseUrl}}/api/cms/categories/-1` | `{"name":"Other"}` | `400 CATEGORY_PROTECTED`. Unknown retains its name. |
| DELETE `{{baseUrl}}/api/cms/categories/-1` | None | `400 CATEGORY_PROTECTED`. Unknown and its articles are unchanged. |
| DELETE `{{baseUrl}}/api/cms/categories/abc` | None | `400 VALIDATION_FAILED`, with an `id` error coded `INVALID_FORMAT`. No write. |
| DELETE `{{baseUrl}}/api/cms/categories/{{missingId}}` | None | `404 CATEGORY_NOT_FOUND`. No article reassignment or category removal. |

Each error body has `code` and `message`. A `VALIDATION_FAILED` response also has an `errors` array with `field`, `code` and `message` per entry. See the [API contract](openapi.yaml).

When checking boundaries, try a 255-character name, then surround a different 255-character name with spaces. The approved behavior accepts the first and rejects the second. Also try ID `2147483648`, which should return `400` under the approved bounds. The known gaps are recorded in [the decision log](decisions.md#known-implementation-discrepancies).

## Successful reassignment

Create a draft article in the local database with `category_id` set to `categoryId`. Use the Unknown author (`author_id = -1`), valid media IDs and nonempty JSON content arrays. Note the article's ID and `updated_at`.

Send DELETE to `{{baseUrl}}/api/cms/categories/{{categoryId}}` with no body. Expect `200` and `{"success":true}`. Verify that the category row is gone and the same article row has `category_id = -1`. The approved behavior also advances the article's `updated_at`. The current handler still omits that update.

## Rollback after reassignment

Repeat the fixture setup with a fresh category and article. In the disposable database, add a separate test table with a foreign key to `categories(id)` using `ON DELETE RESTRICT`, then insert a row referencing the test category and commit the fixture. The extra reference lets the article reassignment run and makes the category deletion fail.

Send the same DELETE request for the new category. The current handler returns `500` with `{"code":"INTERNAL_ERROR","message":"Internal server error"}`. The status is outside the approved contract. Verify that the category still exists and the article retains its original category and timestamp. Use a fresh local database for later scenarios so the additional reference cannot affect them.
