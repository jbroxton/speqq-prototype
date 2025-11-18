Inline Requirements Data Table – Engineer Handoff Plan
====================================================

> **2025-11-05 Update:** The requirements table now renders as a standalone panel under the editor (no Tiptap node view). This document is retained for historical context until the new workflow is fully documented.

Background & Context
--------------------
- Stack: Next.js (App Router), shadcn/ui, TanStack Table v8, Tiptap.
- Goal: Inline “Requirements Table” block inside the editor that looks like the shadcn data table demo while supporting in-grid editing (text inputs + status dropdown).
- Importance: This table is a flagship interaction; visuals, behaviour, and maintainability must meet production quality.

Current Implementation Snapshot
-------------------------------
1. `RequirementTableNode` stores `rows` in node attributes and renders a React node view.
2. `RequirementTableNodeView` mirrors rows into React state, renders `RequirementsDataTable`, and calls `updateAttributes` after each edit.
3. `RequirementsDataTable` mimics the shadcn layout and uses ghost-styled inputs/selects directly in cells.
4. Persistence is not wired: rows exist only inside the document; Prisma models and API routes are scaffolded but unused.

Constraints & Principles
------------------------
- You must stay within shadcn, TanStack Table, and Tiptap SDK conventions—never ship bespoke render logic.
- Inline editing is mandatory; do not remove cell-level editability.
- Components must be reusable across editor and future standalone pages.
- Architecture must leave headroom for upcoming features (pagination, bulk actions, parent/child rows, persistence) without rewrites.
- Additional helper libraries beyond the approved stack are prohibited.

Constraints & Rules
-------------------
- Only shadcn UI components, TanStack Table APIs, and Tiptap node views are allowed—no fallback widgets or hand-rolled helpers.
- Do not implement custom column managers, state machines, or rendering engines; always use the SDK patterns (`ColumnDef` factories, `useReactTable`, React node views).
- Never restyle the table from scratch or introduce plain HTML tables; adhere to shadcn design tokens and layout.
- Treat storing rows in node attributes as temporary; document it and actively plan migration to Prisma + API once persistence lands.
- Future features (pagination, sorting, child rows) must use TanStack APIs—handwritten logic is not permitted.

Technical Issues / Gaps
-----------------------
- Node attributes hold the entire table, inflating the ProseMirror doc and complicating undo/redo. Long term we should store only a `tableId` and fetch rows via API.
- Column definitions are hard-coded; no shared column factory exists.
- Pagination controls are placeholders; row selection bulk actions are not wired.
- No validation, optimistic feedback, or keyboard navigation yet.

Requirements for Immediate Work
--------------------------------
1. **Table Features & UX**
   - Keep inline editable cells for `title`, `summary`, `owner`, `status` (ghost-styled inputs/selects).
   - Support parent row metadata (e.g., `parentRowId`) to unblock future child rows.
   - Enable single-row deletion (dropdown action) and bulk deletion (checkbox selection + action trigger).
   - Filter input must target the title column; “Add row” appends a blank row with status `DRAFT`.

2. **Column Abstraction**
   - Create `buildRequirementColumns` returning `ColumnDef<RequirementTableRow>[]` and accepting callbacks (`onChangeRow`, `onDeleteRow`, `onToggleSelection`).
   - Ensure the helper is reusable for both editor and standalone contexts.

3. **Reusable Component (`RequirementsDataTable`)**
   - Props:
     ```ts
     type RequirementsDataTableProps = {
       rows: RequirementTableRow[];
       onAddRow: () => void;
       onChangeRow: (rowId: string, partial: Partial<RequirementTableRow>) => void;
       onDeleteRow: (rowId: string) => void;
       onSave: () => void;
       hasUnsavedChanges: boolean;
      filterPlaceholder?: string;
     };
     ```
   - Use TanStack `useReactTable` exactly as in the shadcn demo (filter bar, columns dropdown, table, footer).
   - Keep ghost-styled inputs/selects (`border-0 bg-transparent focus-visible:ring-0`).
   - Surface a "Save changes" button in the toolbar that batches pending edits/deletes/inserts; avoid autosaving on every keystroke.
   - Pagination buttons may be no-op for MVP but must match the shadcn look.

4. **Node View Responsibilities**
   - Node view stays thin: load rows from Prisma via API, hold local state, pass handlers down, and trigger batched save requests (POST/PATCH/DELETE) via toolbar action.
   - Store only `tableId`/`requirementId` in node attributes (rows live in the database).
   - Insert command seeds `rows: []` to stay backward-compatible until migrations remove the attribute entirely.

5. **Documentation & QA**
   - Update this doc and `engineering-notes.md` with inline-edit rationale, persistence roadmap, and known gaps.
   - Manual QA: insert table, add rows, edit cells, delete single/bulk, confirm undo/redo.
   - Ensure lint/tests pass before handoff.

Future Roadmap
--------------
- Persist rows in Prisma (`RequirementTable`, `RequirementTableRow`) and hydrate via TanStack Query; node stores only `tableId`.
- Implement server-driven pagination, sorting, column visibility, row expansion.
- Add drag-and-drop row ordering and nested child rows (`parentRowId`).
- Introduce keyboard shortcuts for navigation and row operations.

Checklist for Next Engineer
---------------------------
- [ ] Extract column factory (`buildRequirementColumns`) following shadcn/TanStack patterns.
- [ ] Refactor `RequirementsDataTable` to consume the factory and expose CRUD callbacks.
- [ ] Update `RequirementTableNodeView` to use the reusable component, keeping state sync minimal.
- [ ] Implement parent row metadata and bulk delete actions.
- [ ] Polish styling to match the shadcn demo exactly (ghost fields, spacing, footer).
- [ ] Update documentation and run lint/tests before merging.

This plan should give the next engineer a clear path to polish the inline table while staying aligned with our SDK stack and future roadmap.
