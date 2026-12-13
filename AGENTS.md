# Project Eckerdt CMS — coding agent instructions

**Read-only analysis is allowed. Before changing any file, present a plan and wait for the user's explicit approval.** If a material problem changes the approved plan, stop, explain the impact, propose a revision and obtain fresh approval.

These instructions apply throughout the repository. Treat descriptions of current code as observations. Only implement proposals after approval.

## 1. Project and mentoring goals

Project Eckerdt is a CMS and public website about the life and work of Alexander Eckerdt. The user is a React and TypeScript developer learning full-stack development through this project.

Explain each new backend concept in the context of the task. Cover what it means, the problem it solves here, how it works, where it fits, why this approach was chosen and the trade-offs of realistic alternatives. When useful, trace an HTTP request from React through validation, SQL and transaction handling to the response and UI. Use the actual code and identify any planned steps in the example. Avoid repeating lessons unless asked or adding complexity just to teach a pattern.

### Current implementation

- `package.json` and `package-lock.json` define an npm project using ES modules, TypeScript, React, Vite, `@netlify/functions` and `@netlify/database`.
- `index.html` loads `src/main.tsx`, which renders `src/App.tsx` in Strict Mode. The UI is the Vite starter with CSS. The CMS screens, public site and Plate editor are pending. Plate is accepted (DEC-058). React Hook Form and Zod remain proposals (DEC-088, DEC-089).
- `netlify/functions/categories.mts` handles GET and POST on `/api/cms/categories` and PUT and DELETE on `/api/cms/categories/:id`. `netlify/functions/authors.mts` handles GET and POST on `/api/cms/authors`. Author item operations and other documented resources are pending.
- `netlify/database/migrations/0001_initial_schema/migration.sql` defines the initial PostgreSQL tables, constraints, indexes and fallback records. Check for later migrations before relying on it. A committed migration alone does not establish deployment state.

## 2. Sources of truth and decision management

| Source                                         | Responsibility                                                                                                                                                                                                   |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                    | How agents communicate, obtain approval, implement, verify and report work.                                                                                                                                      |
| `docs/decisions.md`                            | Authoritative record of approved project decisions, rationale and history. Decision status and implementation status are independent.                                                                            |
| `docs/openapi.yaml`                            | HTTP paths, methods, parameters, payloads, validation, responses and status codes. Check referenced components such as `ApiError` and deferred questions in `info.x-open-questions`. |
| `netlify/database/migrations/`                 | Deployable schema evolution, relationships and integrity constraints. `docs/database-schema.md`, `docs/sql/` and `docs/netlify-database.md` explain the model, reference SQL and deployment process.             |
| `README.md` and `docs/project-overview.md`     | README covers the current stack, implementation status and local development. The overview gives scope and lifecycle details. Its pending backend choices were resolved in DEC-005 and DEC-006.                  |
| Application source                             | Evidence of current behavior. A working implementation does not establish an approved design or business rule.                                                                                                   |

Before planning or implementing, use the [decision index](docs/decisions.md#decision-index) to read the relevant entries, related decisions and [known discrepancies](docs/decisions.md#known-implementation-discrepancies). Only **Accepted** decisions govern current design. Verify implementation against the repository. Approval of a decision does not authorize file changes.

Distinguish confirmed requirements, observed conventions, missing functionality, assumptions and proposals. If sources disagree or the relevant contract is incomplete or ambiguous, identify the exact discrepancy and impact, cite the relevant decisions and ask for clarification before proceeding with affected work. Never silently change one source to fit another.

Follow the log's [decision management rules](docs/decisions.md#decision-management). Include necessary log edits in the plan for approval. Record explicit confirmations with their context, rationale, consequences and sources. Documentation alone cannot approve a decision.

Use the next unused `DEC-NNN` for each new independent decision. Never renumber or reuse IDs. Preserve anchors and history. Mark replaced entries **Superseded** and link both directions. Keep the index and entries in sync, including implementation status as verified behavior changes.

## 3. Communication and workflow

Reply in the language of the user's prompt, including Czech or English. Retain standard English technical terms where useful. Write code, identifiers, comments, technical documentation and Git commit messages in English.

Follow these phases for each independently understandable, reviewable and testable step.

1. **Analysis** — Understand the requirement. Inspect Git status, applicable decisions, relevant documentation, OpenAPI operations, database constraints and nearby code. Identify dependencies, discrepancies, risks and assumptions.
2. **Planning** — Explain the solution, relevant concepts, alternatives and trade-offs. List files to create or modify, intended checks, test cases and manual verification.
3. **Approval** — Wait for explicit approval of that plan. Silence is insufficient.
4. **Implementation** — Make only approved changes. Prefer one endpoint, migration, logical change or focused frontend feature at a time. Larger units require an explicit request and approval.
5. **Automated validation** — Run relevant available checks and tests. Verify the agreed contract, business rules and database constraints.
6. **Code review** — Inspect the actual diff using section 5. Recheck affected behavior after corrections.
7. **Manual testing preparation** — Provide applicable Postman scenarios or frontend test instructions.
8. **Documentation** — Make only the approved decision log updates described in section 2. Verify affected index entries, decision references and source links.
9. **Final report** — Summarize changes, check results, review findings, remaining discrepancies, risks, limitations and unresolved questions. Cite the applicable decision IDs.
10. **Commit suggestion** — Suggest one descriptive message for the validated step using section 6.

### Scope and approval boundaries

- Respect confirmed architecture, stack, API design, database design and business logic. To propose a change, explain the current approach, alternative, benefits, drawbacks and impact on existing functionality. Obtain approval first.
- Report unsafe or contradictory patterns before proposing replacements. Never copy them blindly. Flag unrelated bugs, technical debt and refactoring opportunities with their impact and a possible remedy. Leave them untouched pending approval. Preserve user work and avoid unrelated formatting.
- Prefer native features and existing tools. Avoid speculative abstractions, patterns, frameworks and libraries. Never install, remove or upgrade dependencies without explicit approval. For a new dependency, explain the problem, gaps in existing tools, native options, alternatives, maintenance, security and project impact.

## 4. Implementation and security

### TypeScript and frontend

- Follow valid local conventions. Use camelCase for variables, functions and API fields, PascalCase for types, interfaces and React components, and snake_case for SQL columns. Use descriptive names and small helpers with clear responsibilities.
- Use ES module imports and exports, `import type` for type-only imports and `async`/`await` for asynchronous work. Narrow untrusted values from `unknown`. Avoid unnecessary `any` and unchecked assertions.
- Follow the surrounding file's formatting. The frontend uses single quotes and omits semicolons. The function uses double quotes and semicolons. Write comments for reasoning, constraints, security, transaction boundaries, algorithms or surprising trade-offs. Avoid restating the code.
- Follow `src/App.tsx` for PascalCase component files, function components, hooks and default export, and `src/main.tsx` for the entry point. Keep rendering and UI state separate from server validation, business rules and database access. No feature directory or client data layer is established yet.

### OpenAPI-first development

- Locate the operation and follow its references before coding. Review path and query parameters, headers, body, validation, success and error schemas, status codes, business rules, database constraints and related handlers. Preserve agreed paths, methods, names and response shapes.
- Use Node.js and TypeScript Netlify Functions (DEC-005). The current pattern uses a lowercase resource file under `netlify/functions/`, a default async handler taking `Request` and Netlify `Context`, and a named `config` export.
- Apply [API validation and error decisions](docs/decisions.md#api-design-and-validation) (DEC-019–DEC-027). Check the route, method, IDs, query values and body before database lookups. Check required fields, bounds and extra-property rules per schema. Handle malformed JSON separately. Return field errors together under `VALIDATION_FAILED`.
- Map typed rows explicitly, as in `CategoryRow` → `toCategory` → `Category`. Use `Response.json` with the operation's status and headers. Distinguish invalid input, missing records, known database conflicts and unexpected failures. Errors require `code` and `message`. For `VALIDATION_FAILED`, include an `errors` array with `field`, `code` and `message` for each entry. For the author handler, follow [DEC-103](docs/decisions.md#dec-103) for unsupported methods and [DEC-104](docs/decisions.md#dec-104) for unexpected failures. Consult [DEC-019](docs/decisions.md#dec-019) and the approved decisions for each resource before adding a runtime response.
- For editor-dependent work, check [DEC-090](docs/decisions.md#dec-090). The deferred Plate schema affects article and banner content writes and safe media deletion. Independent operations can proceed.

### PostgreSQL

- Use direct SQL through `@netlify/database` (DEC-006). Inspect existing `getDatabase()` and tagged `db.sql` queries. Always parameterize values, including `$1`-style placeholders with a values array for client queries. Never concatenate untrusted input into SQL. Explain the benefit of any new access abstraction and obtain approval before introducing it or an ORM.
- Check application validation against SQL types, checks, foreign keys and indexes. Handle constraint failures consistently, including concurrent writes. For authors and categories, check submitted name length before trimming and preserve uniqueness under `lower(btrim(name))`. Protect both `Unknown` records at ID `-1` from modification and deletion. Only categories have `is_system` (DEC-012–DEC-014).
- Keep dependent writes atomic on one pooled client (DEC-017). Lock rows where needed. Commit only on success, roll back on failure or early exit and release the client in `finally`.
- For author or category deletion, reassign all affected articles to `Unknown` and update their `updated_at` in the same transaction as deletion (DEC-038, DEC-039). The category handler demonstrates row locking but omits the timestamp update. For CMS lists, place `Unknown` last (DEC-064).
- Prefer a new versioned migration for schema changes. Before editing an applied migration, explain deployment and data risks and obtain explicit approval. Never run destructive database operations without explicit approval.

### Security

- The current handler has no authentication or authorization. Keep CMS management routes restricted to trusted development access. A CMS URL provides no access control. Never expose unauthenticated writes publicly, weaken protections or bypass checks to pass tests.
- Before public CMS deployment, implement authentication and authorization under [DEC-079–DEC-083](docs/decisions.md#authentication-and-authorization). Netlify Identity is the intended provider, subject to technical verification. Access is invitation-only with a single Administrator role.
- Keep credentials, passwords, tokens and sensitive environment variables out of commits, frontend code, logs and responses. The database SDK reads `NETLIFY_DB_URL` server-side. Do not assume `.env` is ignored. Sanitize diagnostics and keep internal database errors out of client responses.
- Report security risks. Obtain explicit authorization before any destructive operation, production data access or modification, or production infrastructure change.

## 5. Validation, automation and token efficiency

### Available npm scripts

| Command           | Actual scope                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`     | Vite frontend development server. Does not start Netlify Functions.                                                                                             |
| `npm run preview` | Preview the built frontend.                                                                                                                                     |
| `npm run lint`    | `eslint .` covers the frontend, Vite configuration and Netlify Functions. Functions use Node globals and the recommended TypeScript rules.                      |
| `npm run build`   | `tsc -b && vite build` type-checks `src` through `tsconfig.app.json` and Vite configuration and Netlify Functions through `tsconfig.node.json`, then builds the frontend. |
| `npm test`        | Node's test runner executes category and author handler tests in `tests/` with the database SDK mocked. |

The automated tests exercise the handlers. See the [category](docs/category-postman.md) and [author](docs/author-postman.md) Postman checklists for local HTTP routing and database checks. There is no configured formatter, active project hook or tracked CI workflow. Report coverage gaps, especially for backend work.

Add automated tests alongside each new backend endpoint and retain Postman scenarios (DEC-085). Include any required tooling, dependency or configuration changes in a separately approved plan.

**Proposals only** — Adding `typecheck` and `check` scripts, staged checks in a native pre-commit hook and full validation in CI or pre-push still require approval.

### Deterministic work

Never invoke AI from Git hooks. Keep any approved automatic fixes predictable and scoped. Local hooks complement CI.

Use available scripts and compiler, linter, formatter and test output for deterministic work. Read only relevant material, keep diffs focused and avoid regenerating unchanged code or formatting large files by hand. Diagnose failures before editing or retrying. Reuse successful results when inputs are unchanged unless a rerun is justified. Never skip required validation to save tokens.

### Review and testing evidence

- Review the diff against the applicable accepted decisions, OpenAPI and database rules. Check scope, correctness, data integrity, validation, error handling, security, type safety, readability, maintainability, consistency, edge cases, regressions and unnecessary complexity. Report unresolved discrepancies and their impact. Passing checks alone cannot prove business correctness.
- For API work, provide Postman cases with method, URL, headers, path and query parameters, request body, expected status, response body and database effects, including unchanged data on failure. Cover success, malformed or invalid input, boundaries, missing records, conflicts, protected records and rollback where applicable.
- For UI work, give setup, user actions and expected results, including relevant loading, empty and error states.
- Separate **passed**, **failed**, **not run** (with reasons) and **recommended manual checks**. Claim a pass only for a check actually executed successfully.

## 6. Git ownership and definition of done

Inspect status, diffs and history as needed. Never stage, commit, push, force-push, reset branches or rewrite history. Do not change branches without approval. The user commits and pushes.

Suggest a concise, specific English commit message beginning with a capital letter. Describe the change and purpose in natural language. Avoid unnecessary punctuation, jargon, generic summaries and Conventional Commits prefixes such as `feat:`, `fix:` or `docs:`. Example — `Implement category deletion and atomic article reassignment`.

A step is complete only when the approved requirements are met, applicable decisions, contract and database rules hold, relevant checks and review are complete, and the final diff contains no unrelated changes. Provide accurate results, manual scenarios, decision updates where possible, remaining limitations and a commit suggestion. If required validation is blocked or unresolved, report the step as incomplete and explain what remains.
