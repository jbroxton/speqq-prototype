# Engineering Notes

## Requirement Navigation
- Requirement tabs follow the pattern `requirement-{id}` and resolve to `/files/r/{id}`.
- New requirements now originate in the database via the `/api/requirements` endpoint; IDs use the `r-{uuid}` scheme generated server-side with `crypto.randomUUID()`.
- Workspace navigation relies on the `useWorkspaceTabs` context helpers (`ensureTab`, `openTab`, `handleTabChange`) to keep routing and tab state in sync across shells, detail layouts, and pinned lists.

## Data Layer (Prisma + Vercel Postgres)
- Prisma schema lives in `prisma/schema.prisma`; generated client is available via `@prisma/client`.
- Configure `DATABASE_URL` with the Vercel `POSTGRES_PRISMA_URL` value (local `.env` is ignored by git).
- Local development can copy `env.local.example` to `.env.local` and update the connection string for a local Postgres instance.
- Helpful scripts:
  - `npm run prisma:generate` — regenerate the Prisma client after schema changes.
  - `npm run prisma:migrate` — create and apply development migrations.
  - `npm run prisma:seed` — seed demo requirements (uses `prisma/seed.js`).
- Seed data contains a handful of requirement drafts that align with the existing pinned-items demo.

### Core Models (current scope)
- `User`: columns `user_id`, `user_first_name`, `user_last_name`, `user_email`, `user_avatar_url`, `user_primary_role`, timestamps.
- `Workspace`: columns `workspace_id`, `workspace_name`, `workspace_description`, timestamps.
- `Requirement`: columns `requirement_id`, `requirement_title`, `requirement_summary`, `requirement_body`, `requirement_status`, `owner_user_id`, timestamps (links to `User`).

### User Personas (demo plan)
- Seed the following canonical demo accounts (no authentication flow yet):
  1. **Justin Broxton** — Product Manager (default “current user”) with avatar, front-line ownership of core requirements.
  2. **Aaron Foss** — Engineer responsible for implementation tasks and technical feedback.
  3. **Luke Hedrick** — Manager/Executive stakeholder providing approvals and status oversight.
  4. **Annelyse Gast** — Product Manager partner supporting roadmap planning and cross-team alignment.
- Store avatar filenames, full names, and role titles directly in the seed so greetings, assignments, and team selectors can pull consistent persona data.
- Additional collaborators can be layered later; keep the seed focused on this quartet for clarity during the demo.

## API Surface
- `POST /api/requirements` creates a new requirement record and returns the persisted payload.
- `GET /api/requirements` lists requirements (used for future list integrations).
- `GET/PATCH /api/requirements/[id]` fetches or updates a single requirement.

## Upcoming Work Plan (Draft)

### 1. Local Database Enablement
- Provision/post install local Postgres (Docker or native) and capture connection details in `env.local`.
- Run `npm run prisma:migrate` and `npm run prisma:seed` to confirm schema/seed flow end to end.
- Update this doc with any environment gotchas discovered while running locally.
- Create a seed routine for a small user roster (5–10 demo users) so ownership and collaboration affordances have data to reference.
- Current setup: Homebrew `postgresql@16` running via `brew services start postgresql@16`, database `speqq_dev`, role `speqq` (`local` password). Connection string `postgresql://speqq:local@localhost:5432/speqq_dev` lives in `.env.local`.

### 2. Requirement Authoring Experience
- Replace the placeholder editor surface in `src/app/files/r/[id]/page.tsx` with the actual drafting UI (Tiptap or agreed editor).
- Add PATCH calls that persist title/summary/body edits via `/api/requirements/[id]`.
- Ensure tab titles update live when the requirement title changes; call `ensureTab` to refresh the tab label.

### 3. Workspace Content Listing & Discovery
- Pivot the Files list and pinned tables to load from Prisma-backed APIs (starting with requirements).
- Generalize data access patterns so additional file types (roadmaps, initiatives, launches) can reuse the same repository + API conventions when their schemas land.
- Extend Prisma schema (if needed) to capture metadata used in the UI (status, owner, due dates) and update seeding logic for both requirements and users.
- Introduce basic filters (status or ownership) once data is live.

### 4. Collaboration & Lifecycle Enhancements
- Implement status transitions (Draft → In Review → Approved) with UI affordances and PATCH integration.
- Track last-updated timestamps per requirement and surface them in the list components.
- Explore optimistic updates or loading states for create/update flows.

### 5. Deployment Readiness Checklist
- Create `env.production` with Vercel Postgres connection guidance.
- Document `prisma migrate deploy` flow for Vercel build pipeline.
- Add a smoke-test script or manual checklist covering requirement creation, editing, and list rendering before go-live.

## Requirement Table Integration (TanStack Data Table)
### Current State (2025-11-07)
- `RequirementTable` and `RequirementTableRow` Prisma models now back every inline table; rows include `parent_row_id` for future hierarchy.
- REST surface:
  - `POST /api/requirement-tables` creates a table for the active requirement and returns ordered rows.
  - `GET/PATCH/DELETE /api/requirement-tables/[tableId]` manages table metadata.
  - `GET/POST/PATCH/DELETE /api/requirement-tables/[tableId]/rows` handles row CRUD (bulk delete supported via `rowIds` array).
- Tiptap node stores `tableId`, `requirementId`, and a lightweight row snapshot (`rowId`, `rowOrder`, `title`, `summary`, `owner`, `status`). Prisma remains source of truth; the snapshot exists so undo/redo keeps working until server-side history lands.
- Node view provisions tables on first render, hydrates via REST, and issues optimistic updates for inline edits, single-row delete, and bulk delete. Errors trigger a reconciliation fetch.
- `RequirementsDataTable` consumes the shared `buildRequirementColumns` factory, tracks controlled selection state, and exposes “Delete selected” bulk action while keeping shadcn styling.
- Inline edits stay purely local until the new toolbar "Save changes" button runs; we batch POST/PATCH/DELETE calls on save to avoid the noisy keystroke autosave loop.
- Known gaps:
  - Undo/redo only affects the inline snapshot; server data will not roll back automatically. Documenting this for follow-up (needs mutation journal or transactional history).
  - Parent/child rendering is not yet surfaced in the UI even though data model supports `parentRowId`.
  - Pagination buttons remain visual no-ops; integrate TanStack pagination once API supports it.
- Manual QA (2025-11-07):
  1. Insert table via toolbar → table created in Prisma (`RequirementTable` + zero rows). Undo/redo removes/reinserts the node as expected.
  2. Add row → row persists, inline edits for title/summary/owner/status survive reload; filter input scopes by title.
  3. Delete single row from actions menu → row removed server-side; undo restores snapshot but not DB (flagged above).
  4. Bulk delete two rows via checkboxes → DELETE sent with `rowIds`, selection clears, table refresh consistent.
  5. Duplicate browser tab to confirm persisted state hydrated correctly.

### Roadmap
- Implement mutation journaling so undo/redo can replay DB operations (likely via optimistic queue + compensating actions).
- Load rows through TanStack Query once we standardise query client usage in the workspace shell.
- Surface parent/child relationships (indentation or expanders) leveraging the existing `parent_row_id` data.
- Introduce pagination, sorting, and column visibility persistence through TanStack’s state sync + API params.
- Add keyboard navigation and validation (e.g., status restricted to enum, owner autocomplete with demo users).
### Milestones
1. **MVP Prototype**
   - Scaffold Prisma models and basic CRUD API endpoints.
   - Build a standalone TanStack + shadcn data table page that consumes the API and supports sorting/filtering.
   - Manually create a table record and verify end-to-end CRUD.
2. **Editor Integration**
   - Add `requirementTable` node storing only `tableId`.
   - Wire the node view to render the TanStack component via `useQuery`/`useMutation`.
   - Implement the toolbar command that creates a table and inserts the node.
3. **Collaboration & Polish**
   - Add optimistic updates, loading/empty/error states, and undo/redo handling.
   - Support column visibility, pagination, and row modals as needed.
   - Migrate existing docs and backfill data; add tests and documentation.

### Hybrid Node View Styling Plan
- Reuse the shared `DataTable` shell (card container, filter input, column dropdown, selection status) so editor tables visually match the shadcn example.
- Supply editable cell renderers (Inputs/Selects) through column definitions, letting TanStack manage layout while we capture local edits.
- Keep row data in node-view state and sync back to Tiptap attributes after mutations; persist separately in a later milestone.
- Pass the node rows into `DataTable` as `data`, disabling pagination actions or treating them as no-ops until backend support lands.
- Allow row selection UI to remain purely visual for now; integrate actions later if needed.

### Inline DataTable Implementation Steps
1. Replace the node view with the literal shadcn DataTable demo code (filter input, columns dropdown, selection footer, action menu) using display-only cells.
2. Populate the demo table with requirement rows (title, summary, owner, status) as plain text; no inline inputs/selects.
3. Keep TanStack hooks exactly as in the example, leaving pagination/selection behavior intact (even if underlying data is mock for now).
4. New node insert command still seeds an empty dataset so the table renders with placeholder rows or an empty state.
