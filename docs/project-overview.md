# Project overview — Eckerdt CMS

## Goal

Build a CMS and a public website about the life and work of Alexander Eckerdt. The mentoring goal is to learn REST API design, request validation, relational modeling and transactions through real publishing workflows.

This overview describes the [approved design](decisions.md#decision-index). The CMS author and category handlers are implemented. The [README](../README.md#current-status) tracks current implementation coverage.

## Architecture

- **Frontend** — Both interfaces use React and TypeScript with Vite. Netlify is the hosting target. [Plate UI](decisions.md#dec-058) is the selected editor. [React Hook Form and Zod](decisions.md#proposals-awaiting-approval) remain proposals.
- **Backend** — [Node.js and TypeScript Netlify Functions](decisions.md#dec-005) live in the same repository. They handle CMS management under `/api/cms` and public reads under `/api/public`.
- **Database** — Functions use [direct, parameterized SQL](decisions.md#dec-006) through `@netlify/database` to access managed PostgreSQL on Netlify Database. See the [schema](database-schema.md) and [migration guide](netlify-database.md).

### API contract

Design each operation in [OpenAPI](openapi.yaml) before implementation. Validate the request before database lookups. The `ApiError` schema requires `code` and `message`. Return field errors together in a `400` response with code `VALIDATION_FAILED` and an [`errors` array](decisions.md#dec-022). The [known discrepancies](decisions.md#known-implementation-discrepancies) track remaining category validation and status-code gaps.

[Paginated lists](decisions.md#dec-028) accept `page` and `limit` and return a named resource array with top-level `total`, `page` and `pageSize`. Pages start at 1. The default limit is 10, with integer limits clamped to 5–100. Authors and categories are unpaginated.

## Scope — CMS administration

- **Articles** — Edit the full article and its distinct preview together. Both require an image reference and meaningful content. Each article has one author, one category and an editable, globally unique [slug](decisions.md#dec-052).
- **Authors and categories** — Create, list, rename and delete regular records. Names must be [unique within each list](decisions.md#dec-013) after trimming and ignoring case. Categories have no slug. Administrators may select the protected `Unknown` records for drafts and publications. Both CMS lists put `Unknown` last. [Deleting a regular record](decisions.md#dec-038) reassigns all its articles to the corresponding fallback in the same transaction.
- **Media Library** — Register a file hosted by any provider using an absolute HTTPS `url`, a `fileName` and an administrator-selected `mediaType` (`image`, `video` or `audio`). The backend [checks URL syntax locally](decisions.md#dec-055) without fetching the file. Plate stores only the selected item's [`mediaId`](decisions.md#dec-060) and the renderer looks up its URL. Deletion removes only an unreferenced library record and leaves the external file intact.
- **Hero banners** — Each banner has an image and rich text. Publishing a replacement deactivates the previous banner in the same transaction. [Concurrent publications](decisions.md#dec-051) run sequentially, leaving the last one visible.

## Publishing lifecycle

Articles and banners share the [same publication states](decisions.md#dec-043). An article and its preview always change state together.

- **Save draft** and **Publish** require all mandatory fields. For a live item, only **Publish** applies edits.
- **Deactivate** with `DELETE` on the item URL. Keep the content, set `isActive` to `false` and clear `status` and `publishedAt`.
- **[Restore](decisions.md#dec-046)** inactive content before editing it. Send `PATCH` to the same URL with `{"status":"draft","isActive":true}`. The draft stays private until republished.

## Public website

The homepage has fixed navigation, an optional hero banner and paginated previews of active published articles, newest publication first. [Category filters](decisions.md#dec-071) show only categories with visible articles. Filtering precedes pagination.

React extracts the numeric ID from [`/articles/{id}-{slug}`](decisions.md#dec-072). For example, opening `/articles/12-early-paintings` triggers `GET /api/public/articles/12`. After a successful lookup, React [replaces an outdated slug](decisions.md#dec-073) in browser history without reloading. The About the Author page is static.

[Public media lookup](decisions.md#dec-078) exposes metadata and URLs for every registered file, including draft-only and unused media. Keep confidential URLs out of the library.

## Access control

Keep CMS routes restricted to trusted development access while building the endpoints. Before public CMS deployment, implement [authentication and authorization](decisions.md#authentication-and-authorization). The intended provider is Netlify Identity, subject to technical verification. Access is invitation-only, with one Administrator role and no public registration.

## Decisions still for mentoring

Only the [exact Plate document structure](decisions.md#dec-090) is deferred. Test the configured editor before defining node shapes and nesting. The backend needs these shapes to validate content and [find stored `mediaId` references](decisions.md#dec-062) before deleting media. Author management and media registration can proceed independently.

## Confirmed database decisions (2026-11-15)

The [initial schema](../netlify/database/migrations/0001_initial_schema/migration.sql) targets an empty database. It reserves ID `-1` for each `Unknown` record, enforces case-sensitive slug uniqueness even for inactive articles and limits media URLs to 2,048 characters.

The backend must protect the fallback records and maintain `updated_at` on changes. The [later clarification on reassignment](decisions.md#dec-039) includes articles moved to `Unknown`.

[Publication time](decisions.md#dec-044) tracks the first publication in the current activation cycle. Later edits preserve it and deactivation discards it. When no banner is visible, the [public hero endpoint](decisions.md#dec-077) returns HTTP 200 with JSON `null`. Otherwise it returns the banner directly.
