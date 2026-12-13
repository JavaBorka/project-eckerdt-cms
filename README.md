# Project Eckerdt CMS

A content management system and public website about the life and work of artist Alexander Eckerdt. Editors will publish articles with independently written previews. Readers will browse them by category and open articles through stable links.

This full-stack mentoring project uses publishing workflows to teach REST API design, request validation, relational modeling and transactions.

## Current status

The [React frontend](src/App.tsx) displays the Vite starter. The category and author functions implement the following CMS operations.

| CMS route | Implemented operations |
|---|---|
| `/api/cms/categories` | `GET` lists categories and `POST` creates one |
| `/api/cms/categories/{id}` | `PUT` renames a category and `DELETE` reassigns its articles before removal |
| `/api/cms/authors` | `GET` lists authors and `POST` creates one |
| `/api/cms/authors/{id}` | `PUT` renames an author and `DELETE` reassigns their articles before removal |

The [initial migration](netlify/database/migrations/0001_initial_schema/migration.sql) defines five tables and seeds the `Unknown` author and category. The backend is responsible for protecting these records. The remaining CMS endpoints, public API, administration screens and public pages are pending.

> **Development access only.** Keep CMS routes private until authentication and authorization are in place. The [access plan](docs/decisions.md#authentication-and-authorization) specifies invitation-only access with one Administrator role. Netlify Identity is the intended provider, subject to technical verification.

## Architecture

The project follows an OpenAPI-first workflow. Define each REST operation in the [API contract](docs/openapi.yaml), then implement its validation, database work and responses. Management routes use `/api/cms`. Public, read-only routes use `/api/public`.

| Layer | Selected technology |
|---|---|
| Frontend | React, TypeScript and Vite, with Netlify as the hosting target |
| Backend | Node.js and TypeScript running in Netlify Functions |
| Database | Netlify Database (managed PostgreSQL) with direct, parameterized SQL through `@netlify/database` |
| Content editor | Plate UI with JSON content stored in PostgreSQL `JSONB` columns. Editor integration is pending. |

Author and category deletion each run in one database transaction. The function locks the author or category, reassigns its articles to the corresponding `Unknown` record, updates their modification time and deletes the original record. If deletion fails, the article changes roll back too.

## Planned publishing workflow

- Editors will assign one author and one category per article. They will save and publish the article and its distinct preview together.
- The Media Library will register external files by HTTPS URL. All registered metadata and URLs will be public, including those for files used only in drafts.
- The homepage will show at most one hero banner and list previews by publication date, newest first. Only categories with visible articles will appear in the menu.

Articles and hero banners share three [publication states](docs/decisions.md#dec-043).

| State | `isActive` | `status` | `publishedAt` |
|---|---|---|---|
| Draft | `true` | `draft` | `null` |
| Published | `true` | `published` | First publication in the current activation cycle |
| Inactive | `false` | `null` | `null` |

Edits to published content preserve the first publication time. Deactivation clears it. Restoring an item makes it a draft, and the next publication sets a new timestamp. The backend must also update `updated_at` on changes, including [automatic article reassignment](docs/decisions.md#dec-039).

The [Plate document structure](docs/decisions.md#dec-090) will be finalized after testing the configured editor. The backend needs this structure to validate article and banner content and to prevent deletion of media embedded in editor blocks.

## Local development

Use npm with a Node.js version supported by the [locked dependencies](package-lock.json), such as Node.js 22.20.0. From the repository root, install the dependencies and start Vite.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite to see the starter page. This command runs only the frontend.

To exercise the CMS API, run Netlify Functions separately with a development PostgreSQL database initialized from the [versioned migrations](netlify/database/migrations/). Keep `NETLIFY_DB_URL` in the server environment and out of frontend code and version control.

### Checks and testing

| Command | Current scope |
|---|---|
| `npm run lint` | Run ESLint on the frontend, Vite configuration and Netlify Functions |
| `npm run build` | Type-check the frontend, Vite configuration and Netlify Functions, then build the frontend |
| `npm test` | Run the category and author handler tests with a mocked database |
| `npm run preview` | Serve the built frontend locally |

The handler tests use Node's test runner and its experimental module mocking flag. They run without a database connection. Use the [category](docs/category-postman.md) and [author](docs/author-postman.md) Postman checklists to verify HTTP routing and database effects on a disposable local database.

## Repository structure

```text
docs/                           Project decisions, OpenAPI and database documentation
  sql/                          Reference SQL
netlify/
  database/migrations/          Deployable PostgreSQL migrations
  functions/                    API handlers
public/                         Static assets
src/                            React application
```

## Documentation

Start with the [decision log](docs/decisions.md#decision-index) for approved choices and the [known discrepancies](docs/decisions.md#known-implementation-discrepancies) for gaps between the design, documentation and implementation.

- [Project overview](docs/project-overview.md) and [OpenAPI specification](docs/openapi.yaml)
- [Database schema](docs/database-schema.md), [relationship diagram](docs/mermaid-diagram.png) and [SQL table definitions](docs/sql/01_create_tables.md)
- [Netlify Database setup](docs/netlify-database.md) and [reference SQL](docs/sql/)
- [Coding agent instructions](AGENTS.md)
