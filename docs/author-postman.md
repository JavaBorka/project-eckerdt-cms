# Author collection checks in Postman

Start Netlify Dev with a disposable local database and apply migration 0001. Set `baseUrl` to the URL printed by Netlify Dev. Use `Content-Type: application/json` for POST requests. Start with a database seeded with the `Unknown` author at ID `-1`.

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
