# Backend Data Model & API Plan

# Ask
Requesting engineering review for simplicity + efficiency. We want a pragmatic starting model (no overkill) that keeps code DRY/KISS while staying within the approved SDKs. Please flag any concerns or missing pieces before we implement the migrations below.

This document captures the first-cut data model and API responsibilities for Speqq so that every surface (workspace shell, “files” view, project detail, etc.) shares the same primitives. The goal is to stay inside the approved stack (Next.js App Router + Prisma) and ship something simple that can evolve into a multi-user SaaS without rewrites.

## Guiding Principles
- **Keep it flat first**: start with the minimum tables and relationships we truly need; avoid premature normalization / custom logic.
- **Next.js native**: use App Router server actions / route handlers for CRUD, defer heavy lifting to Prisma (no bespoke data layer).
- **Composable scopes**: every entity must hang off a workspace so permissions stay simple; `project_id` is optional, and “teamspace” is just a tag string for now.
- **Same DTOs everywhere**: the create/edit modals and sheets should post the exact payloads the API expects; no parallel “front-end only” structures.
- **UUID IDs**: every primary key uses Prisma `@id @default(uuid())` (no incremental sequences) so environments stay in sync.

## Entities

### User (`users`)
| Field | Notes |
| --- | --- |
| `user_id` (UUID) | Stable identifier |
| `user_email`, `user_first_name`, `user_last_name`, `user_username`, `user_avatar_url` | Basics for the shell. `user_username` = first initial + last name (Justin Broxton → `jbroxton`), always lowercase + unique. |
| `current_workspace_id` | Optional pointer for quick switching |

### Workspace (`workspaces`)
| Field | Notes |
| --- | --- |
| `workspace_id` (UUID) | |
| `workspace_name` | |
| `workspace_slug` | For URLs (`/w/[slug]`). Lowercase + hyphenate workspace name; rely on Prisma unique constraint to catch collisions and retry with `-1`, `-2` suffixes. |
| `owner_user_id` | |

#### WorkspaceMembership
Captures role/permissions later (`viewer`, `editor`, etc.).

### Project (`projects`)
| Field | Notes |
| --- | --- |
| `project_id` (UUID) | |
| `workspace_id` | |
| `teamspace_tag` | nullable string label (e.g. “Creator Tools”). No dedicated table in MVP. |
| `project_name`, `project_description` | |
| `project_status`, `project_priority`, `lead_user_id`, `project_due_date` | Mirrors properties sheet |

### Requirement (`requirements`)
| Field | Notes |
| --- | --- |
| `requirement_id` (UUID) | Primary key |
| `workspace_id` | FK |
| `project_id` | Nullable FK |
| `teamspace_tag` | Optional string label |
| `requirement_title`, `requirement_summary` | Existing columns |
| `requirement_body` | TEXT storing Tiptap JSON |
| `requirement_status`, `requirement_priority`, `owner_user_id`, `requirement_due_date` | New metadata columns |
| Timestamps | `requirement_created_at`, `requirement_updated_at` |

### Roadmap (`roadmaps`) – future but planned
| Field | Notes |
| --- | --- |
| `roadmap_id` (UUID) | |
| `workspace_id`, `project_id`, `teamspace_tag` | Same pattern as requirements |
| `roadmap_title`, `roadmap_body` | |
| `roadmap_status`, `roadmap_priority`, `owner_user_id`, `roadmap_due_date` | |
| Timestamps | |

### Launch (`launches`)
| Field | Notes |
| --- | --- |
| `launch_id` (UUID) | |
| `workspace_id`, `project_id`, `requirement_id` | FKs; requirement FK nullable so we can log project-level launches |
| `launch_status`, `launch_date`, `launch_notes` | |
| Timestamps | |

### WorkspaceMembership (`workspace_memberships`)
| Field | Notes |
| --- | --- |
| `membership_id` (UUID) | Primary key |
| `workspace_id` | FK to workspace |
| `user_id` | FK to user |
| `role` | Enum (`WORKSPACE_OWNER`, `WORKSPACE_EDITOR`, `WORKSPACE_VIEWER`) |
| `created_at` | Timestamp |

Constraints:
- `@@unique([workspace_id, user_id])`
- `@@index([user_id])`
- `onDelete: Cascade` for workspace and user relations.

## Enums
```prisma
enum RequirementStatus {
  DRAFT
  IN_REVIEW
  APPROVED
  ARCHIVED
}

enum RequirementPriority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum RoadmapStatus {
  DRAFT
  PLANNED
  IN_PROGRESS
  SHIPPED
  ARCHIVED
}

enum RoadmapPriority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum LaunchStatus {
  PLANNED
  IN_PROGRESS
  LAUNCHED
  POST_LAUNCH
}

enum WorkspaceRole {
  WORKSPACE_OWNER
  WORKSPACE_EDITOR
  WORKSPACE_VIEWER
}
```

## Reference Prisma Schema
Use the following pattern (snake_case column mapping, UUID PKs, timestamps/indexes) for each model. Example `Project` definition:
```prisma
model Project {
  projectId          String     @id @default(uuid()) @map("project_id")
  workspaceId        String     @map("workspace_id")
  teamspaceTag       String?    @map("teamspace_tag")
  projectName        String     @map("project_name")
  projectDescription String?    @map("project_description")
  projectStatus      RequirementStatus? @map("project_status")
  projectPriority    RequirementPriority? @map("project_priority")
  leadUserId         String?    @map("lead_user_id")
  projectDueDate     DateTime?  @map("project_due_date")
  createdAt          DateTime   @default(now()) @map("created_at")
  updatedAt          DateTime   @updatedAt @map("updated_at")

  workspace    Workspace      @relation(fields: [workspaceId], references: [workspaceId], onDelete: Cascade)
  requirements Requirement[]
  roadmaps     Roadmap[]
  launches     Launch[]

  @@index([workspaceId])
  @@map("projects")
}
```

### Data model deltas vs. current Prisma schema

| What exists today | What needs to change |
| --- | --- |
| `Requirement`, `User`, `Workspace`, `RequirementTable`, `RequirementTableRow` | Keep, but rename columns to match the prefixed naming convention (`requirementId -> requirement_id`, already mostly done). |
| Missing: `workspace_memberships`, `projects`, `roadmaps`, `launches` | Add these tables + enums via Prisma migrations. |
| Requirement body stored as `String` | Keep storing Tiptap JSON as `TEXT` column (`requirement_body`). We’ll always read/write the JSON string directly to avoid schema churn. |
| Requirement tables: node-level persistence already in place (`RequirementTable`, `RequirementTableRow`) | Reuse as-is. The Tiptap node stores only the `table_id` so the editor fetches rows via `/api/requirements/[id]/tables/[table_id]/rows`. |

### Tiptap storage notes
- **Requirement editor body**:
  - Column type: `String?` -> `TEXT`.
  - Serialize via `JSON.stringify(editor.getJSON())`.
  - Deserialize with `JSON.parse`. If parsing fails, fall back to empty doc.
  - TEXT in Postgres is unlimited; monitor payload size but no hard limit needed for MVP.
- **Inline requirements table**: continues to use `RequirementTable`/`RequirementTableRow`. When a user inserts a table, we create a `RequirementTable` row, store its `table_id` in the Tiptap node attributes, and fetch/persist rows via dedicated endpoints. This keeps table CRUD separate from the doc body while still allowing undo/redo inside the editor.
- **Files table**: each file will point to a requirement record (for requirement-type files) so we don’t duplicate body storage. Roadmaps can follow the same pattern once implemented.

### Settings
No extra table yet—use the workspace row (name, slug, billing). Additional detail can live under `WorkspaceSettings` later.

## API Surface (App Router route handlers)

| Endpoint | Purpose |
| --- | --- |
| `POST /api/projects` | Create project (name, teamspace tag, metadata) |
| `GET /api/projects` | List projects for active workspace |
| `GET /api/projects/[id]` | Project detail (includes counts + tabs) |
| `PATCH /api/projects/[id]` | Update metadata |
| `DELETE /api/projects/[id]` | Delete project (respect cascade policy) |
| `GET /api/projects/[id]/requirements` | List requirements scoped to project |
| `POST /api/projects/[id]/requirements` | Create requirement tied to project |
| `GET /api/requirements` | Workspace-wide requirement list (filters) |
| `POST /api/requirements` | Create workspace-level requirement (no project) |
| `GET /api/requirements/[id]` | Load requirement body + properties |
| `PATCH /api/requirements/[id]` | Update metadata/body |
| `GET /api/roadmaps` | List roadmaps for workspace/project |
| `POST /api/roadmaps` | Create roadmap |
| `GET /api/roadmaps/[id]` | Load roadmap body + metadata |
| `PATCH /api/roadmaps/[id]` | Update roadmap |
| `GET /api/launches` | List launches |
| `POST /api/launches` | Create launch |
| `GET /api/launches/[id]` | Load launch detail |
| `PATCH /api/launches/[id]` | Update launch |
| `DELETE /api/requirements/[id]` | Delete requirement (cascades to tables) |
| `DELETE /api/roadmaps/[id]` | Delete roadmap |
| `DELETE /api/launches/[id]` | Delete launch |
| `POST /api/requirements/[id]/tables` | Existing requirement table endpoints continue for inline tables |

All handlers should:
- Read workspace/user context from session (NextAuth or placeholder).
- Validate workspace membership + role before touching data (see Auth section).
- Return JSON DTOs matching the shared `FileListSection` / modal needs.

### Authentication & Authorization
- **Session**: use NextAuth with the Credentials provider. Every seeded Spotify user shares the same demo password (`"password"`, hashed via bcrypt) so manual login is trivial, while the root-level user switcher can still call `signIn("credentials", { email, password: "password" })` to hop between accounts without re-entering credentials.
- **Route pattern**: inside every handler, call `getServerSession(authOptions)`. If no session, return 401. Otherwise, query `workspace_memberships` via Prisma using the composite key `{ workspace_id, user_id }`. If no membership or insufficient role, return 403. From there, use the membership row directly—no custom helper function.
- Error semantics: 401 (no session), 403 (not in workspace / insufficient role), 404 (resource missing after auth).

### Foreign Key Cascades

| Relationship | onDelete behavior | Rationale |
| --- | --- | --- |
| Workspace → Projects/Requirements/Roadmaps/Launches | `Cascade` | Deleting the demo workspace clears all related data. |
| Project → Requirements/Roadmaps/Launches | `Cascade` | Removing a project deletes its docs (MVP simplicity). |
| User → Requirement/Roadmap/Launch owner | `SetNull` | Users may leave; keep docs but null owner. |

### Indexes & timestamps
- Every new table gets `created_at`/`updated_at` fields with `@default(now())` and `@updatedAt`.
- Add indexes for common filters:
  - `@@index([workspaceId])` on Project/Requirement/Roadmap/Launch.
  - `@@index([workspaceId, projectId])` on docs for project filtering.
  - `@@index([workspaceId, requirementStatus])` (and roadmap/launch equivalents) for status filtering.
  - `@@unique([workspaceSlug])` on workspaces.

### Migration Strategy
Avoid a single monolithic migration; split into:
1. **Hierarchy** – add `owner_user_id` to workspaces, create `workspace_memberships`, wire NextAuth guard. (No teamspace table in MVP.)
2. **Projects & requirement metadata** – add `projects` table and extend `requirements` with workspace/project/priority/version/due-date columns. Introduce `workspace_id` as nullable, backfill all existing rows to the Spotify demo workspace (or a default), then flip to `NOT NULL` in a follow-up migration so legacy data never breaks deploys.
3. **Additional documents** – add `roadmaps` and `launches` (and any future doc types) following the same column pattern.
Each migration is reversible and easier to review.

## Client Adoption Plan
1. **Context hookup**: `FilePropertiesProvider` should hydrate from `/api/requirements/[id]` (and future `/api/roadmaps/[id]`) and push mutations via the API—no more mock state.
2. **Requirements list**: `/files` page fetches data from `/api/requirements?workspace=...`, passes into `FileListSection`.
3. **Project detail**: on load, call `/api/projects/[id]` + `/api/projects/[id]/requirements`; the modal posts to the same project-scoped endpoint and appends the response.
4. **Launch/Roadmap views**: once their APIs exist, plug the same list component into those surfaces.

## Next Steps
1. **Lock seed users** – document the current Spotify demo user records (including their existing lowercase usernames) in `docs/seed-data.md`; future migrations must not modify or regenerate these records.
2. **Schema pass** – implement the phased migrations above (workspace memberships → projects/requirement metadata → roadmaps/launches). Maintain PascalCase fields + snake_case `@map` columns; ensure every table has timestamps/indexes and uses UUID defaults (no hardcoded IDs).
3. **Migration + seed** – after each migration, run `prisma migrate dev` and expand the seed script with Spotify workspace + memberships + projects + requirements/roadmaps/launches as defined in `docs/seed-data.md`.
4. **Server utilities** – add the standard Prisma client singleton (`lib/prisma.ts`) so route handlers can import `prisma` directly. No custom wrappers or DTO mappers required.
5. **API routes** – implement `/api/projects`, `/api/projects/[id]/requirements`, `/api/requirements` first; follow with `/api/roadmaps` and `/api/launches` as needed for the MVP.
6. **Client wiring** – replace local state with server data (Files page → `/api/requirements`, project detail → `/api/projects/[id]` + nested lists).
7. **Persistence for editor/table** – continue using the requirement API; the editor now writes directly to the Requirement row (metadata + `requirement_body`) and existing table routes.

### Execution kickoff (do now)
1. **Verify locked users**
   - Open `prisma/seed.ts` and confirm the three Spotify demo users match `docs/seed-data.md` (IDs, emails, lowercase usernames, display names). Do not edit or re-seed them; just ensure the doc and code are in sync.
   - Add/confirm password hashes generated from the literal string `"password"` (e.g., `bcrypt.hashSync("password", 10)`) so QA can log in manually if needed.
2. **Author hierarchy migration**
   - Update `prisma/schema.prisma` with `owner_user_id` and the `WorkspaceMembership` model exactly as specced.
   - Run `prisma migrate dev --name add-workspace-hierarchy` to generate SQL, then inspect the migration to ensure it only adds the new column/table and FK constraints.
   - Backfill membership rows with a one-off script (or Prisma `db seed`) assigning `WORKSPACE_OWNER`/`WORKSPACE_EDITOR`/`WORKSPACE_VIEWER` roles using deterministic UUIDs.
3. **NextAuth groundwork**
   - Create `app/api/auth/[...nextauth]/route.ts` with the credentials provider wired to Prisma.
   - Populate `.env` with `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and ensure these keys are documented in `README.md`.
   - Build a minimal `/login` page that posts to NextAuth so QA can exercise Milestone 1 end-to-end once the schema lands.

## TODO Checklist
- [ ] Finalize cascade decisions per table (table above reflects current recommendation).
- [ ] Confirm existing Spotify demo users stay intact, document their current lowercase usernames in `docs/seed-data.md`, and ensure migrations leave those rows unchanged.
- [ ] Define enums for `RequirementStatus/RequirementPriority`, `RoadmapStatus/RoadmapPriority`, `LaunchStatus`, and `WorkspaceRole`.
- [ ] Document WorkspaceMembership + auth pattern in code (NextAuth credentials + Prisma membership check in each route).
- [ ] Update Prisma schema + migrations according to the phased plan (hierarchy → projects/requirements → roadmaps/launches).
- [ ] Refresh seed script using Spotify demo data (`docs/seed-data.md`) for users, memberships, projects, requirements, roadmaps, launches.
- [ ] Document slug collision handling inline (lowercase, hyphenate, rely on Prisma unique constraint retries).

## Delivery Milestones (UAT-ready)

### Milestone 1 – Workspace + Membership Auth
**Goal**: ship workspace-scoped authentication so every API call can trust `workspace_memberships` for authorization. Investors should see a real login → protected data flow with zero mock state.

**Implementation plan**
1. **Schema + migrations**
   - Add `owner_user_id UUID @map("owner_user_id")` to `Workspace` plus a foreign key to `User` (`onDelete: SetNull`).
   - Create `WorkspaceMembership` model with fields: `membership_id UUID @id`, `workspace_id`, `user_id`, `role WorkspaceRole`, timestamps, and `@@unique([workspace_id, user_id])`.
   - Migration order: add columns/tables → backfill one membership row per existing Spotify user (owner gets `WORKSPACE_OWNER`, others `WORKSPACE_EDITOR` or `VIEWER`) → enforce non-null constraints/indexes.
2. **Seed updates**
   - Extend `prisma/seed.ts` to insert `workspace_memberships` for the Spotify workspace using existing user IDs and deterministic UUIDs.
   - Ensure at least one membership per role (owner/editor/viewer) so QA can cover RBAC.
3. **NextAuth credentials**
   - Configure `NextAuth` credentials provider backed by Prisma `User` table; store a bcrypt hash of the shared `"password"` string in seed data for every user.
   - Expose `NEXTAUTH_SECRET` and `NEXTAUTH_URL` via `.env`; use the default NextAuth session (JWT) so App Router `getServerSession(authOptions)` works server-side.
   - Login form should post email/password (default password is `"password"`), call `/api/auth/callback/credentials`, and redirect to the workspace shell. The existing user switcher can programmatically invoke this flow to swap identities without typing credentials.
4. **Protected sample endpoint**
   - Add `/api/workspaces/[workspaceId]/ping` (or adapt an existing requirement endpoint) that follows the documented guard pattern:
     ```ts
     const session = await getServerSession(authOptions);
     if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
     const membership = await prisma.workspaceMembership.findUnique({
       where: { workspaceId_userId: { workspaceId, userId: session.user.id } },
     });
     if (!membership || membership.role === "WORKSPACE_VIEWER") {
       return NextResponse.json({ error: "forbidden" }, { status: 403 });
     }
     return NextResponse.json({ ok: true });
     ```
   - Reuse this guard for upcoming project/requirement routes—no custom helper.
5. **UAT script**
   - QA logs in as owner/editor/viewer users from the seed data and hits the protected endpoint via Thunder Client / browser fetch.
   - Expect 200 for owner/editor, 403 for viewer, 401 for logged-out state. Capture screenshots for demo readiness.

### Milestone 2 – Projects & Requirements MVP
**Goal**: replace mock file data with real project + requirement records so investors can see CRUD flows, metadata, and persistence from the Files list through the project detail modal (single-user scope, SDK-only stack).

**Implementation plan**
1. **Schema + migrations**
   - Add `Project` model (UUID PK, `workspace_id`, optional `teamspace_tag`, name/description/status/priority/lead/due_date timestamps/indexes). Keep cascades consistent: Workspace → Projects (cascade), Project → Requirements (cascade).
   - Extend `Requirement` with `workspace_id`, `project_id`, `teamspace_tag`, `requirement_priority`, `requirement_due_date`, `owner_user_id` FK, and rely on the existing `requirement_status` enum (no version column). Start with columns nullable, backfill existing rows to Spotify workspace + a default project, then enforce `NOT NULL` where needed.
   - Add supporting enums (`RequirementPriority`) if not already implemented and ensure Prisma schema + generated client stay in sync.
   - Migration order: create `projects` table ➜ add nullable requirement columns ➜ run data backfill script (ensure existing `RequirementTable`/`RequirementTableRow.parentRowId` links remain untouched) ➜ add `NOT NULL` + indexes.
2. **Seed data**
   - Update `prisma/seed.js` to insert the three Spotify projects (Crossfade, DJ Mixes, Shared Sessions) with metadata from `docs/seed-data.md`.
   - Create at least two requirements per project populated with realistic Tiptap JSON + `RequirementTable` entries; ensure `workspace_memberships` roles carry through.
   - Log created IDs for QA reference.
3. **API routes (App Router)**
   - Import `prisma` from `@/lib/prisma` (the singleton created in Milestone 1) in every handler—no custom helper wrappers.
   - `/api/projects` (GET list by workspace, POST create, PATCH update, DELETE remove project and rely on FK cascade to clean requirements) using the auth guard from Milestone 1.
   - `/api/projects/[id]` (GET detail) and `/api/projects/[id]/requirements` (GET list + POST create) to keep project modal scoped operations simple.
   - `/api/requirements` (GET filtered list across workspace, POST workspace-level create, PATCH/DELETE individual requirement) with query params for status/project/teamspace.
   - Return DTOs that match existing `FileListSection` props; reuse Prisma includes to attach counts/metadata (no custom mappers).
4. **Client wiring**
   - Files page loads from `/api/requirements?workspace=...`, replacing local fixtures; integrate optimistic updates using native fetch responses (no duplicate state).
   - Project detail view fetches `/api/projects/[id]` + nested requirements; create modal posts to `/api/projects/[id]/requirements` and appends server response.
   - Requirement editor persists metadata/body by calling the updated `/api/requirements/[id]` endpoints; inline tables reuse existing routes.
5. **QA / UAT script**
   - Seeded users sign in, navigate to Files, create/edit/delete a project and requirement, verify that data persists after refresh.
   - Confirm role enforcement: viewers receive 403 on POST/PATCH routes while owner/editor succeed.
   - Capture screenshots of the Files list, project modal, and API responses for investor demo readiness.

### Execution kickoff – Milestone 2
1. **Finalize schema PR**
   - Update `prisma/schema.prisma` with the Project model + requirement metadata columns (nullable first).
   - Run `prisma migrate dev --name projects-and-requirements` (with `DATABASE_URL` set) and inspect the SQL before committing.
2. **Backfill + seed**
   - Write a temporary script (Prisma client) that assigns all existing requirements to the Spotify workspace + appropriate project IDs; remove once migration is complete.
   - Expand `prisma/seed.js` with the Spotify projects + requirements dataset; rerun `npm run prisma:seed` to verify referential integrity.
3. **API scaffolding**
   - Create route handlers under `app/api/projects` and `app/api/requirements` that use the Milestone 1 guard pattern (`getServerSession` + Prisma membership) inline—no shared utility helpers.
4. **Client hookup**
   - Replace mock data imports with real fetches in `src/app/(workspace)/files` and the project detail components.
   - Ensure loading/error states reuse existing shadcn/ui components; no bespoke spinners.
5. **Regression + UAT**
   - Run `npm run lint` + manual smoke tests for create/edit/delete (owner/editor vs viewer).
   - Capture logs/screenshots for the Milestone 2 demo checklist.

### Milestone 3 – Roadmaps & Launches
- Prisma: add `roadmaps` and `launches` tables following the same metadata pattern.
- Seed: sample roadmaps and launches tied to the Spotify projects.
- API: `/api/roadmaps`, `/api/launches`, `/api/projects/[id]/roadmaps`, `/api/projects/[id]/launches`.
- UI: project detail shows roadmap/launch tabs (even if read-only for MVP).
- UAT: PM can review each project’s roadmap/launch records. (Project goals/milestones can be a stretch if time permits.)

### Milestone 4 – Refinements & Settings
- Settings surface for workspace (slug editing, membership list read-only).
- Teamspace tag management (still string-based but editable via UI).
- Additional polish: slug collision handling verified (Prisma retry), audit logging, etc.
- UAT: Stakeholders can review settings page, confirm slug uniqueness, adjust tags, and validate final polish.
