# Author API checks in Postman

Start Netlify Dev with a disposable local database and apply migration 0001. Set `baseUrl` to the URL printed by Netlify Dev. Use `Content-Type: application/json` for POST and PUT requests. Start with a database seeded with the `Unknown` author at ID `-1`.

| Request                             | Body                                  | Expected result and database effect                                                                                |
| ----------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| POST `{{baseUrl}}/api/cms/authors`  | `{"name":" Zoe "}`                    | `201` with a generated positive `id` and `name: "Zoe"`. One trimmed name is stored.                                |
| POST `{{baseUrl}}/api/cms/authors`  | `{"name":"Ada"}`                      | `201`. A second author is stored.                                                                                  |
| GET `{{baseUrl}}/api/cms/authors`   | None                                  | `200` with a bare array ordered Ada, Zoe, Unknown. Each entry has `id` and `name`. Unknown has `id: -1`. No write. |
| POST `{{baseUrl}}/api/cms/authors`  | `{"name":" zoe "}`                    | `400 AUTHOR_NAME_CONFLICT`. Zoe stays unchanged.                                                                   |
| POST `{{baseUrl}}/api/cms/authors`  | Raw malformed JSON such as `{"name":` | `400 INVALID_JSON`. No write.                                                                                      |
| POST `{{baseUrl}}/api/cms/authors`  | `{"name":" ","isSystem":true}`        | `400 VALIDATION_FAILED`, with entries for `name` (`REQUIRED`) and `isSystem` (`UNEXPECTED_FIELD`). No write.       |
| PATCH `{{baseUrl}}/api/cms/authors` | None                                  | If the request reaches the handler, expect `405 METHOD_NOT_ALLOWED` with `Allow: GET, POST`. No write.             |

Send a unique name of 255 Unicode code points and expect `201`. Send a different 255-character name with a surrounding space and expect `400 VALIDATION_FAILED` with a `name` error coded `TOO_LONG`. Verify that the oversized submission creates no row.

To check the local collation, POST `José` and `Jose`. Expect `201` for both and confirm that each keeps its submitted spelling.

The automated failure test simulates a database error. It checks for `500` with `{"code":"INTERNAL_ERROR","message":"Internal server error"}` and verifies that the handler logs only sanitized diagnostics. The mentor-approved OpenAPI operation response lists remain the baseline. See [DEC-103](decisions.md#dec-103) and [DEC-104](decisions.md#dec-104).

## Individual authors

Set `authorId` to Ada's ID from the collection checks. Set `missingId` to a valid positive integer confirmed to be absent in `authors`.

| Request | Body | Expected result and database effect |
|---|---|---|
| PUT `{{baseUrl}}/api/cms/authors/{{authorId}}` | `{"name":" Adèle "}` | `200` with the same ID and name `Adèle`. The stored name changes. |
| PUT `{{baseUrl}}/api/cms/authors/{{authorId}}` | `{"name":"zoe"}` | `400 AUTHOR_NAME_CONFLICT`. Adèle keeps her name. |
| PUT `{{baseUrl}}/api/cms/authors/0` | `{"name":" ","isSystem":true}` | `400 VALIDATION_FAILED` with errors for `id`, `name` and `isSystem`. No write. |
| PUT `{{baseUrl}}/api/cms/authors/{{missingId}}` | `{"name":"Adèle"}` | `404 AUTHOR_NOT_FOUND`. No write. |
| PUT `{{baseUrl}}/api/cms/authors/-1` | `{"name":"Other"}` | `400 AUTHOR_PROTECTED`. Unknown retains its name. |
| DELETE `{{baseUrl}}/api/cms/authors/-1` | None | `400 AUTHOR_PROTECTED`. The author and article assignments stay intact. |
| DELETE `{{baseUrl}}/api/cms/authors/2147483648` | None | `400 VALIDATION_FAILED` with `id: OUT_OF_RANGE`. No write. |
| DELETE `{{baseUrl}}/api/cms/authors/{{missingId}}` | None | `404 AUTHOR_NOT_FOUND`. No write. |
| GET `{{baseUrl}}/api/cms/authors/{{authorId}}` | None | If the request reaches the handler, expect `405 METHOD_NOT_ALLOWED` with `Allow: PUT, DELETE`. No write. |

Error responses include `code` and `message`. Each `VALIDATION_FAILED` entry contains a `field`, `code` and `message`.

### Successful reassignment

Seed two articles with `author_id` set to `authorId`, one draft and one published. Use valid category and image references and nonempty content arrays. Note each article's assignment, `updated_at`, publication state and timestamps. Also keep an article assigned to a different author for comparison.

Send DELETE to `{{baseUrl}}/api/cms/authors/{{authorId}}` with no body. Expect `200` and `{"success":true}`. Verify that the author row is gone. Both affected articles should have `author_id = -1` and a later `updated_at`. Their status, creation and publication times remain the same. The unrelated article keeps its values.

### Rollback after reassignment

On the disposable database, create a fresh author and article for this check. Add a test table with a foreign key to `authors(id)` using `ON DELETE RESTRICT`, then insert a row referencing the fresh author. Send DELETE again with that author's ID. Expect `500 INTERNAL_ERROR`. Verify that the author still exists and its article keeps the original `author_id` and `updated_at`. Use a fresh local database for later scenarios so the additional reference cannot affect them.
