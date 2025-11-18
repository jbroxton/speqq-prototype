# V1

## Goals
- Deliver a reusable inline requirements table that mirrors the shadcn data table experience while staying inside the approved stack.
- Persist rows through Prisma models and API/server actions so inline edits survive reloads; avoid temporary attribute-only storage.
- Keep the Tiptap node view thin, delegating CRUD logic to the reusable table component while syncing with the persisted source of truth.
- Preserve inline editing UX and wire the required actions (add, edit, single delete, bulk delete, filter).

## SDK Usage & Constraints
- **Next.js App Router**: Host the table component and node view integrations without bespoke routing or data-fetch hacks.
- **shadcn/ui + Tailwind CSS**: Reuse the existing data table primitives, ghost-styled form controls, dropdown menus, and table chrome; no custom HTML/CSS rebuilds.
- **TanStack Table v8**: Build columns via `ColumnDef` factory and manage state through `useReactTable`; no custom table engines or ad hoc column logic.
- **Tiptap**: Maintain the `RequirementTableNode` + React node view pattern for inline embedding, only calling `updateAttributes` for persistence.
- Confirmed: no custom helpers, no fallback widgets, and no hacks that diverge from SDK conventions.

## Step Tracker
1. ☑ Survey current table, node view, Prisma models, and editor integration to capture deltas vs requirements.
2. ☑ Finalize `RequirementTableRow` schema with `parentRowId`, align Prisma types, and map CRUD callbacks needed across contexts.
3. ☑ Implement API/server action layer for list/create/update/delete rows using existing Prisma models; cover optimistic updates strategy.
4. ☑ Extract `buildRequirementColumns` leveraging TanStack patterns and shadcn cell components.
5. ☑ Refactor `RequirementsDataTable` to accept the new props, reuse the column factory, and support selection + bulk delete wiring.
6. ☑ Update the node view to hydrate from persisted rows, sync mutations through the API, and keep attribute state minimal (table id, selection hints).
7. ☑ Validate UX (add/edit/delete/bulk, filter, undo/redo) and document persistence behavior in `engineering-notes.md`.
8. ☑ Run lint/tests prior to handoff.

## Notes
- Ensure hydration/dehydration flows keep Tiptap doc lightweight by storing `tableId` and caching only what the node view needs for immediate rendering.
- Coordinate with Delaghetto on pagination and bulk-action placeholders before extending scope; Prisma-backed queries should be ready for TanStack Query integration later.

### Step 1 Findings
- Tiptap node stores full `rows` array in attributes and hydrates local React state; no `tableId` bridge to Prisma yet, so doc size/undo stack balloon.
- `RequirementsDataTable` mirrors shadcn demo but lacks row selection, bulk deletion, and `parentRowId`; all cell editors are inline ghost inputs/selects.
- Prisma schema already defines `RequirementTable` and `RequirementTableRow` with relationships, yet no API routes or server actions read/write them.
- Node view handlers (`handleAddRow`, `handleUpdateRow`, `handleDeleteRow`) mutate local state only, generating UUIDs client-side; persistence and optimistic flows are missing.
- Filter input currently wired, but pagination buttons and bulk actions are placeholders; table header uses inline `<input>` elements instead of shadcn `Input` in cells.

### Step 2 Decisions
- Added `parentRowId` self-relation to `RequirementTableRow` with explicit mappings (`row_id`, `parent_row_id`) and supporting index for hierarchical queries.
- Captured TypeScript row shapes in `src/components/requirements/requirement-table-types.ts` so callbacks operate on explicit identifiers (`rowId`, `tableId`) instead of ambiguous `id`.
- Prepared create/update payload types to standardize API contracts across editor, data table, and future standalone views.

### Step 3 Decisions
- Created `/api/requirement-tables` `POST`/`GET` endpoints plus fixed `[tableId]` routes to use Next context params directly; all responses now include ordered rows.
- Hardened row endpoints with `RequirementStatus` validation, bulk deletion support, and `parentRowId` persistence while guarding cross-table mutations.
- Plan to use optimistic updates in the node view by mutating local state first, then reconciling with server responses; DELETE supports multi-select to keep UI callbacks thin.

### Step 4 Decisions
- Added `buildRequirementColumns` helper with TanStack-native selection column, ghost-styled inline editors, and dropdown actions wired to the provided callbacks.
- Centralized status options and selection state typing so editor and future standalone views share identical column definitions without bespoke render logic.

### Step 5 Decisions
- Reworked `RequirementsDataTable` to consume the shared column factory, track controlled row selection, and surface add/delete/save actions with the shadcn layout.
- Inline edits now stay local until the “Save changes” action commits them, replacing per-keystroke autosaves and stabilising focus behaviour.

### Step 6 Decisions
- Node view now provisions tables through `/api/requirement-tables`, hydrates rows via REST, and persists add/edit/delete mutations by batching API calls when Save runs.
- Tiptap attributes store only `tableId`/`requirementId`; all row data lives in Prisma so document saves stay light and undo focuses on node presence.

### Step 7 Notes
- Documented the new persistence flow, manual QA results, and manual save behaviour in `docs/engineering-notes.md`.
- Verified inline actions: insert table, add/edit rows, delete single/bulk, filter, and Save—all propagate to Prisma; undo currently affects only node presence (row history remains server-driven).
