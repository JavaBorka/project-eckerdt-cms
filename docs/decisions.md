# Project Eckerdt CMS decision log

Use this log when planning a change, reviewing a pull request or resolving a design question. The [decision index](#decision-index) links to the current rules and their history. Check the [known discrepancies](#known-implementation-discrepancies) before using existing code as an example.

## Source coverage and limits

The initial review and owner approval took place on 2026-12-12. The initial review covered all 11 commits through `b7b1666` and the working copy of [Guidance]. The alignment review uses repository revision `38b05f4`, which includes the documentation, OpenAPI, validation tooling, category handler and local database verification changes. Hosted deployment state remains unverified.

| Evidence | How to use it |
|---|---|
| `Q-001` through `Q-047` | The owner's answers in the 2026-12-12 clarification session. Each answer has one primary entry. Q-032 is the sole deferral. These IDs locate the confirmation without reproducing the conversation. |
| `REC-001` through `REC-075` | Partial recovery in `chat-gpt-history/design-cms-architecture-context.md`, primarily from *Design CMS Architecture*. The file was untracked at review time and may be absent from another checkout. Recovery labels alone do not confer approval. |
| [API] and [Overview] | The mentor approved OpenAPI 3.1.1 contract v0.6.5. The current contract v0.6.6 incorporates later owner clarifications and preserves the response codes for each operation. Follow the current operations and referenced schemas. |
| [Migration], [Schema] and [Hosting] | Migration 0001 defines the deployable structure. The reviewed SQL is local evidence only. A committed migration does not establish deployment state. |
| [README], [Handler], [App] and [Package] | Scope and evidence of implementation. Current code does not establish an approved design by itself. |
| [Guidance] | Approval, mentoring, security, validation and Git ownership rules for agents. |

The initial review reconciled earlier contracts `a860e11` (v0.5.1), `d7eb108` (v0.6.4) and `9378157` (v0.6.5). Superseded entries describe recovered choices and documented designs. Some predate any checked-in implementation. The early exploration of .NET and NestJS did not establish a commitment to either framework.

## Decision management

- Use **Accepted** for confirmed current decisions, **Proposed** for suggestions, **Deferred** for deliberate postponements, **Needs clarification** for insufficient evidence, **Rejected** for explicit rejections and **Superseded** for replaced decisions. Only accepted decisions govern current design.
- Track implementation separately. **Implemented** means the named artifact or behavior exists in source at the reviewed revision. **Partially implemented** means only part exists. **Not implemented** means the required behavior is absent. **Unknown** means evidence is insufficient. **Not applicable** covers process rules and historical designs. None implies a successful runtime test.
- Assign the next unused `DEC-NNN` to each independent decision. Keep the ID and anchor permanently. Update the index and entry together. Preserve previous records, link replacements in both directions and record evidence, context and known rationale.
- Read [Guidance] before making changes. Flag conflicts for review. Updating this log does not update a contract, change the database or authorize an implementation.

## Decision index

| Decision ID | Title | Category | Status | Implementation status |
|---|---|---|---|---|
| [DEC-001](#dec-001) | Build a CMS and public site about Alexander Eckerdt | Scope | Accepted | Partially implemented |
| [DEC-002](#dec-002) | Use the project to learn full-stack development | Scope | Accepted | Not applicable |
| [DEC-003](#dec-003) | Design operations in OpenAPI before implementation | Scope | Accepted | Partially implemented |
| [DEC-004](#dec-004) | Use React, TypeScript and Vite for the frontend | Architecture | Accepted | Implemented |
| [DEC-005](#dec-005) | Run the API as Node.js and TypeScript Netlify Functions | Architecture | Accepted | Partially implemented |
| [DEC-006](#dec-006) | Access PostgreSQL through parameterized direct SQL | Architecture | Accepted | Partially implemented |
| [DEC-007](#dec-007) | Host the frontend on Netlify from the shared GitHub project | Infrastructure | Accepted | Unknown |
| [DEC-008](#dec-008) | Start with an empty Netlify Database PostgreSQL database | Infrastructure | Accepted | Partially implemented |
| [DEC-009](#dec-009) | Deploy schema changes through versioned migrations | Infrastructure | Accepted | Implemented |
| [DEC-010](#dec-010) | Model the CMS with five relational tables | Database | Accepted | Implemented |
| [DEC-011](#dec-011) | Generate numeric resource IDs in PostgreSQL | Database | Accepted | Partially implemented |
| [DEC-012](#dec-012) | Protect both Unknown fallback records in the backend | Database | Accepted | Implemented |
| [DEC-013](#dec-013) | Enforce unique names while preserving accents | Database | Accepted | Implemented |
| [DEC-014](#dec-014) | Check the submitted name length before trimming | Database | Accepted | Implemented |
| [DEC-015](#dec-015) | Reserve each article slug globally and case-sensitively | Database | Accepted | Partially implemented |
| [DEC-016](#dec-016) | Maintain article and banner timestamps in the backend | Database | Accepted | Partially implemented |
| [DEC-017](#dec-017) | Keep dependent database writes in one transaction | Database | Accepted | Partially implemented |
| [DEC-018](#dec-018) | Separate CMS management from public read-only operations | API | Accepted | Partially implemented |
| [DEC-019](#dec-019) | Retain the mentor-approved HTTP response codes | API | Accepted | Partially implemented |
| [DEC-020](#dec-020) | Require a code and a message in every API error | API | Accepted | Partially implemented |
| [DEC-021](#dec-021) | Name business errors by resource and share technical codes | API | Accepted | Partially implemented |
| [DEC-022](#dec-022) | Return field validation failures together | API | Accepted | Partially implemented |
| [DEC-023](#dec-023) | Validate request inputs before database-dependent rules | API | Accepted | Partially implemented |
| [DEC-024](#dec-024) | Accept positive PostgreSQL IDs and reserved fallbacks | API | Accepted | Partially implemented |
| [DEC-025](#dec-025) | Apply additional-property rules per input schema | API | Accepted | Partially implemented |
| [DEC-026](#dec-026) | Return 404 for a missing referenced resource | API | Accepted | Not implemented |
| [DEC-027](#dec-027) | Map database rows to API objects explicitly | API | Accepted | Partially implemented |
| [DEC-028](#dec-028) | Use one-based pages and clamp integer limits | API | Accepted | Not implemented |
| [DEC-029](#dec-029) | Return named collections and flat pagination fields | API | Accepted | Not implemented |
| [DEC-030](#dec-030) | Return successful empty and out-of-range pages | API | Accepted | Not implemented |
| [DEC-031](#dec-031) | Filter CMS articles and banners by creation date | API | Accepted | Not implemented |
| [DEC-032](#dec-032) | Interpret CMS date filters in Europe/Prague | API | Accepted | Not implemented |
| [DEC-033](#dec-033) | Include both calendar dates in CMS date ranges | API | Accepted | Not implemented |
| [DEC-034](#dec-034) | Reject reversed date ranges | API | Accepted | Not implemented |
| [DEC-035](#dec-035) | Manage authors and categories as separate name resources | Business logic | Accepted | Implemented |
| [DEC-036](#dec-036) | Require one author and one category per article | Business logic | Accepted | Partially implemented |
| [DEC-037](#dec-037) | Allow editors to choose Unknown explicitly | Business logic | Accepted | Not implemented |
| [DEC-038](#dec-038) | Reassign all articles before deleting an author or category | Business logic | Accepted | Implemented |
| [DEC-039](#dec-039) | Update article modification times on reassignment | Business logic | Accepted | Implemented |
| [DEC-040](#dec-040) | Save an article and its distinct preview as one unit | Business logic | Accepted | Partially implemented |
| [DEC-041](#dec-041) | Require complete content even when saving a draft | Business logic | Accepted | Partially implemented |
| [DEC-042](#dec-042) | Use flat article and banner create and update payloads | Business logic | Accepted | Not implemented |
| [DEC-043](#dec-043) | Model active drafts, active publications and inactive records | Business logic | Accepted | Partially implemented |
| [DEC-044](#dec-044) | Preserve first publication time within each activation cycle | Business logic | Accepted | Partially implemented |
| [DEC-045](#dec-045) | Publish edits to live content explicitly | Business logic | Accepted | Not implemented |
| [DEC-046](#dec-046) | Restore articles and banners as drafts with PATCH on the item | Business logic | Accepted | Not implemented |
| [DEC-047](#dec-047) | Treat repeated deactivation as successful | Business logic | Accepted | Not implemented |
| [DEC-048](#dec-048) | Protect live records against repeated restoration | Business logic | Accepted | Not implemented |
| [DEC-049](#dec-049) | Allow at most one visible hero banner | Business logic | Accepted | Implemented |
| [DEC-050](#dec-050) | Replace the visible banner atomically | Business logic | Accepted | Not implemented |
| [DEC-051](#dec-051) | Serialize concurrent banner publications | Business logic | Accepted | Not implemented |
| [DEC-052](#dec-052) | Restrict article slugs to ASCII letters, digits and internal hyphens | Business logic | Accepted | Partially implemented |
| [DEC-053](#dec-053) | Register externally hosted files by URL | Media | Accepted | Partially implemented |
| [DEC-054](#dec-054) | Accept valid HTTPS media URLs up to 2048 characters | Media | Accepted | Partially implemented |
| [DEC-055](#dec-055) | Validate URL syntax without contacting media hosts | Media | Accepted | Not implemented |
| [DEC-056](#dec-056) | Let administrators declare the media type | Media | Accepted | Partially implemented |
| [DEC-057](#dec-057) | Require image media for image references | Media | Accepted | Not implemented |
| [DEC-058](#dec-058) | Use Plate UI for structured rich text | Editor | Accepted | Not implemented |
| [DEC-059](#dec-059) | Require meaningful editor content on every save | Editor | Accepted | Partially implemented |
| [DEC-060](#dec-060) | Reference library media by ID inside Plate content | Editor | Accepted | Not implemented |
| [DEC-061](#dec-061) | Block deletion of media used by any content | Media | Accepted | Partially implemented |
| [DEC-062](#dec-062) | Search stored Plate documents before deleting media | Media | Accepted | Not implemented |
| [DEC-063](#dec-063) | Delete only the media library record | Media | Accepted | Not implemented |
| [DEC-064](#dec-064) | Place Unknown last in CMS author and category lists | CMS | Accepted | Partially implemented |
| [DEC-065](#dec-065) | Order CMS articles by creation time | CMS | Accepted | Not implemented |
| [DEC-066](#dec-066) | Show active and inactive banner lists newest first | CMS | Accepted | Not implemented |
| [DEC-067](#dec-067) | Order the Media Library by descending ID | CMS | Accepted | Not implemented |
| [DEC-068](#dec-068) | Open a prefilled article editor from CMS cards | CMS | Accepted | Not implemented |
| [DEC-069](#dec-069) | Edit article and preview together with a library picker | CMS | Accepted | Not implemented |
| [DEC-070](#dec-070) | Show published preview cards newest first on the homepage | Public website | Accepted | Not implemented |
| [DEC-071](#dec-071) | Show only categories with visible articles in public navigation | Public website | Accepted | Not implemented |
| [DEC-072](#dec-072) | Use stable ID and slug URLs for article pages | Public website | Accepted | Not implemented |
| [DEC-073](#dec-073) | Replace an outdated slug in browser history | Public website | Accepted | Not implemented |
| [DEC-074](#dec-074) | Return author identity and display name on public articles | Public website | Accepted | Not implemented |
| [DEC-075](#dec-075) | Keep the About the Author page static | Public website | Accepted | Not implemented |
| [DEC-076](#dec-076) | Expose only active published articles to public readers | Public website | Accepted | Not implemented |
| [DEC-077](#dec-077) | Return the current public banner directly or JSON null | Public website | Accepted | Not implemented |
| [DEC-078](#dec-078) | Make all registered media metadata public | Public website | Accepted | Not implemented |
| [DEC-079](#dec-079) | Restrict unprotected CMS routes to trusted development access | Security | Accepted | Unknown |
| [DEC-080](#dec-080) | Implement access controls before public CMS deployment | Security | Accepted | Not implemented |
| [DEC-081](#dec-081) | Target Netlify Identity for authentication | Security | Accepted | Not implemented |
| [DEC-082](#dec-082) | Use one Administrator role for the MVP | Security | Accepted | Not implemented |
| [DEC-083](#dec-083) | Require invitations for administrator access | Security | Accepted | Not implemented |
| [DEC-084](#dec-084) | Keep credentials and sensitive diagnostics server-side | Security | Accepted | Partially implemented |
| [DEC-085](#dec-085) | Add automated endpoint tests incrementally and retain Postman | Development | Accepted | Implemented |
| [DEC-086](#dec-086) | Extend TypeScript and ESLint checks to functions | Development | Accepted | Implemented |
| [DEC-087](#dec-087) | Review focused changes and preserve developer ownership | Development | Accepted | Not applicable |
| [DEC-088](#dec-088) | Consider React Hook Form for CMS forms | Frontend | Proposed | Not implemented |
| [DEC-089](#dec-089) | Consider Zod for frontend validation | Frontend | Proposed | Not implemented |
| [DEC-090](#dec-090) | Finalize Plate node schemas after testing the configured editor | Editor | Deferred | Not implemented |
| [DEC-091](#dec-091) | Identify public articles by slug alone | Public website | Superseded | Not applicable |
| [DEC-092](#dec-092) | Wrap article and banner writes in resource envelopes | API | Superseded | Not applicable |
| [DEC-093](#dec-093) | Use POST for article restoration | API | Superseded | Not applicable |
| [DEC-094](#dec-094) | Restore content through a dedicated PATCH restore path | API | Superseded | Not applicable |
| [DEC-095](#dec-095) | Retain publication status during deactivation | Business logic | Superseded | Not applicable |
| [DEC-096](#dec-096) | Use creation time as the public publication-order proxy | Business logic | Superseded | Not applicable |
| [DEC-097](#dec-097) | Wrap the public hero response under the banner key | API | Superseded | Not applicable |
| [DEC-098](#dec-098) | Use the generic items key for paginated collections | API | Superseded | Not applicable |
| [DEC-099](#dec-099) | Nest article pagination metadata | API | Superseded | Not applicable |
| [DEC-100](#dec-100) | Store article attribution as free text | Database | Superseded | Not applicable |
| [DEC-101](#dec-101) | Store binary media in the database | Database | Superseded | Not applicable |
| [DEC-102](#dec-102) | Exclude authentication and authorization from initial MVP scope | Security | Superseded | Not applicable |
| [DEC-103](#dec-103) | Reject unsupported author methods with 405 and Allow | API | Accepted | Implemented |
| [DEC-104](#dec-104) | Return a generic 500 for unexpected author failures | API | Accepted | Implemented |
| [DEC-105](#dec-105) | Retain the listed category creation 404 without a runtime trigger | API | Accepted | Implemented |
| [DEC-106](#dec-106) | Return 400 for invalid public article IDs | API | Accepted | Not implemented |

## Project scope and objectives

<a id="dec-001"></a>

### DEC-001 — Build a CMS and public site about Alexander Eckerdt

**Category:** Scope

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Editors curate material about Alexander Eckerdt’s life and work.

**Decision:** Provide an administration interface for managing articles, authors, categories, media and hero banners, and a public site for readers.

**Rationale:** The recovered project goal is to curate and publish material about the artist. No further rationale is recorded.

**Consequences:** The migration and category endpoints exist. Both user interfaces remain to be built.

**Source:** REC-001, [README], [Overview] § Goal

**Related decisions:** [DEC-018](#dec-018), [DEC-070](#dec-070)

<a id="dec-002"></a>

### DEC-002 — Use the project to learn full-stack development

**Category:** Scope

**Status:** Accepted

**Implementation status:** Not applicable

**Context:** The developer already works with React and TypeScript.

**Decision:** Prioritize backend learning. Explain new concepts through real requests, validation, SQL, transactions and responses during each focused step.

**Rationale:** The mentoring goal is to understand how backend decisions affect the application.

**Consequences:** Keep examples tied to actual work and distinguish planned behavior from running code.

**Source:** REC-001, REC-002, [Guidance] § 1, [Overview] § Goal

**Related decisions:** [DEC-003](#dec-003), [DEC-085](#dec-085)

<a id="dec-003"></a>

### DEC-003 — Design operations in OpenAPI before implementation

**Category:** Scope

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The API must be understandable independently of the server framework.

**Decision:** Define operations and their referenced schemas in OpenAPI YAML first. Derive relational requirements from them and resolve conflicts with the owner before coding.

**Rationale:** This keeps HTTP design independent of framework choices.

**Consequences:** Review operations and referenced schemas together. A working handler alone cannot establish approval.

**Source:** REC-004, [Guidance] §§ 2–4, [API] `info`

**Related decisions:** [DEC-009](#dec-009), [DEC-018](#dec-018), [DEC-019](#dec-019)

## Technology stack and architecture

<a id="dec-004"></a>

### DEC-004 — Use React, TypeScript and Vite for the frontend

**Category:** Architecture

**Status:** Accepted

**Implementation status:** Implemented

**Context:** The administration interface and public site share a frontend project.

**Decision:** Use React with TypeScript and the Vite toolchain.

**Rationale:** A familiar frontend keeps the mentoring focus on backend development.

**Consequences:** The entry point and starter app run in this stack. The CMS screens and public pages are still pending.

**Source:** REC-002, [Package], [Entry], [App]

**Related decisions:** [DEC-002](#dec-002), [DEC-068](#dec-068), [DEC-070](#dec-070)

<a id="dec-005"></a>

### DEC-005 — Run the API as Node.js and TypeScript Netlify Functions

**Category:** Architecture

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Older overview material leaves the Node.js execution model open.

**Decision:** Use serverless Netlify Functions for CMS and public operations in the frontend repository. No separate application framework is required.

**Rationale:** The category function provides a working example without a separate backend service.

**Consequences:** The category and author functions are implemented. Use Netlify Dev to test their routing.

**Source:** Q-043, REC-003, REC-006, [Handler], [Overview] § Decisions still for mentoring

**Related decisions:** [DEC-006](#dec-006), [DEC-007](#dec-007), [DEC-018](#dec-018)

<a id="dec-006"></a>

### DEC-006 — Access PostgreSQL through parameterized direct SQL

**Category:** Architecture

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Handlers need ordinary queries and transactions.

**Decision:** Use `@netlify/database` and `getDatabase()`. Bind values with tagged `db.sql` or positional parameters on a pooled client. Use direct SQL without an ORM.

**Rationale:** Direct queries expose the relational concepts being taught and give the developer control over database operations.

**Consequences:** Handlers must validate input and explicitly map query results. Never interpolate untrusted values into SQL text.

**Source:** Q-044, REC-006, [Package], [Handler] `getDatabase`, [Guidance] § 4

**Related decisions:** [DEC-017](#dec-017), [DEC-027](#dec-027)

## Infrastructure and deployment

<a id="dec-007"></a>

### DEC-007 — Host the frontend on Netlify from the shared GitHub project

**Category:** Infrastructure

**Status:** Accepted

**Implementation status:** Unknown

**Context:** The recovered project setup names GitHub and Netlify.

**Decision:** Keep the frontend and functions together in `project-eckerdt-cms` on GitHub and use Netlify for frontend hosting.

**Rationale:** The recovered record names both services without stating why they were chosen.

**Consequences:** The recovered site name `eckerdt.netlify.app` is historical evidence only. Current publication, linkage and network protection are unverified.

**Source:** REC-006, REC-007, REC-074, [Overview] § Architecture, [Hosting]

**Related decisions:** [DEC-005](#dec-005), [DEC-079](#dec-079)

<a id="dec-008"></a>

### DEC-008 — Start with an empty Netlify Database PostgreSQL database

**Category:** Infrastructure

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The initial schema targets a fresh relational database.

**Decision:** Use managed PostgreSQL through Netlify Database and initialize an empty database without a legacy data import.

**Rationale:** There was no legacy data to import. The original provider-selection rationale is unavailable.

**Consequences:** The SDK and migration are present. Provisioning and applied migrations require separate environment evidence.

**Source:** REC-006, REC-010, REC-070, [Hosting], [Migration], [Package]

**Related decisions:** [DEC-006](#dec-006), [DEC-009](#dec-009), [DEC-010](#dec-010)

<a id="dec-009"></a>

### DEC-009 — Deploy schema changes through versioned migrations

**Category:** Infrastructure

**Status:** Accepted

**Implementation status:** Implemented

**Context:** The repository contains deployable SQL and explanatory copies.

**Decision:** Use `netlify/database/migrations/` for ordered schema changes. Keep `docs/sql/` as reference material. Add a new migration for changes to an applied schema.

**Rationale:** Versioned migrations preserve what each database was expected to run.

**Consequences:** Migration `0001_initial_schema` contains tables, indexes and seeds. Editing reference SQL alone does not update a database.

**Source:** REC-070, [Hosting] § Documentation versus migrations, [Migration], [Tables], [Indexes], [Seeds]

**Related decisions:** [DEC-008](#dec-008), [DEC-010](#dec-010)

## Database and data integrity

<a id="dec-010"></a>

### DEC-010 — Model the CMS with five relational tables

**Category:** Database

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Articles share authors, categories and media. Banners also use media.

**Decision:** Keep `authors`, `categories`, `media`, `articles` and `hero_banners` as the five core tables. Enforce direct relationships with non-null foreign keys and `ON DELETE RESTRICT`.

**Rationale:** Shared records can be referenced by many articles and banners without duplicating their metadata.

**Consequences:** Explicitly handle reassignment and deletion. The database cannot see embedded media IDs as foreign keys.

**Source:** REC-008, REC-019, REC-071, [Schema] § Meaning of relationships, [Migration] tables 1–5

**Related decisions:** [DEC-036](#dec-036), [DEC-040](#dec-040), [DEC-061](#dec-061)

<a id="dec-011"></a>

### DEC-011 — Generate numeric resource IDs in PostgreSQL

**Category:** Database

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Resources need stable integer identifiers, including newly registered media.

**Decision:** Use `INTEGER GENERATED BY DEFAULT AS IDENTITY` primary keys. Normal creates omit the ID. Return the generated ID in the API resource, including for media.

**Rationale:** Database generation avoids requiring clients to allocate unique IDs.

**Consequences:** The migration can seed reserved negative IDs. The media endpoint still needs to return its generated ID.

**Source:** Q-028, REC-009, [Migration] primary keys, [API] `MediaInput`, `Media`

**Related decisions:** [DEC-012](#dec-012), [DEC-024](#dec-024), [DEC-053](#dec-053)

<a id="dec-012"></a>

### DEC-012 — Protect both Unknown fallback records in the backend

**Category:** Database

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Removing an author or category must leave each article with valid references.

**Decision:** Seed `Unknown` at ID `-1` separately in `authors` and `categories`. Forbid renaming or deleting either record in the backend. Only categories have `is_system`, true on the fallback. No protection triggers are required.

**Rationale:** The fallbacks must remain available for reassignment.

**Consequences:** Both handlers protect the reserved ID. The category handler also checks its system flag. Direct SQL must respect the fallback protections.

**Source:** REC-011, REC-033, REC-042, [Seeds], [Handler] `is_system`, [Overview] § Confirmed database decisions

**Related decisions:** [DEC-024](#dec-024), [DEC-037](#dec-037), [DEC-038](#dec-038)

<a id="dec-013"></a>

### DEC-013 — Enforce unique names while preserving accents

**Category:** Database

**Status:** Accepted

**Implementation status:** Implemented

**Context:** An author or category name must be unique within its own resource.

**Decision:** Trim surrounding whitespace before storage. Reject blank names and duplicates ignoring case. Preserve accents, so `José` and `Jose` may coexist. Retain the unique indexes on `lower(btrim(name))`.

**Rationale:** Case and padding should not create duplicates. Accents can distinguish names.

**Consequences:** Author and category creation each target their normalized-name index. Rename maps a unique violation to a name conflict when PostgreSQL identifies the matching index. Verify hosted database collation independently. SQL `btrim` and JavaScript `trim` handle surrounding whitespace differently.

**Source:** Q-008, REC-013, REC-035, REC-042, [Indexes], [API] `AuthorInput`, [Handler] `readCategoryName`

**Related decisions:** [DEC-014](#dec-014), [DEC-035](#dec-035)

<a id="dec-014"></a>

### DEC-014 — Check the submitted name length before trimming

**Category:** Database

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Both author and category input schemas limit names to 255 characters.

**Decision:** Enforce 1–255 characters on the supplied string, then trim and reject a blank result. Save the trimmed name.

**Rationale:** The approved bound applies to the submitted value, including surrounding whitespace.

**Consequences:** Both handlers count Unicode code points before trimming on creation and rename. A 257-character submission with 255 letters between two spaces fails.

**Source:** Q-009, REC-017, [API] `CategoryInput`, `AuthorInput`, [Handler] `readCategoryName`

**Related decisions:** [DEC-013](#dec-013), [DEC-023](#dec-023)

<a id="dec-015"></a>

### DEC-015 — Reserve each article slug globally and case-sensitively

**Category:** Database

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Slugs identify the readable part of article URLs.

**Decision:** Enforce case-sensitive `UNIQUE(slug)` across all articles, including drafts and inactive records. Editors may change slugs without creating server redirects.

**Rationale:** A stable numeric ID allows the readable part of a URL to change. The original reason for case sensitivity is unavailable.

**Consequences:** Deactivation does not release a slug. Database uniqueness exists, while editing and navigation require application code.

**Source:** REC-014, REC-062, [Migration] `articles_slug_unique`, [Overview] § Confirmed database decisions

**Related decisions:** [DEC-052](#dec-052), [DEC-072](#dec-072), [DEC-073](#dec-073)

<a id="dec-016"></a>

### DEC-016 — Maintain article and banner timestamps in the backend

**Category:** Database

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Articles and banners expose creation, update and publication times.

**Decision:** Store times as `TIMESTAMPTZ` and expose API date-time strings. Initialize `created_at` and `updated_at` on creation and maintain `updated_at` in backend mutations. Do not rely on an update trigger.

**Rationale:** The backend already owns the business transitions. The original rationale for choosing it over triggers is unavailable.

**Consequences:** Database defaults apply at insertion. A write that changes content or state must maintain the update time, including indirect reassignment.

**Source:** REC-012, [Overview] § Confirmed database decisions, [Migration] defaults, [Handler] article update

**Related decisions:** [DEC-039](#dec-039), [DEC-044](#dec-044), [DEC-047](#dec-047), [DEC-048](#dec-048)

<a id="dec-017"></a>

### DEC-017 — Keep dependent database writes in one transaction

**Category:** Database

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** A partial reassignment or publication would leave inconsistent resources.

**Decision:** Use one pooled client for dependent statements. Lock relevant rows when needed, commit only on success, roll back on failure or early exit, and release the client in `finally`.

**Rationale:** All changes in a business operation must succeed or fail together.

**Consequences:** Category deletion demonstrates the pattern. Other dependent operations still need implementation and rollback tests.

**Source:** REC-034, REC-042, REC-057, [Guidance] § 4, [Handler] DELETE, [API] `createBanner`

**Related decisions:** [DEC-006](#dec-006), [DEC-038](#dec-038), [DEC-050](#dec-050), [DEC-062](#dec-062)

## API design and validation

<a id="dec-018"></a>

### DEC-018 — Separate CMS management from public read-only operations

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Editors and readers need different access to content.

**Decision:** Use REST resources under `/api/cms` for administration and GET operations under `/api/public` for public content. Follow [API] for exact paths, media types and payloads.

**Rationale:** Public clients need only the reading interface.

**Consequences:** The category and author functions each implement four CMS operations. The path prefix provides no access control.

**Source:** REC-004, REC-064, REC-069, [API] `paths`, [Handler] `config.path`

**Related decisions:** [DEC-003](#dec-003), [DEC-076](#dec-076), [DEC-079](#dec-079)

<a id="dec-019"></a>

### DEC-019 — Retain the mentor-approved HTTP response codes

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The contract and the category handler use different status sets.

**Decision:** Keep `200`, `201`, `400` and `404` as documented per operation. Use `201` for creation, `200` for other successes, `400` for invalid requests and `404` for missing resources where defined.

**Rationale:** The mentor approved this contract and the owner confirmed it as final.

**Consequences:** The operation response lists remain as approved. The owner later clarified author method rejection and unexpected failures, the listed category creation `404` and invalid public article IDs in DEC-103 through DEC-106. The category handler still has `405` and `500` responses outside the listed operation responses.

**Source:** Q-002, REC-039, REC-068, REC-072, v0.6.5 `info.x-open-questions` at `9378157`, [API] operation responses, [Handler]

**Related decisions:** [DEC-020](#dec-020), [DEC-023](#dec-023), [DEC-026](#dec-026), [DEC-103](#dec-103), [DEC-104](#dec-104), [DEC-105](#dec-105), [DEC-106](#dec-106)

<a id="dec-020"></a>

### DEC-020 — Require a code and a message in every API error

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Several failures can share the same HTTP status.

**Decision:** Return JSON containing required string fields `code` and `message` for CMS and public errors. Keep internal details out of responses.

**Rationale:** React can branch on a stable identifier while users receive a readable explanation.

**Consequences:** OpenAPI v0.6.6 requires both fields in `ApiError`. The category handler now returns `code` and `message` for every error response.

**Source:** Q-001, REC-068, v0.6.5 `ErrorDraft` at `9378157`, [API] `ApiError`, [Handler] error responses

**Related decisions:** [DEC-019](#dec-019), [DEC-021](#dec-021), [DEC-022](#dec-022)

<a id="dec-021"></a>

### DEC-021 — Name business errors by resource and share technical codes

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Frontend logic must identify failures across resources.

**Decision:** Use `UPPER_SNAKE_CASE` with a resource prefix for business errors. Shared technical errors use generic names, for example `INVALID_JSON`.

**Rationale:** Clients can distinguish resource-specific failures and reuse common handling.

**Consequences:** The handlers use resource-specific codes for name conflicts, protected fallbacks and missing records. Both use `INVALID_JSON` for malformed JSON.

**Source:** Q-003, v0.6.5 `ErrorDraft` at `9378157`, [API] `ApiError`, [Handler]

**Related decisions:** [DEC-020](#dec-020), [DEC-022](#dec-022)

<a id="dec-022"></a>

### DEC-022 — Return field validation failures together

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** One submission can have several invalid fields.

**Decision:** For field validation failures use `400`, `code: VALIDATION_FAILED`, a message and an `errors` array. Each entry contains `field`, `code` and `message`. The array is optional for other errors.

**Rationale:** React can show all input problems in one pass.

**Consequences:** OpenAPI v0.6.6 defines the error shape. Category PUT collects both ID and body field errors for a well-formed JSON request. Malformed JSON returns `INVALID_JSON`.

**Source:** Q-004, v0.6.5 `ErrorDraft` at `9378157`, [API] `ApiError` and `BadRequest`, [Guidance] § 4

**Related decisions:** [DEC-020](#dec-020), [DEC-021](#dec-021), [DEC-023](#dec-023)

<a id="dec-023"></a>

### DEC-023 — Validate request inputs before database-dependent rules

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** An invalid form can also refer to records that do not exist.

**Decision:** Validate the route, parameters and request data before database lookups. Distinguish invalid JSON from invalid fields. Enforce declared bounds, including a positive `minLength` for strings that have `maxLength`. Collect input failures first.

**Rationale:** Early validation avoids unnecessary queries and makes the error status predictable.

**Consequences:** Category requests finish input validation before database access. A blank title and a missing author first produce `400`. A valid request with a missing author then produces `404`.

**Source:** Q-045, REC-017, [API] input schemas, [Handler] POST and PUT

**Related decisions:** [DEC-014](#dec-014), [DEC-022](#dec-022), [DEC-024](#dec-024), [DEC-025](#dec-025), [DEC-026](#dec-026)

<a id="dec-024"></a>

### DEC-024 — Accept positive PostgreSQL IDs and reserved fallbacks

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The HTTP schemas use integers and PostgreSQL stores signed four-byte IDs.

**Decision:** Accept resource IDs from `1` through `2147483647`. Permit `-1` only for the Unknown author or category. Reject invalid formats, zero, other negatives and overflow as invalid input.

**Rationale:** Avoid meaningless lookups and values outside the database type.

**Consequences:** Category item requests enforce the PostgreSQL integer range before database access. The handler recognizes `-1` as Unknown and protects it against mutation.

**Source:** Q-010, REC-009, [API] path parameters, [Migration] primary keys, [Handler] `idParam`

**Related decisions:** [DEC-011](#dec-011), [DEC-012](#dec-012), [DEC-026](#dec-026), [DEC-037](#dec-037)

<a id="dec-025"></a>

### DEC-025 — Apply additional-property rules per input schema

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** JSON object shapes vary across operations.

**Decision:** Reject unexpected properties when the schema declares `additionalProperties: false`, including `AuthorInput`, `MediaInput` and `RestoreRequest`. Otherwise ignore extras and persist only recognized input fields.

**Rationale:** This preserves each operation’s documented contract and keeps server-managed fields under backend control.

**Consequences:** Category validation can ignore a submitted `isSystem`. Author creation and rename report it as `UNEXPECTED_FIELD` along with any other body field errors.

**Source:** Q-011, [API] `CategoryInput`, `AuthorInput`, `MediaInput`, `RestoreRequest`, [Handler] `readCategoryName`

**Related decisions:** [DEC-023](#dec-023), [DEC-035](#dec-035), [DEC-046](#dec-046)

<a id="dec-026"></a>

### DEC-026 — Return 404 for a missing referenced resource

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** A well-formed article or banner can point to an absent author, category or media record.

**Decision:** Return `404` for a valid reference ID with no matching record. Return `400` for invalid IDs and incompatible media types.

**Rationale:** A missing resource is distinct from invalid input.

**Consequences:** Validate references before persisting changes. Preserve database integrity if a reference disappears during a write.

**Source:** Q-025, [API] `createArticle`, `updateArticle`, `createBanner`, `updateBanner`, [Migration] foreign keys

**Related decisions:** [DEC-023](#dec-023), [DEC-024](#dec-024), [DEC-057](#dec-057)

<a id="dec-027"></a>

### DEC-027 — Map database rows to API objects explicitly

**Category:** API

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** SQL names and JSON names differ.

**Decision:** Keep SQL columns in `snake_case` and API fields in `camelCase`. Map typed rows explicitly, as in `CategoryRow` → `toCategory` → `Category`.

**Rationale:** An explicit mapping keeps database representation separate from the public contract.

**Consequences:** Return `isSystem` for categories and keep database-only field names internal.

**Source:** REC-037, REC-072, [Guidance] § 4, [Handler] `toCategory`, [API] `Category`

**Related decisions:** [DEC-006](#dec-006), [DEC-035](#dec-035)

<a id="dec-103"></a>

### DEC-103 — Reject unsupported author methods with 405 and Allow

**Category:** API

**Status:** Accepted

**Implementation status:** Implemented

**Context:** An unsupported method, such as PATCH on the author item route, may reach the author handler.

**Decision:** Reject unsupported methods in the author handler with `405`, a JSON error with code `METHOD_NOT_ALLOWED` and an `Allow` header. Use `GET, POST` on the collection route and `PUT, DELETE` on the item route. Check the method before reading the body or accessing the database.

**Rationale:** The header tells the caller which methods the route supports. Handler-level rejection gives the author API a predictable error body that can be tested directly.

**Consequences:** The author handler rejects unsupported methods with `Allow: GET, POST` on the collection and `Allow: PUT, DELETE` on the item route. Preserve the approved OpenAPI response lists for supported operations.

**Source:** Owner approval of option A for question 1 in the follow-up API response clarification, [API] CMS Authors, [Handler] category method rejection

**Related decisions:** [DEC-019](#dec-019), [DEC-020](#dec-020), [DEC-035](#dec-035)

<a id="dec-104"></a>

### DEC-104 — Return a generic 500 for unexpected author failures

**Category:** API

**Status:** Accepted

**Implementation status:** Implemented

**Context:** An author operation can fail unexpectedly. A failure during deletion may occur after articles have been reassigned within the transaction.

**Decision:** Attempt rollback when a transaction is active. Return `500` with `{"code":"INTERNAL_ERROR","message":"Internal server error"}`. Keep diagnostic details on the server and sanitize them before logging.

**Rationale:** A stable response lets clients handle unexpected failures consistently. Rollback protects the author and article assignments when a deletion cannot finish.

**Consequences:** The author handler returns the generic error and limits diagnostics to the operation and SQLSTATE when available. Deletion attempts rollback on failure and discards the connection if rollback fails. Preserve the mentor-approved OpenAPI response lists.

**Source:** Owner approval of option A for question 2 in the follow-up API response clarification

**Related decisions:** [DEC-017](#dec-017), [DEC-019](#dec-019), [DEC-020](#dec-020), [DEC-038](#dec-038), [DEC-084](#dec-084)

<a id="dec-105"></a>

### DEC-105 — Retain the listed category creation 404 without a runtime trigger

**Category:** API

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Category creation accepts a name and has no reference to an existing resource. Its approved response list includes `404` without identifying a missing-resource case.

**Decision:** Keep the listed `404` for `POST /api/cms/categories`. Category creation has no approved runtime trigger for it.

**Rationale:** Preserve the approved contract and avoid introducing a business rule with no agreed meaning.

**Consequences:** The existing handler has no `404` branch for category creation. Tests should exercise the implemented creation and validation cases.

**Source:** Owner approval of option A for question 3 in the follow-up API response clarification, [API] `createCategory`, [Handler]

**Related decisions:** [DEC-019](#dec-019), [DEC-026](#dec-026), [DEC-035](#dec-035)

<a id="dec-106"></a>

### DEC-106 — Return 400 for invalid public article IDs

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Public article detail lists `200` and `404` in OpenAPI. An invalid ID such as `abc` can be detected before looking up an article.

**Decision:** For `GET /api/public/articles/{id}`, reject IDs that fail the approved validation rules before database access. Return `400` with `VALIDATION_FAILED` and an error entry for `id`. A valid ID for a missing, draft or inactive article returns `404`.

**Rationale:** The client can distinguish an invalid ID from a valid ID for an unavailable article.

**Consequences:** The invalid-ID `400` is approved runtime behavior outside this operation's listed responses. Preserve the mentor-approved OpenAPI response list.

**Source:** Owner approval of option A for question 4 in the follow-up API response clarification, [API] `getPublicArticle`

**Related decisions:** [DEC-019](#dec-019), [DEC-022](#dec-022), [DEC-024](#dec-024), [DEC-076](#dec-076)

## Pagination, filtering and ordering

<a id="dec-028"></a>

### DEC-028 — Use one-based pages and clamp integer limits

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Articles, hero banners, media and public article cards can span many pages.

**Decision:** Use `page` starting at 1, default 1, and `limit` default 10. Clamp integer limits to 5–100 and reject non-integers with `400`. Filter before pagination.

**Rationale:** A shared bounded page size keeps lists predictable.

**Consequences:** Report the effective limit as `pageSize`. Authors and categories remain unpaginated.

**Source:** REC-027, REC-036, REC-051, REC-056, REC-065, [API] `Page`, `Limit`, paginated list operations

**Related decisions:** [DEC-029](#dec-029), [DEC-030](#dec-030), [DEC-035](#dec-035)

<a id="dec-029"></a>

### DEC-029 — Return named collections and flat pagination fields

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Recovered examples differ from the approved response schemas.

**Decision:** Return `articles`, `media` or `banners` alongside top-level `total`, `page` and `pageSize`. Present the array first in examples. JSON object order has no semantic meaning.

**Rationale:** Named arrays identify the resource. The top-level metadata follows the mentor-approved contract.

**Consequences:** Use the same shape for CMS and public article pages. Do not introduce an `items` key or a nested `pagination` object.

**Source:** REC-030, REC-051, REC-056, REC-063, REC-065, REC-066, [API] `PageArticles`, `PageBanners`, `PageMedia`, `PagePublicArticleCards`

**Related decisions:** [DEC-028](#dec-028), [DEC-030](#dec-030)

**Supersedes:** [DEC-098](#dec-098), [DEC-099](#dec-099)

<a id="dec-030"></a>

### DEC-030 — Return successful empty and out-of-range pages

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** A filter can match nothing or a client can request a page beyond the last result.

**Decision:** Return `200` and an empty collection in both cases. Keep the requested page, effective page size and actual total after filtering.

**Rationale:** Clients can decide how to navigate without losing the true result count.

**Consequences:** Page 5 with 25 matches and a page size of 10 returns an empty list with `total: 25`. No matches yields `total: 0`.

**Source:** Q-017, REC-030, REC-067, [API] paginated response schemas

**Related decisions:** [DEC-028](#dec-028), [DEC-029](#dec-029)

<a id="dec-031"></a>

### DEC-031 — Filter CMS articles and banners by creation date

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Both list operations accept `fromDate` and `toDate` without specifying the timestamp.

**Decision:** Apply these filters to `createdAt` for articles and hero banners.

**Rationale:** Creation time exists for drafts, published and inactive records and follows CMS ordering.

**Consequences:** Editing or publishing a record does not change its date-filter membership.

**Source:** Q-013, [API] `listCmsArticles`, `listBanners`, [Migration] `created_at`

**Related decisions:** [DEC-032](#dec-032), [DEC-033](#dec-033), [DEC-034](#dec-034), [DEC-065](#dec-065), [DEC-066](#dec-066)

<a id="dec-032"></a>

### DEC-032 — Interpret CMS date filters in Europe/Prague

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The API accepts calendar dates and the database stores instants.

**Decision:** Use the `Europe/Prague` time zone for each calendar boundary.

**Rationale:** This follows the administrator’s Czech calendar across daylight saving changes.

**Consequences:** Compute boundaries using the named time zone. A fixed UTC offset cannot cover the whole year.

**Source:** Q-014, [API] date parameters, [Migration] `TIMESTAMPTZ` columns

**Related decisions:** [DEC-031](#dec-031), [DEC-033](#dec-033)

<a id="dec-033"></a>

### DEC-033 — Include both calendar dates in CMS date ranges

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Editors may request a single day or an inclusive range.

**Decision:** Include the entire start and end dates when supplied. For timestamps the upper boundary is the start of the following local day, excluded.

**Rationale:** Editors expect all content created on the selected final date.

**Consequences:** A late evening record on `toDate` remains in the results, including on days where the offset changes.

**Source:** Q-015, [API] `fromDate`, `toDate`

**Related decisions:** [DEC-031](#dec-031), [DEC-032](#dec-032), [DEC-034](#dec-034)

<a id="dec-034"></a>

### DEC-034 — Reject reversed date ranges

**Category:** API

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The starting date can be later than the ending date.

**Decision:** Return `400` when `fromDate` exceeds `toDate` for CMS articles or banners.

**Rationale:** An inverted range is an input mistake that an empty result could conceal.

**Consequences:** Validate the range before querying. Equal dates are valid.

**Source:** Q-016, [API] `listCmsArticles`, `listBanners`

**Related decisions:** [DEC-023](#dec-023), [DEC-031](#dec-031), [DEC-033](#dec-033)

## Business logic and entity lifecycle

<a id="dec-035"></a>

### DEC-035 — Manage authors and categories as separate name resources

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Editors maintain two independent sets of labels.

**Decision:** Provide list, create, rename and delete for both. The editable field is `name`. Lists are bare arrays including Unknown. Authors expose `id` and `name`. Categories also require `isSystem` and have no slug.

**Rationale:** The CMS can reuse labels across articles.

**Consequences:** OpenAPI v0.6.6 requires `isSystem` for categories. All eight category and author operations are implemented.

**Source:** REC-031, REC-036, REC-037, REC-038, REC-039, REC-040, REC-041, REC-042, [API] CMS Authors and CMS Categories, [Handler]

**Related decisions:** [DEC-012](#dec-012), [DEC-013](#dec-013), [DEC-014](#dec-014), [DEC-027](#dec-027), [DEC-064](#dec-064)

<a id="dec-036"></a>

### DEC-036 — Require one author and one category per article

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** An article author can be someone other than Alexander Eckerdt.

**Decision:** Use mandatory `authorId` and `categoryId` references. Each author and category may be used by zero or many articles.

**Rationale:** Independent resources allow shared attribution and classification.

**Consequences:** The foreign keys exist. Editors still need selection controls and the API must resolve public author names.

**Source:** REC-021, REC-032, REC-041, [API] `ArticleInput`, [Schema] § Meaning of relationships

**Related decisions:** [DEC-035](#dec-035), [DEC-037](#dec-037), [DEC-038](#dec-038), [DEC-074](#dec-074)

**Supersedes:** [DEC-100](#dec-100)

<a id="dec-037"></a>

### DEC-037 — Allow editors to choose Unknown explicitly

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** An author or category may genuinely be unknown at publication time.

**Decision:** Make both fallback records selectable when creating and editing drafts and when publishing.

**Rationale:** Editors can represent missing attribution or classification without inventing a record.

**Consequences:** Allow `-1` for either reference. Protection still applies to the fallback records themselves.

**Source:** Q-006, [API] `ArticleInput`, [Seeds]

**Related decisions:** [DEC-012](#dec-012), [DEC-024](#dec-024), [DEC-036](#dec-036), [DEC-064](#dec-064)

<a id="dec-038"></a>

### DEC-038 — Reassign all articles before deleting an author or category

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Implemented

**Context:** A direct deletion is restricted while articles still reference the parent.

**Decision:** For a regular author or category, reassign every referencing article to the corresponding `-1` record and delete the parent in one transaction. Include drafts, published and inactive content.

**Rationale:** Articles must survive deletion of a shared record without dangling references.

**Consequences:** Both handlers lock the author or category before reassigning its articles and deleting the record. A failed deletion rolls back the reassignment.

**Source:** REC-034, REC-039, REC-042, [API] `deleteCategory`, `deleteAuthor`, [Handler] DELETE, [Migration] foreign keys

**Related decisions:** [DEC-012](#dec-012), [DEC-017](#dec-017), [DEC-039](#dec-039)

<a id="dec-039"></a>

### DEC-039 — Update article modification times on reassignment

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Deleting an author or category changes article foreign keys automatically.

**Decision:** Set `updated_at` for every article reassigned during either deletion, in that transaction.

**Rationale:** An indirect change still changes stored article data.

**Consequences:** Author and category DELETE update the assignment and `updated_at` together in one transaction. Creation and publication timestamps are preserved.

**Source:** Q-005, REC-012, [Handler] `UPDATE articles`, [Overview] § Confirmed database decisions

**Related decisions:** [DEC-016](#dec-016), [DEC-038](#dec-038), [DEC-044](#dec-044)

<a id="dec-040"></a>

### DEC-040 — Save an article and its distinct preview as one unit

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The homepage preview can use a different image and body from the full article.

**Decision:** Store `preview_image_id` and `preview_content` on the article row. Expose a nested `preview` with `imageId` and `content`. Save, publish, deactivate and restore them together.

**Rationale:** One publication unit prevents the preview and article from diverging in lifecycle state.

**Consequences:** The schema contains one row per article. The editor and article handlers must implement the joint workflow.

**Source:** REC-015, REC-020, REC-023, REC-025, [Migration] `articles`, [API] `ArticlePreview`, `Article`

**Related decisions:** [DEC-041](#dec-041), [DEC-042](#dec-042), [DEC-069](#dec-069)

<a id="dec-041"></a>

### DEC-041 — Require complete content even when saving a draft

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Draft and publish actions share the same input shapes.

**Decision:** Require all `ArticleInput` fields, including main image, preview image, both content arrays and desired status. Banners require an image, content and status. Use `draft` or `published` on create and full update.

**Rationale:** Drafts must satisfy the same required-field rules as published records.

**Consequences:** The database requires these references and nonempty arrays. The backend must enforce media type and meaningful content.

**Source:** REC-020, REC-022, REC-023, [Overview] § Publishing lifecycle, [API] `ArticleInput`, `HeroBannerInput`, [Migration]

**Related decisions:** [DEC-040](#dec-040), [DEC-057](#dec-057), [DEC-059](#dec-059)

<a id="dec-042"></a>

### DEC-042 — Use flat article and banner create and update payloads

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Early contracts wrapped resources under `article` or `banner`.

**Decision:** POST and full PUT accept the input object directly, retaining the nested article preview. Return the full resource directly with `201` or `200` respectively. The backend generates IDs, timestamps and initial activation on creation.

**Rationale:** The approved v0.6.5 operations resolve the earlier wrapper conflict. The original reason for changing shape is unavailable.

**Consequences:** OpenAPI v0.6.6 removes the unused `ArticleEnvelope` and `HeroBannerEnvelope` components. Article and banner write handlers are pending.

**Source:** REC-028, REC-029, [API] `createArticle`, `updateArticle`, `createBanner`, `updateBanner`, commit `d7eb108`

**Related decisions:** [DEC-040](#dec-040), [DEC-041](#dec-041), [DEC-046](#dec-046)

**Supersedes:** [DEC-092](#dec-092)

<a id="dec-043"></a>

### DEC-043 — Model active drafts, active publications and inactive records

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Articles and banners can be hidden and recovered.

**Decision:** Use only the three states in the table. DELETE deactivates the record, keeps content intact and clears `status` and `publishedAt`. Return `200` with `{"success":true}`.

| State | `isActive` | `status` | `publishedAt` |
|---|---|---|---|
| Active draft | `true` | `draft` | `null` |
| Active publication | `true` | `published` | Timestamp |
| Inactive | `false` | `null` | `null` |

**Rationale:** Deactivation hides content while preserving it for later restoration.

**Consequences:** SQL checks enforce valid combinations. The handler must perform the transition, including hiding an article’s preview.

**Source:** REC-018, REC-025, REC-052, REC-055, [Overview] § Publishing lifecycle, [Migration] publication state checks, [API] `deactivateArticle`, `deactivateBanner`

**Related decisions:** [DEC-044](#dec-044), [DEC-045](#dec-045), [DEC-046](#dec-046), [DEC-047](#dec-047)

**Supersedes:** [DEC-095](#dec-095)

<a id="dec-044"></a>

### DEC-044 — Preserve first publication time within each activation cycle

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Public ordering needs the actual publication date.

**Decision:** Set `publishedAt` on first publication. Keep it through subsequent publishes of the active record. Clear it on deactivation and start a new timestamp on the next publication after restoration.

**Rationale:** A content edit should not move an older publication to the top. Previous publication dates need not be retained.

**Consequences:** SQL enforces timestamp presence only for published records. The backend must preserve the correct instant through edits.

**Source:** REC-018, REC-059, [Overview] § Confirmed database decisions, [API] `Article.publishedAt`, `HeroBanner.publishedAt`, [Indexes]

**Related decisions:** [DEC-016](#dec-016), [DEC-043](#dec-043), [DEC-070](#dec-070)

<a id="dec-045"></a>

### DEC-045 — Publish edits to live content explicitly

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Unsaved form changes must not affect readers.

**Decision:** Offer Save Draft and Publish for new records and active drafts. For active published articles and banners offer Publish only and update directly on publish. Reject PUT downgrades to draft. Restore inactive content before editing.

**Rationale:** The live version remains unchanged until the editor intentionally publishes.

**Consequences:** There is no separately saved working copy of a live record in this workflow. The backend must enforce the same restrictions as the UI.

**Source:** REC-024, REC-025, REC-054, REC-055, [Overview] § Publishing lifecycle, [API] `updateArticle`, `updateBanner`

**Related decisions:** [DEC-041](#dec-041), [DEC-043](#dec-043), [DEC-044](#dec-044), [DEC-046](#dec-046)

<a id="dec-046"></a>

### DEC-046 — Restore articles and banners as drafts with PATCH on the item

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Editors need to recover inactive content without making it public.

**Decision:** PATCH `/api/cms/articles/{id}` or `/api/cms/hero-banners/{id}` with `{"status":"draft","isActive":true}`. Keep content, set `publishedAt` to null and return the full flat resource with `200`.

**Rationale:** Restoration allows review before a separate publication.

**Consequences:** Use the exact `RestoreRequest` shape on the existing item path. Restoration applies to the article and preview together.

**Source:** REC-025, REC-029, REC-055, [API] `restoreArticle`, `restoreBanner`, `RestoreRequest`, commit `d7eb108`

**Related decisions:** [DEC-040](#dec-040), [DEC-043](#dec-043), [DEC-048](#dec-048)

**Supersedes:** [DEC-094](#dec-094)

<a id="dec-047"></a>

### DEC-047 — Treat repeated deactivation as successful

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** A DELETE request can be retried after the resource is inactive.

**Decision:** Return `200` with `{"success":true}` for an already inactive article or banner. Make no changes, including to `updatedAt`.

**Rationale:** Repeating the request is safe when the requested state already exists.

**Consequences:** Distinguish an inactive record from a missing one.

**Source:** Q-035, [API] `deactivateArticle`, `deactivateBanner`

**Related decisions:** [DEC-016](#dec-016), [DEC-043](#dec-043)

<a id="dec-048"></a>

### DEC-048 — Protect live records against repeated restoration

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** A PATCH restore request can reach an already active record.

**Decision:** For an active draft return `200` and its unchanged resource, including the original update time. For an active published record return `400` without modifying it.

**Rationale:** A retry must never unpublish a live record.

**Consequences:** An already active draft needs no database write. A published record requires a different intentional lifecycle action.

**Source:** Q-036, [API] `restoreArticle`, `restoreBanner`

**Related decisions:** [DEC-016](#dec-016), [DEC-045](#dec-045), [DEC-046](#dec-046)

<a id="dec-049"></a>

### DEC-049 — Allow at most one visible hero banner

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Implemented

**Context:** A homepage can have a single hero or none.

**Decision:** Permit multiple drafts and inactive banners. Enforce at most one active published banner with `hero_banners_one_visible_uq`.

**Rationale:** The partial unique index enforces the visibility limit across database writes.

**Consequences:** The index is in the migration. Publication transitions and homepage display still require handlers.

**Source:** REC-052, REC-053, REC-057, [Indexes], [Migration] `hero_banners_one_visible_uq`

**Related decisions:** [DEC-050](#dec-050), [DEC-051](#dec-051), [DEC-077](#dec-077)

<a id="dec-050"></a>

### DEC-050 — Replace the visible banner atomically

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Publishing a different banner changes two records.

**Decision:** Deactivate the previously visible banner, clearing its status and publication time, then publish its replacement in the same transaction. Maintain update times. Republishing the current banner preserves its publication time.

**Rationale:** A failed replacement must leave the previous publication intact.

**Consequences:** Handle both immediate publication on create and publication through PUT. Leaving the homepage without a banner remains possible by explicit deactivation.

**Source:** REC-053, REC-057, [API] `createBanner`, `updateBanner`, [Overview] § Scope — CMS administration

**Related decisions:** [DEC-017](#dec-017), [DEC-043](#dec-043), [DEC-044](#dec-044), [DEC-049](#dec-049), [DEC-051](#dec-051)

<a id="dec-051"></a>

### DEC-051 — Serialize concurrent banner publications

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Two valid publications may overlap, including when there is no visible banner.

**Decision:** Process competing publications sequentially under database transaction locking. Allow both otherwise valid requests to succeed. The last processed banner remains published.

**Rationale:** This preserves normal replacement semantics when requests overlap.

**Consequences:** The unique index alone can reject a concurrent write. Verify serialization with and without a prior banner. The exact locking implementation remains open.

**Source:** Q-037, REC-057, [Migration] `hero_banners_one_visible_uq`, [API] `createBanner`, `updateBanner`

**Related decisions:** [DEC-017](#dec-017), [DEC-049](#dec-049), [DEC-050](#dec-050)

<a id="dec-052"></a>

### DEC-052 — Restrict article slugs to ASCII letters, digits and internal hyphens

**Category:** Business logic

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Slugs form a readable URL segment.

**Decision:** Require 1–255 characters matching `^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$`. Preserve case. Reject leading, trailing or consecutive hyphens.

**Rationale:** A predictable single URL segment is easy to share.

**Consequences:** OpenAPI v0.6.6 specifies the length and character pattern on `ArticleInput.slug`. SQL rejects blank and duplicate slugs. The article handler must enforce the input pattern.

**Source:** Q-033, REC-014, [API] `ArticleInput.slug`, [Migration] `articles_slug_unique`

**Related decisions:** [DEC-015](#dec-015), [DEC-072](#dec-072), [DEC-073](#dec-073)

## Media and content editor

<a id="dec-053"></a>

### DEC-053 — Register externally hosted files by URL

**Category:** Media

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** The historical storage choice was reopened for mentoring.

**Decision:** Upload files outside the CMS. Register `fileName`, `mediaType` and `url` through POST `/api/cms/media`. Store metadata in PostgreSQL and return a media resource with the generated ID. Keep file names nonblank and within 255 characters.

**Rationale:** Manual registration works across providers and matches the existing metadata schema.

**Consequences:** There is no binary upload in this API. File availability and storage remain the external provider’s responsibility.

**Source:** Q-020, REC-045, REC-047, REC-050, [API] `createMedia`, `MediaInput`, [Migration] `media`

**Related decisions:** [DEC-011](#dec-011), [DEC-054](#dec-054), [DEC-055](#dec-055), [DEC-056](#dec-056), [DEC-063](#dec-063)

**Supersedes:** [DEC-101](#dec-101)

<a id="dec-054"></a>

### DEC-054 — Accept valid HTTPS media URLs up to 2048 characters

**Category:** Media

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** A URI can identify many kinds of resources.

**Decision:** Accept any valid HTTPS URL of 1–2048 characters regardless of provider. Reject HTTP and other schemes. Store it as `VARCHAR(2048)`.

**Rationale:** Editors can choose providers while using encrypted transport.

**Consequences:** OpenAPI v0.6.6 constrains the URL scheme to HTTPS. The backend must check full URL syntax when registering media. Editors must choose reliable sources.

**Source:** Q-021, REC-016, [API] `MediaInput.url`, [Migration] `media.url`

**Related decisions:** [DEC-053](#dec-053), [DEC-055](#dec-055)

<a id="dec-055"></a>

### DEC-055 — Validate URL syntax without contacting media hosts

**Category:** Media

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** An externally hosted file can disappear or be unavailable.

**Decision:** Validate the submitted URL locally. Do not fetch it to verify existence, reachability, content format or size at registration.

**Rationale:** Avoid network requests, timeouts and dependence on provider availability.

**Consequences:** A syntactically valid link to a missing file can be registered. Successful registration does not guarantee playback or display.

**Source:** Q-022, v0.6.5 `info.x-open-questions` at `9378157`, [API] `createMedia`

**Related decisions:** [DEC-053](#dec-053), [DEC-054](#dec-054), [DEC-056](#dec-056), [DEC-078](#dec-078)

<a id="dec-056"></a>

### DEC-056 — Let administrators declare the media type

**Category:** Media

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Provider URLs may have no file extension.

**Decision:** Require the administrator to select `image`, `video` or `audio`. Validate the enum without deriving a type from extensions or remote file contents.

**Rationale:** An extension is an unreliable guide to hosted content.

**Consequences:** The SQL check and API enum exist. A valid declared type can still be inaccurate.

**Source:** Q-023, REC-047, [Migration] `media_type_allowed`, [API] `MediaInput.mediaType`

**Related decisions:** [DEC-055](#dec-055), [DEC-057](#dec-057)

<a id="dec-057"></a>

### DEC-057 — Require image media for image references

**Category:** Media

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** A foreign key to media permits files of any registered type.

**Decision:** Validate that article `mainImageId`, article `preview.imageId` and banner `imageId` refer to a record whose `mediaType` is `image`. Return `400` for another type.

**Rationale:** This prevents a video or audio record from filling an image slot.

**Consequences:** Validate on the server even when the picker filters media. A missing record instead returns `404`.

**Source:** Q-024, [API] `ArticleInput`, `ArticlePreview`, `HeroBannerInput`, [Migration] media foreign keys

**Related decisions:** [DEC-026](#dec-026), [DEC-041](#dec-041), [DEC-056](#dec-056)

<a id="dec-058"></a>

### DEC-058 — Use Plate UI for structured rich text

**Category:** Editor

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Editors need more than plain text and images.

**Decision:** Use Plate UI with components available under a free license. Support JSON output, text, images, galleries and a custom video block.

**Rationale:** The recovered editor requirements call for structured, extensible content. The original comparison of editors is unavailable.

**Consequences:** Plate is absent from the current dependencies. Verify the chosen configuration and license coverage before implementation.

**Source:** REC-045, REC-046, [README], [Overview] § Architecture, [Package]

**Related decisions:** [DEC-059](#dec-059), [DEC-060](#dec-060), [DEC-069](#dec-069), [DEC-090](#dec-090)

<a id="dec-059"></a>

### DEC-059 — Require meaningful editor content on every save

**Category:** Editor

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** An array containing only an empty paragraph passes a nonempty-array check.

**Decision:** For article body, preview body and hero content, require non-whitespace text or a supported media block. Apply this to drafts and publications alike. Store the arrays in `JSONB`.

**Rationale:** An empty editor must not count as complete content.

**Consequences:** SQL and the OpenAPI v0.6.6 `PlateContent` schema require nonempty arrays. Checking for meaningful content still depends on the configured editor's node shapes.

**Source:** Q-029, REC-022, [API] `PlateContent`, [Migration] JSON array checks

**Related decisions:** [DEC-041](#dec-041), [DEC-058](#dec-058), [DEC-090](#dec-090)

<a id="dec-060"></a>

### DEC-060 — Reference library media by ID inside Plate content

**Category:** Editor

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Embedding a URL would duplicate information maintained by the library.

**Decision:** Use only `mediaId` as the reference to a media item in Plate JSON. Resolve its URL from the media resource.

**Rationale:** Stable IDs support reliable reference checks and avoid stale duplicated URLs.

**Consequences:** An editor or public renderer needs media lookup. Nesting and block-specific shapes still depend on the Plate configuration.

**Source:** Q-030, REC-045, REC-049, [API] `PlateContent`, `getMedia`, `getPublicMedia`

**Related decisions:** [DEC-058](#dec-058), [DEC-062](#dec-062), [DEC-078](#dec-078), [DEC-090](#dec-090)

<a id="dec-061"></a>

### DEC-061 — Block deletion of media used by any content

**Category:** Media

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Hidden content can be restored or published later.

**Decision:** Reject media deletion with `400` if any article, preview or banner references it directly or in editor content. Include drafts and inactive records.

**Rationale:** Preserve content that relies on the file across its entire lifecycle.

**Consequences:** Direct image foreign keys restrict deletion. The API still needs to check embedded references and map failures consistently.

**Source:** REC-049, v0.6.5 `info.x-open-questions` at `9378157`, [API] `deleteMedia`, [Migration] media foreign keys

**Related decisions:** [DEC-010](#dec-010), [DEC-062](#dec-062), [DEC-063](#dec-063)

<a id="dec-062"></a>

### DEC-062 — Search stored Plate documents before deleting media

**Category:** Media

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** IDs embedded in JSON are outside normal foreign key enforcement.

**Decision:** Search article `content`, `preview_content` and banner `content` for relevant `mediaId` references before deletion. Coordinate checks with content writes to prevent races.

**Rationale:** For this CMS, scanning existing JSON avoids maintaining separate reference tables.

**Consequences:** Verify all configured node layouts and concurrent writes. Scanning costs can grow with content volume. The exact query and locking approach require implementation review.

**Source:** Q-031, REC-049, [Overview] § Decisions still for mentoring, [Migration] JSONB columns

**Related decisions:** [DEC-017](#dec-017), [DEC-060](#dec-060), [DEC-061](#dec-061), [DEC-090](#dec-090)

<a id="dec-063"></a>

### DEC-063 — Delete only the media library record

**Category:** Media

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The CMS registers externally owned files.

**Decision:** For unreferenced media, DELETE removes the PostgreSQL record only and returns `200` with `{"success":true}`. Leave the external file untouched.

**Rationale:** Manual URL registration does not give the CMS ownership of provider storage.

**Consequences:** Removing a reference from the library does not revoke external access. Any provider-side cleanup is separate.

**Source:** Q-026, v0.6.5 `info.x-open-questions` at `9378157`, [API] `deleteMedia`

**Related decisions:** [DEC-053](#dec-053), [DEC-061](#dec-061), [DEC-062](#dec-062)

## CMS administration

<a id="dec-064"></a>

### DEC-064 — Place Unknown last in CMS author and category lists

**Category:** CMS

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Editors need a predictable location for the fallback option.

**Decision:** Order regular authors and categories alphabetically by name, then place the protected Unknown record last in lists and selectors.

**Rationale:** Regular choices stay prominent while the fallback remains easy to find.

**Consequences:** The CMS category and author lists order regular records by name and put Unknown last. UI selectors are pending.

**Source:** Q-007, REC-072, [Handler] GET, [API] `listAuthors`, `listCategories`

**Related decisions:** [DEC-012](#dec-012), [DEC-035](#dec-035), [DEC-037](#dec-037)

<a id="dec-065"></a>

### DEC-065 — Order CMS articles by creation time

**Category:** CMS

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Editors browse articles across publication states.

**Decision:** Sort by `createdAt` with `newest` by default and `oldest` on request. Support the documented status, activity, category and date filters with pagination.

**Rationale:** Editing or reassignment should not move an article in creation order.

**Consequences:** Public ordering uses a different timestamp. Use [API] for query names and enum values.

**Source:** Q-012, REC-027, [API] `listCmsArticles`

**Related decisions:** [DEC-028](#dec-028), [DEC-031](#dec-031), [DEC-039](#dec-039), [DEC-070](#dec-070)

<a id="dec-066"></a>

### DEC-066 — Show active and inactive banner lists newest first

**Category:** CMS

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Editors need to find drafts, the current publication and inactive banners.

**Decision:** Support active and inactive views with documented state and date filters. Order CMS banners by descending `createdAt` and paginate them.

**Rationale:** This matches CMS article ordering and the existing creation-time index.

**Consequences:** The visible banner has no special first position in these lists.

**Source:** Q-018, REC-052, REC-056, [API] `listBanners`, [Indexes] `hero_banners_created_at_idx`

**Related decisions:** [DEC-028](#dec-028), [DEC-031](#dec-031), [DEC-049](#dec-049)

<a id="dec-067"></a>

### DEC-067 — Order the Media Library by descending ID

**Category:** CMS

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The media table has no creation timestamp.

**Decision:** List media by `id DESC`, with pagination and optional `mediaType` filtering.

**Rationale:** This gives a simple ordering without a new timestamp or schema change.

**Consequences:** The highest ID is not a guarantee of the latest registration time.

**Source:** Q-019, REC-051, [API] `listMedia`, [Migration] `media`

**Related decisions:** [DEC-011](#dec-011), [DEC-028](#dec-028), [DEC-053](#dec-053)

<a id="dec-068"></a>

### DEC-068 — Open a prefilled article editor from CMS cards

**Category:** CMS

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Administrators need to locate and manage article content.

**Decision:** Show image, title, author, preview text and edit and delete controls on CMS article cards. Open the prefilled editor at `/cms/create-article` for editing. Require restoration before editing inactive records.

**Rationale:** The historical design specifies this workflow without recording its rationale.

**Consequences:** CMS needs author display data and an article detail lookup. The editor route is a frontend route.

**Source:** REC-026, [API] `listCmsArticles`, `getCmsArticle`, [App]

**Related decisions:** [DEC-045](#dec-045), [DEC-065](#dec-065), [DEC-069](#dec-069)

<a id="dec-069"></a>

### DEC-069 — Edit article and preview together with a library picker

**Category:** CMS

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Preview content and images may differ from the full article.

**Decision:** Provide article and preview sections on one editor page. Select previously registered media through a Media Library modal. Apply save and publish actions to both sections together.

**Rationale:** Editors can create a distinct homepage card while keeping publication synchronized.

**Consequences:** Both sections must be valid at submission. The UI, editor and media picker remain to be built.

**Source:** REC-023, REC-024, REC-045, [Overview] § Scope — CMS administration, [App]

**Related decisions:** [DEC-040](#dec-040), [DEC-041](#dec-041), [DEC-045](#dec-045), [DEC-058](#dec-058), [DEC-068](#dec-068)

## Public website

<a id="dec-070"></a>

### DEC-070 — Show published preview cards newest first on the homepage

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Visitors browse the work without opening every article.

**Decision:** Provide fixed React navigation, a hero when available and paginated preview cards. Initially show all visible articles across categories. Filter by `categoryId` before pagination. Order by descending `publishedAt`.

**Rationale:** Publication order reflects when content became public.

**Consequences:** Use `PublicArticleCard` and the distinct preview. Edits to a live article preserve its position by publication time.

**Source:** REC-058, REC-059, REC-063, [Overview] § Public website, [API] `listPublicArticles`

**Related decisions:** [DEC-028](#dec-028), [DEC-040](#dec-040), [DEC-044](#dec-044), [DEC-071](#dec-071), [DEC-077](#dec-077)

**Supersedes:** [DEC-096](#dec-096)

<a id="dec-071"></a>

### DEC-071 — Show only categories with visible articles in public navigation

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** An empty filter can lead visitors to a page with no content.

**Decision:** Return categories with at least one active published article from GET `/api/public/categories`. Include Unknown when it meets the same condition.

**Rationale:** Every displayed category should lead to visible content.

**Consequences:** The CMS list includes all categories. OpenAPI v0.6.6 documents the public visibility filter. The public handler remains pending.

**Source:** Q-038, REC-058, [API] `listPublicCategories`, `listPublicArticles`

**Related decisions:** [DEC-035](#dec-035), [DEC-070](#dec-070), [DEC-076](#dec-076)

<a id="dec-072"></a>

### DEC-072 — Use stable ID and slug URLs for article pages

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Slugs can change after visitors save links.

**Decision:** Use the React route `/articles/{id}-{slug}`, for example `/articles/12-early-paintings`. Extract the numeric ID and fetch GET `/api/public/articles/{id}`. Exclude category slugs.

**Rationale:** The ID keeps bookmarks usable after a slug edit.

**Consequences:** The plural frontend route follows the current contract and overview. No server redirect or slug history is required.

**Source:** REC-061, REC-062, [Overview] § Public website, [API] `getPublicArticle`

**Related decisions:** [DEC-015](#dec-015), [DEC-052](#dec-052), [DEC-073](#dec-073)

**Supersedes:** [DEC-091](#dec-091)

<a id="dec-073"></a>

### DEC-073 — Replace an outdated slug in browser history

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** An old bookmark can contain a valid ID and a stale slug.

**Decision:** After loading the article, React replaces the URL with its current ID and slug without reloading the page or asking for a server redirect.

**Rationale:** Copied links then use the current readable URL.

**Consequences:** The frontend must compare the route to the returned slug after a successful lookup.

**Source:** Q-034, REC-062, v0.6.5 `info.x-open-questions` at `9378157`, [API] `getPublicArticle`

**Related decisions:** [DEC-072](#dec-072), [DEC-076](#dec-076)

<a id="dec-074"></a>

### DEC-074 — Return author identity and display name on public articles

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Visitors need attribution on cards and article details.

**Decision:** Return `authorId` and resolved `authorName` on both, including Unknown when applicable.

**Rationale:** Avoid a separate author request for each public article.

**Consequences:** Public article reads must resolve the author record. CMS inputs continue to use an ID.

**Source:** REC-043, [API] `PublicArticleCard`, `PublicArticleDetail`

**Related decisions:** [DEC-036](#dec-036), [DEC-075](#dec-075)

<a id="dec-075"></a>

### DEC-075 — Keep the About the Author page static

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The site’s biographical page is separate from editorial authorship.

**Decision:** Provide static React content for About the Author. The current public API has no authors endpoint.

**Rationale:** The page does not require author management data.

**Consequences:** Keep author management within the CMS. A future public authors API would require a new decision.

**Source:** REC-044, REC-060, [Overview] § Public website, [API] `info` v0.5.0 notes

**Related decisions:** [DEC-018](#dec-018), [DEC-074](#dec-074)

<a id="dec-076"></a>

### DEC-076 — Expose only active published articles to public readers

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Knowing an article ID must not reveal a draft or inactive record.

**Decision:** Restrict public cards, previews and detail to active published articles. For a draft, inactive or missing article return `404` on detail lookup.

**Rationale:** Readers should see only intentionally published content.

**Consequences:** Apply visibility in the backend, including direct ID requests. Media metadata has a separate access rule.

**Source:** REC-025, REC-059, REC-064, [API] `listPublicArticles`, `getPublicArticle`

**Related decisions:** [DEC-043](#dec-043), [DEC-070](#dec-070), [DEC-071](#dec-071), [DEC-078](#dec-078)

<a id="dec-077"></a>

### DEC-077 — Return the current public banner directly or JSON null

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** There may be no visible banner.

**Decision:** GET `/api/public/hero-banner` returns `200` with the active published `HeroBanner` directly, or JSON `null` when none is visible.

**Rationale:** A homepage without a hero is a successful response within the approved status set.

**Consequences:** Render no hero for `null`. Do not wrap the response in a `banner` property.

**Source:** REC-052, REC-053, [Overview] § Confirmed database decisions, [API] `getPublicBanner`, commit `d7eb108`

**Related decisions:** [DEC-049](#dec-049), [DEC-050](#dec-050), [DEC-070](#dec-070)

**Supersedes:** [DEC-097](#dec-097)

<a id="dec-078"></a>

### DEC-078 — Make all registered media metadata public

**Category:** Public website

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Public media lookup is independent of article visibility.

**Decision:** GET `/api/public/media/{id}` returns the `Media` JSON fields `id`, `fileName`, `mediaType` and `url` for every registered record, including unused and draft-only media. Return `404` for a missing ID.

**Rationale:** This avoids publication-dependent media lookups.

**Consequences:** Any registered URL can be exposed through the planned public lookup. Keep confidential links out of the Media Library. External hosting controls file access. The public lookup returns metadata and leaves file delivery to the external provider.

**Source:** Q-027, REC-048, [API] `getPublicMedia`, `Media`

**Related decisions:** [DEC-053](#dec-053), [DEC-055](#dec-055), [DEC-060](#dec-060), [DEC-076](#dec-076)

## Authentication and authorization

<a id="dec-079"></a>

### DEC-079 — Restrict unprotected CMS routes to trusted development access

**Category:** Security

**Status:** Accepted

**Implementation status:** Unknown

**Context:** The category function has no authentication or authorization.

**Decision:** Restrict CMS management routes to trusted development or network access until protected. Never expose unauthenticated writes publicly.

**Rationale:** An API path provides no proof of identity or permission.

**Consequences:** The repository cannot demonstrate deployed access restrictions. Verify them independently before any exposure of the CMS.

**Source:** REC-005, REC-075, [Guidance] § 4, [API] `security` and `info`, [Handler]

**Related decisions:** [DEC-018](#dec-018), [DEC-080](#dec-080), [DEC-082](#dec-082)

<a id="dec-080"></a>

### DEC-080 — Implement access controls before public CMS deployment

**Category:** Security

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Endpoint development started without login.

**Decision:** Complete backend endpoints in the restricted environment first. Implement authentication and authorization before making the CMS publicly reachable.

**Rationale:** This preserves the planned learning sequence while making access control a deployment prerequisite.

**Consequences:** Endpoint readiness for trusted development does not imply production readiness.

**Source:** Q-039, REC-005, REC-075, [Overview] § Decisions still for mentoring

**Related decisions:** [DEC-079](#dec-079), [DEC-081](#dec-081), [DEC-082](#dec-082)

**Supersedes:** [DEC-102](#dec-102)

<a id="dec-081"></a>

### DEC-081 — Target Netlify Identity for authentication

**Category:** Security

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** The historical provider proposal required owner confirmation.

**Decision:** Use Netlify Identity as the intended provider, subject to technical verification before implementation.

**Rationale:** The owner selected the previously proposed provider. Further provider-selection rationale is unavailable.

**Consequences:** Verify provider availability, suitability and integration requirements before implementation. This decision does not establish a working identity service.

**Source:** Q-040, REC-075, [Package], [API] `security`

**Related decisions:** [DEC-080](#dec-080), [DEC-083](#dec-083)

<a id="dec-082"></a>

### DEC-082 — Use one Administrator role for the MVP

**Category:** Security

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** CMS permissions must be clear when authentication is introduced.

**Decision:** Grant full CMS management rights to authorized Administrators. No separate Editor role is in the MVP.

**Rationale:** One role keeps the initial permission model simple.

**Consequences:** Backend authorization must distinguish a permitted administrator from an authenticated but unauthorized visitor.

**Source:** Q-041, [Guidance] § 4, [API] `security`

**Related decisions:** [DEC-079](#dec-079), [DEC-080](#dec-080), [DEC-083](#dec-083)

<a id="dec-083"></a>

### DEC-083 — Require invitations for administrator access

**Category:** Security

**Status:** Accepted

**Implementation status:** Not implemented

**Context:** Every permitted user can manage all content.

**Decision:** Disable public registration. An existing administrator explicitly invites new administrators.

**Rationale:** Limit who can receive full management access.

**Consequences:** Verify invitation enforcement and initial administrator provisioning when designing access controls.

**Source:** Q-042. The absence of enforcement is visible in [API] `security` and [Handler].

**Related decisions:** [DEC-081](#dec-081), [DEC-082](#dec-082)

<a id="dec-084"></a>

### DEC-084 — Keep credentials and sensitive diagnostics server-side

**Category:** Security

**Status:** Accepted

**Implementation status:** Partially implemented

**Context:** Database operations can expose connection details or sensitive information through diagnostics.

**Decision:** Read database credentials only in the backend. Exclude secrets from the frontend, commits, logs and responses. Sanitize diagnostics and return safe errors.

**Rationale:** Internal database details must not reach clients or leak through logs.

**Consequences:** Both functions use the server SDK and generic unexpected-error messages. The author handler logs sanitized diagnostics. The category function still logs raw errors. The project ignore file does not explicitly cover `.env`.

**Source:** [Guidance] § 4, [Hosting], [Handler] catch blocks, [Ignore]

**Related decisions:** [DEC-006](#dec-006), [DEC-020](#dec-020), [DEC-079](#dec-079)

## Testing and development

<a id="dec-085"></a>

### DEC-085 — Add automated endpoint tests incrementally and retain Postman

**Category:** Development

**Status:** Accepted

**Implementation status:** Implemented

**Context:** Historical local Postman results do not validate the current code.

**Decision:** Add automated backend tests alongside each new endpoint. Retain manual Postman scenarios for the request, response and database effects, including failures and rollback where applicable.

**Rationale:** Incremental tests catch regressions while manual requests support learning.

**Consequences:** `npm test` uses Node's test runner to exercise both handlers with a mocked database SDK. The [category](category-postman.md) and [author](author-postman.md) Postman checklists cover local routing and database effects. Extend both kinds of coverage as endpoints are added.

**Source:** Q-046, REC-073, [Guidance] § 5, [Package] scripts

**Related decisions:** [DEC-002](#dec-002), [DEC-017](#dec-017), [DEC-086](#dec-086)

<a id="dec-086"></a>

### DEC-086 — Extend TypeScript and ESLint checks to functions

**Category:** Development

**Status:** Accepted

**Implementation status:** Implemented

**Context:** The original checks omitted the backend’s `.mts` files.

**Decision:** Include Netlify Functions in both TypeScript validation and ESLint coverage.

**Rationale:** Detect backend mistakes before deployment.

**Consequences:** `npm run build` type-checks Netlify Functions through [Node TS]. `npm run lint` applies the Node configuration in [ESLint] to function files. Both commands passed with `categories.mts` included. New scripts, hooks and CI remain proposals.

**Source:** Q-047, [TypeScript], [App TS], [Node TS], [ESLint], [Package], [Guidance] § 5

**Related decisions:** [DEC-085](#dec-085), [DEC-087](#dec-087)

<a id="dec-087"></a>

### DEC-087 — Review focused changes and preserve developer ownership

**Category:** Development

**Status:** Accepted

**Implementation status:** Not applicable

**Context:** The project uses an approval-based mentoring workflow.

**Decision:** Follow [Guidance] for analysis, explicit plan approval, implementation, checks, review, manual scenarios and decision updates. The developer owns staging, commits and pushes.

**Rationale:** Focused review makes each change understandable and testable.

**Consequences:** A decision to adopt a design does not authorize implementation. A material plan change requires fresh approval. Keep fixes deterministic and never invoke AI from Git hooks.

**Source:** [Guidance] §§ 2–6, owner approval of this decision log

**Related decisions:** [DEC-002](#dec-002), [DEC-003](#dec-003), [DEC-085](#dec-085), [DEC-086](#dec-086)

## Proposals awaiting approval

<a id="dec-088"></a>

### DEC-088 — Consider React Hook Form for CMS forms

**Category:** Frontend

**Status:** Proposed

**Implementation status:** Not implemented

**Context:** The administration screens will include editing forms.

**Decision:** Proposal only. Evaluate React Hook Form when planning the CMS form implementation.

**Rationale:** The overview lists it as planned. The original selection rationale is unavailable.

**Consequences:** It is absent from the current dependencies. Installation requires separate approval.

**Source:** [Overview] § Architecture, [Package]

**Related decisions:** [DEC-004](#dec-004), [DEC-069](#dec-069), [DEC-089](#dec-089)

<a id="dec-089"></a>

### DEC-089 — Consider Zod for frontend validation

**Category:** Frontend

**Status:** Proposed

**Implementation status:** Not implemented

**Context:** Frontend form validation is planned.

**Decision:** Proposal only. Evaluate Zod when the form validation approach is selected.

**Rationale:** The overview lists it as planned. The original selection rationale is unavailable.

**Consequences:** No library choice is approved here. Server-side validation remains required.

**Source:** [Overview] § Architecture, [Package], [Guidance] § 4

**Related decisions:** [DEC-004](#dec-004), [DEC-023](#dec-023), [DEC-088](#dec-088)

## Deferred decisions

<a id="dec-090"></a>

### DEC-090 — Finalize Plate node schemas after testing the configured editor

**Category:** Editor

**Status:** Deferred

**Implementation status:** Not implemented

**Context:** The actual JSON emitted by the selected Plate configuration is unavailable.

**Decision:** Defer exact block shapes, nesting and validation paths until the editor is configured and tested. Use representative documents to finalize the contract.

**Rationale:** Avoid designing validation against speculative example nodes.

**Consequences:** Article and banner writes containing editor data and safe media deletion depend on this work. Independent reads, author management and media registration can proceed.

**Source:** Q-032, REC-046, REC-049, [API] `PlateContent`, `info.x-open-questions`, [Package]

**Related decisions:** [DEC-041](#dec-041), [DEC-058](#dec-058), [DEC-059](#dec-059), [DEC-060](#dec-060), [DEC-062](#dec-062)

## Superseded decisions

<a id="dec-091"></a>

### DEC-091 — Identify public articles by slug alone

**Category:** Public website

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** Early public links used only a slug.

**Decision:** The earlier route was `/article/my-article` without a numeric ID.

**Rationale:** The original rationale is unavailable.

**Consequences:** Replaced by ID-based lookup so an edited slug can still resolve an old bookmark.

**Source:** REC-061, REC-062, [API] `getPublicArticle`

**Superseded by:** [DEC-072](#dec-072)

<a id="dec-092"></a>

### DEC-092 — Wrap article and banner writes in resource envelopes

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The v0.5.1 contract defined wrapper schemas.

**Decision:** POST and PUT placed the resource under `article` or `banner` in requests and responses.

**Rationale:** The original rationale is unavailable.

**Consequences:** The later contract moved to direct payloads. OpenAPI v0.6.6 removed the old wrapper schemas.

**Source:** REC-028, `ArticleEnvelope` and `HeroBannerEnvelope` in the historical contracts at `a860e11` and `d7eb108`

**Superseded by:** [DEC-042](#dec-042)

<a id="dec-093"></a>

### DEC-093 — Use POST for article restoration

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The recovery record describes a pre-PATCH restoration method.

**Decision:** The original method was POST for article restoration. The precise historical payload is unavailable.

**Rationale:** The original rationale is unavailable.

**Consequences:** The recovered change replaced POST with a PATCH restoration operation.

**Source:** REC-029

**Superseded by:** [DEC-094](#dec-094)

<a id="dec-094"></a>

### DEC-094 — Restore content through a dedicated PATCH restore path

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The historical article decision and v0.5.1 used a separate action path.

**Decision:** PATCH on `/{id}/restore` restored articles and banners and returned an envelope in v0.5.1.

**Rationale:** The original rationale is unavailable.

**Consequences:** The current method uses the existing item URL and a flat resource response.

**Source:** REC-029, [API] `info` v0.6.0 notes, commits `a860e11` and `d7eb108`

**Supersedes:** [DEC-093](#dec-093)

**Superseded by:** [DEC-046](#dec-046)

<a id="dec-095"></a>

### DEC-095 — Retain publication status during deactivation

**Category:** Business logic

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The early schema required a non-null status even when inactive.

**Decision:** Deactivation changed `isActive` while retaining the prior status.

**Rationale:** The original rationale is unavailable.

**Consequences:** The current inactive state clears both status and publication time.

**Source:** [Overview] § Publishing lifecycle, commits `a860e11` and `d7eb108`

**Superseded by:** [DEC-043](#dec-043)

<a id="dec-096"></a>

### DEC-096 — Use creation time as the public publication-order proxy

**Category:** Business logic

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The first documented SQL design had no `published_at` column.

**Decision:** The early public listing index used `created_at DESC, id DESC` for active published articles.

**Rationale:** The original rationale is unavailable.

**Consequences:** A draft may be created long before publication. The revised schema stores the publication timestamp independently.

**Source:** [Indexes] `articles_published_at_idx`, commits `a860e11` and `d7eb108`

**Superseded by:** [DEC-070](#dec-070)

<a id="dec-097"></a>

### DEC-097 — Wrap the public hero response under the banner key

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The v0.5.1 contract used a response object with a `banner` field.

**Decision:** The field held the visible banner or null.

**Rationale:** The original rationale is unavailable.

**Consequences:** The public response is now a bare resource or JSON null.

**Source:** [API] `getPublicBanner`, commits `a860e11` and `d7eb108`

**Superseded by:** [DEC-077](#dec-077)

<a id="dec-098"></a>

### DEC-098 — Use the generic items key for paginated collections

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** Historical recovery records describe collection renames.

**Decision:** Earlier designs used the generic `items` key for collections.

**Rationale:** The original rationale is unavailable.

**Consequences:** Clients now consume named arrays by resource.

**Source:** REC-051, REC-056, REC-063, REC-066, [API] `info` v0.4.0 notes

**Superseded by:** [DEC-029](#dec-029)

<a id="dec-099"></a>

### DEC-099 — Nest article pagination metadata

**Category:** API

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The recovered article listing example differs from every checked-in contract revision.

**Decision:** Historical recovery describes a `pagination` object holding `total`, `page` and `pageSize`.

**Rationale:** The original rationale is unavailable.

**Consequences:** The approved flat example in Q-017 matches `PageArticles`. No committed use of that nested structure was found.

**Source:** REC-030, REC-065, Q-017, [API] `PageArticles`, commit `a860e11`

**Superseded by:** [DEC-029](#dec-029)

<a id="dec-100"></a>

### DEC-100 — Store article attribution as free text

**Category:** Database

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The API version notes describe an earlier author field.

**Decision:** Articles previously accepted a free-text `author` value.

**Rationale:** The original rationale is unavailable.

**Consequences:** The current relationship uses a numeric ID and resolves a display name for readers.

**Source:** [API] `info` v0.5.0 notes, REC-041, REC-043

**Superseded by:** [DEC-036](#dec-036)

<a id="dec-101"></a>

### DEC-101 — Store binary media in the database

**Category:** Database

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The recovered history records an initial choice later reopened for mentoring.

**Decision:** The early choice was database storage of file bytes. No binary schema is established by the recovery record.

**Rationale:** The original rationale is unavailable.

**Consequences:** Manual external URL registration replaced this approach. The migration stores metadata only.

**Source:** REC-050, Q-020, [Migration] `media`

**Superseded by:** [DEC-053](#dec-053)

<a id="dec-102"></a>

### DEC-102 — Exclude authentication and authorization from initial MVP scope

**Category:** Security

**Status:** Superseded

**Implementation status:** Not applicable

**Context:** The initial learning scope concentrated on endpoint implementation.

**Decision:** The early MVP scope omitted login and access-control implementation.

**Rationale:** The original rationale is unavailable.

**Consequences:** The current sequencing still permits private endpoint work first, but public CMS deployment requires both protections. The early scope never authorized exposed writes.

**Source:** REC-005, REC-075, Q-039, [API] `info` security limitation

**Superseded by:** [DEC-080](#dec-080)

## Known implementation discrepancies

These observations distinguish approved behavior from the reviewed repository. They do not authorize changes.

| Area | Evidence and impact | Relevant decisions |
|---|---|---|
| API responses | [Handler] emits `405` with `Allow` and a generic `500` outside the listed operation responses. The author handler implements those responses under the author-specific decisions. Category creation retains its listed `404` without a runtime trigger. Public article detail will return `400` for invalid IDs outside its listed responses. | [DEC-019](#dec-019), [DEC-103](#dec-103), [DEC-104](#dec-104), [DEC-105](#dec-105), [DEC-106](#dec-106) |
| Category environment verification | The category handler passed the in-memory database checks below. Routing through Netlify Dev and the hosted database's migration state and collation remain unverified. See the [Postman checklist](category-postman.md) for the local HTTP checks. | [DEC-008](#dec-008), [DEC-013](#dec-013), [DEC-085](#dec-085) |
| Editor validation | [API] requires nonempty Plate arrays and describes meaningful content and media references. Testing the configured editor is still needed to finalize node shapes and nesting for validation and media deletion. | [DEC-059](#dec-059), [DEC-062](#dec-062), [DEC-090](#dec-090) |
| Concurrent banner publication | [API] documents serialized publications. The existing banner index enforces uniqueness. The backend still needs to serialize competing requests, including when no banner is visible. | [DEC-049](#dec-049), [DEC-050](#dec-050), [DEC-051](#dec-051) |
| Coverage and access | Four category and four author operations exist. The remaining 16 CMS operations, five public operations, application interfaces and access controls are pending. Deployment protections are unverified. Review raw category error logging before exposing diagnostics. | [DEC-018](#dec-018), [DEC-079](#dec-079), [DEC-080](#dec-080), [DEC-084](#dec-084) |
| Development tooling | The backend has lint and type-check coverage. The regular handler suites mock the database SDK. The in-memory database checks below were run separately. Additional check scripts, staged checks, hooks and CI remain separate proposals in [Guidance]. | [DEC-085](#dec-085), [DEC-086](#dec-086), [DEC-087](#dec-087) |

### Local database verification

Verified repository revision `8aabbb8` against a fresh in-memory Netlify database using `@netlify/database-dev` 1.0.2 from Netlify CLI 27.19.0. The checks applied migration `0001_initial_schema` and invoked the category handler with the real database SDK and local test fixtures.

- Migration 0001 applied and seeded both `Unknown` records. The category list returned Paintings, Watercolors and Unknown in that order.
- Category creation rejected a case and whitespace duplicate. Rename rejected a case-only conflict with another category and preserved the original name. `José` and `Jose` both stored successfully under the local collation.
- Successful category deletion reassigned the article and advanced `updated_at` while preserving creation time, publication time and status. A test foreign key blocked a second deletion. Rollback preserved the category and its article's original assignment and timestamp.
- The database rejected a missing category reference, deletion of referenced media, invalid article and banner publication states, an empty preview array and a second visible banner. Multiple draft banners were accepted.

The emulator was stopped after the run. The checks did not cover hosted PostgreSQL, Netlify HTTP routing or concurrent banner publication.

The [author collection handler](../netlify/functions/authors.mts) also passed direct handler checks against a separate fresh in-memory database with migration 0001 applied. GET returned Ada, Zoe and Unknown in that order. POST generated positive IDs, trimmed names, rejected a normalized duplicate and preserved both `José` and `Jose`. Rejecting an extra field left the author rows unchanged. Netlify HTTP routing remains unverified.

Author item checks used another fresh in-memory database with migration 0001 and the real database SDK. Rename preserved the ID and rejected normalized duplicates. Both operations protected Unknown and returned `404` for a missing ID. Deletion reassigned draft and published articles, advanced their modification timestamps and preserved unrelated data. A test foreign key forced a deletion failure and confirmed rollback of the assignment and timestamp with a sanitized `500` response.

[Guidance]: ../AGENTS.md
[README]: ../README.md
[Overview]: project-overview.md
[API]: openapi.yaml
[Schema]: database-schema.md
[Hosting]: netlify-database.md
[Tables]: sql/01_create_tables.sql
[Indexes]: sql/02_indexes.sql
[Seeds]: sql/03_seed_unknown.sql
[Migration]: ../netlify/database/migrations/0001_initial_schema/migration.sql
[Handler]: ../netlify/functions/categories.mts
[Package]: ../package.json
[Entry]: ../src/main.tsx
[App]: ../src/App.tsx
[TypeScript]: ../tsconfig.json
[App TS]: ../tsconfig.app.json
[Node TS]: ../tsconfig.node.json
[ESLint]: ../eslint.config.js
[Ignore]: ../.gitignore
