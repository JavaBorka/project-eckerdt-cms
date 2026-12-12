# Netlify Database hosting and migrations

The CMS uses Netlify Database for managed PostgreSQL. [Node.js and TypeScript Netlify Functions](decisions.md#dec-005) run in the same project as the React frontend. The functions use [direct, parameterized SQL](decisions.md#dec-006) through `@netlify/database` without an ORM.

## Database access

The [category function](../netlify/functions/categories.mts) calls `getDatabase()`. For a single query it binds values through tagged `db.sql`. When deleting a category, it uses `db.pool.connect()` to keep [dependent writes](decisions.md#dec-017) on one client. This keeps the row lock, article reassignment and deletion in the same transaction. The function commits on success, rolls back on failure and releases the client in `finally`. See the [Netlify Database API reference](https://docs.netlify.com/build/data-and-storage/netlify-database/api/).

Keep `NETLIFY_DB_URL` server-side. Never include connection strings in frontend code, version control, logs or API responses.

## Documentation versus migrations

| Location | Purpose |
|---|---|
| [Versioned migrations](../netlify/database/migrations/) | Deployable schema history. The existing [initial migration](../netlify/database/migrations/0001_initial_schema/migration.sql) creates the tables and indexes and seeds both `Unknown` records for an empty database. |
| [Tables](sql/01_create_tables.sql), [indexes](sql/02_indexes.sql) and [seeds](sql/03_seed_unknown.sql) | Reference SQL explaining that migration. Keep them as documentation. Running them after migration 0001 would attempt to recreate the tables. |
| [Schema guide](database-schema.md) and [OpenAPI](openapi.yaml) | Database constraints, backend responsibilities and the HTTP contract. |

For a schema change, add a new ordered migration under `netlify/database/migrations/`. Preserve applied migrations and check the target database's migration history before deployment. A committed migration alone cannot establish what has run. See [DEC-009](decisions.md#dec-009).

## Local development

The project already declares the [database SDK](../package.json) and includes migration 0001. With the Netlify CLI available, use the [local database workflow](https://docs.netlify.com/build/data-and-storage/netlify-database/local-development/) from the repository root.

1. Run `netlify dev` to start the local database and functions. The project's `npm run dev` starts Vite alone.
2. In a second terminal, check the local target and pending migrations with `netlify database status`. Treat connection details in the output as sensitive.
3. If migrations are pending on the intended **local development database**, run `netlify database migrations apply`. Check the status again.

## Before deployment

- Confirm the target site, database environment and [billing requirements](https://docs.netlify.com/build/data-and-storage/netlify-database/billing-and-usage/). Obtain explicit authorization before production access or infrastructure changes.
- Review [Netlify's migration process](https://docs.netlify.com/build/data-and-storage/netlify-database/migrations/). Netlify applies pending migrations during hosted deploys. Verify the deployment result before assuming the schema is current.
- Restrict CMS management routes to trusted development access, including previews. The current handler has no authentication or authorization. Both are required before public CMS deployment. The [access plan](decisions.md#authentication-and-authorization) specifies invitation-only access with one Administrator role and targets Netlify Identity subject to technical verification.
