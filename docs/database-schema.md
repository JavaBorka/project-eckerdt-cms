# Database schema — PostgreSQL

[Migration 0001](../netlify/database/migrations/0001_initial_schema/migration.sql) defines five tables in Netlify Database. [Netlify Functions](decisions.md#dec-005) access PostgreSQL through [direct, parameterized SQL](decisions.md#dec-006) using `@netlify/database`.

In the diagram, `PK` marks a primary key, `FK` a foreign key and `UK` a uniqueness rule. For author and category names, uniqueness applies to a normalized expression. Colors group entities visually.

```mermaid
flowchart TB
    A["AUTHORS<br/>id INTEGER [PK]<br/>name VARCHAR(255) [UK]"]
    C["CATEGORIES<br/>id INTEGER [PK]<br/>name VARCHAR(255) [UK]<br/>is_system BOOLEAN"]
    M["MEDIA<br/>id INTEGER [PK]<br/>file_name VARCHAR(255)<br/>media_type VARCHAR(20)<br/>url VARCHAR(2048)"]
    ART["ARTICLES<br/>id INTEGER [PK]<br/>title VARCHAR(255)<br/>slug VARCHAR(255) [UK]<br/>author_id INTEGER [FK]<br/>category_id INTEGER [FK]<br/>main_image_id INTEGER [FK]<br/>content JSONB<br/>preview_image_id INTEGER [FK]<br/>preview_content JSONB<br/>status VARCHAR(20) NULL<br/>is_active BOOLEAN<br/>published_at TIMESTAMPTZ NULL<br/>created_at TIMESTAMPTZ<br/>updated_at TIMESTAMPTZ"]
    H["HERO_BANNERS<br/>id INTEGER [PK]<br/>image_id INTEGER [FK]<br/>content JSONB<br/>status VARCHAR(20) NULL<br/>is_active BOOLEAN<br/>published_at TIMESTAMPTZ NULL<br/>created_at TIMESTAMPTZ<br/>updated_at TIMESTAMPTZ"]
    A -->|"1 : 0..N — author_id"| ART
    C -->|"1 : 0..N — category_id"| ART
    M -->|"1 : 0..N — main_image_id"| ART
    M -->|"1 : 0..N — preview_image_id"| ART
    M -->|"1 : 0..N — image_id"| H
    style A fill:#dceafa,color:#19334d,stroke:#7b9ab8
    style C fill:#dceafa,color:#19334d,stroke:#7b9ab8
    style ART fill:#dcefe5,color:#183c2c,stroke:#75a68b
    style M fill:#f4e8d4,color:#563c1d,stroke:#c4a474
    style H fill:#f1e2ee,color:#542f4d,stroke:#b08aab
```

## Meaning of relationships

| Relationship | Cardinality | Business meaning |
| --- | --- | --- |
| Authors → Articles | 1 : 0..N | One author may have zero or many articles. Each article must have exactly one author. |
| Categories → Articles | 1 : 0..N | One category may contain zero or many articles. Each article must have exactly one category. |
| Media → Articles (main_image_id) | 1 : 0..N | Media may be the main image for many articles. Each article must have one main image. |
| Media → Articles (preview_image_id) | 1 : 0..N | Media may be used in many previews. Each article must have one preview image. |
| Media → HeroBanners (image_id) | 1 : 0..N | Media may appear in many banners. Each banner must have one image. |

The article and its preview share a row. Their separate image references allow the editor to reuse one image or choose different images. All five foreign keys use `ON DELETE RESTRICT`, so a parent record cannot be removed while a child row still references it.

## Constraints and backend rules

The migration defines the database guarantees below. The backend column describes accepted requirements. See [known discrepancies](decisions.md#known-implementation-discrepancies) for current implementation gaps.

| Data | PostgreSQL enforces | Backend responsibility |
|---|---|---|
| IDs | Each primary key is an `INTEGER` identity column. The migration explicitly seeds `-1` for the two fallback records. | Let PostgreSQL generate new IDs. [Validate IDs](decisions.md#dec-024) in the range 1–2,147,483,647, allowing `-1` only for the `Unknown` author and category. |
| Names | `VARCHAR(255)`, a nonempty check after `btrim` and a unique index on `lower(btrim(name))` per table. | [Check for 1–255 characters before trimming](decisions.md#dec-014), then trim, reject blank values and store the result. Compare without regard to case while preserving accents. |
| Slugs | Case-sensitive `UNIQUE(slug)` across all articles, including drafts and inactive records. | Enforce the [slug character rules](decisions.md#dec-052) before writing. |
| Media | A nonblank `file_name`, a nonblank `url` up to 2,048 characters and `media_type` of `image`, `video` or `audio`. | Validate [HTTPS URL syntax](decisions.md#dec-054) locally. For each image reference, [check the registered type](decisions.md#dec-057). File bytes stay with the external provider. |
| Editor content | Article and banner `content` and article `preview_content` must be nonempty `JSONB` arrays. | Require [meaningful text or a supported media block](decisions.md#dec-059), including in drafts. An empty paragraph alone passes the SQL check but fails this rule. |

PostgreSQL `btrim(name)` removes ordinary spaces by default. JavaScript `trim()` also removes tabs and other whitespace. [Test these differences](decisions.md#dec-013) when validating names.

### Deletion and reassignment

- **Authors and categories** — The backend must protect both `Unknown` records from rename and deletion. Only categories have `is_system`. No trigger protects either fallback. When deleting a regular record, [reassign all affected articles](decisions.md#dec-038) to its fallback, [update their `updated_at`](decisions.md#dec-039) and delete the parent in one transaction. The [category function](../netlify/functions/categories.mts) sets `category_id` and `updated_at` in the same SQL statement.
- **Media** — Foreign keys cover the three direct image references. The backend must also [search Plate JSON](decisions.md#dec-062) in articles, previews and banners for `mediaId` references, including drafts and inactive records. Coordinate the check with concurrent content writes. Exact node paths depend on [DEC-090](decisions.md#dec-090). Only unreferenced metadata can be deleted.

## Publication lifecycle (articles and hero banners)

| is_active | status | published_at | Meaning |
|---|---|---|---|
| TRUE | draft | NULL | Active draft, hidden publicly |
| TRUE | published | timestamp | Active published, public |
| FALSE | NULL | NULL | Inactive, hidden publicly |

The state checks enforce these combinations. The backend sets [`published_at`](decisions.md#dec-044) on first publication, preserves it on edits and clears it on deactivation. Restoration creates an active draft from the same row. The database initializes `created_at` and `updated_at` on insert. The backend [maintains `updated_at`](decisions.md#dec-016) on subsequent changes.

The partial unique index `hero_banners_one_visible_uq` limits visibility to one banner. [Publishing a replacement](decisions.md#dec-050) must deactivate the prior banner and publish its replacement in one transaction. The backend must also [serialize concurrent publications](decisions.md#dec-051), including when no banner is currently visible.

See the [migration guide](netlify-database.md#documentation-versus-migrations) for the distinction between reference SQL and deployable changes.
