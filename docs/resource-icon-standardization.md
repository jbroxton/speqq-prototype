# Resource Icon Standardization Plan

## Purpose
Create a single source of truth for resource icons (icon glyph, background token, semantics) so every experience—starting with Files—renders consistent shadcn-style badges without engineers hand-rolling variants.

## Current State
- `src/data/resource-types.ts` exports icon + color maps, but they are treated as loose objects and extended ad hoc (e.g., pinned items duplicate the mappings).
- `ResourceIcon` consumes those maps but only provides icon + background; any new context often re-imports the raw tokens and can diverge.
- No shared metadata (labels, descriptions, gradients, etc.) exists to guide future additions, so styling decisions are scattered across components.

## Target End State
- Central config (e.g., `resourceTypeMeta`) defines every visual + semantic attribute for each resource type, implemented directly inside `ResourceIcon` via `cva` variants + compound variants (the shadcn pattern). No standalone icon/color maps remain exportable.
- `ResourceIcon` (and any list/table helpers) accept a `type` and optionally size/variant while pulling all styling from that config.
- Tables, dropdowns, pinned cards, and future surfaces import only the shared helpers; no direct `lucide-react` imports for resource icons outside `ResourceIcon`.
- Documentation in this file explains how to add a new resource type without breaking the contract and explicitly disallows ad-hoc icon/color definitions.

## Work Plan
1. **Audit usages**  
   - Inventory every component referencing resource icons/colors (`FileListSection`, pinned items, workspace home, etc.).  
   - Capture gaps (custom gradients, hard-coded lucide icons) so nothing slips during the rollout.
1.5 **Remove duplicate exports**  
   - Delete `itemTypeIcons` and `itemTypeColors` from `pinned-items.ts` (and similar helpers).  
   - Update all consumers to render `<ResourceIcon>` directly instead of pulling Lucide icons or Tailwind classes.  
   - Add an eslint rule/code mod note blocking direct resource icon imports from `lucide-react`.
2. **Define single-source schema (pure `cva`)**  
   - Keep Lucide glyph references private inside `ResourceIcon` (`ICON_MAP`).  
   - Encode colors/variants via `cva` variants + compound variants so styling tokens live in one place.  
   - Support solid + ghost variants, sm/md sizes, and optional label metadata for future needs.
3. **Apply to Files page (MVP)**  
   - Wire `fileTypes`, requirement table rows, and empty states to the shared icon helper.  
   - Verify the visual matches the pinned screenshot (size, corner radius, colors).  
   - Document any follow-up UI tweaks needed for parity.
4. **Roll out to remaining surfaces** (follow-up)  
   - Replace direct imports in pinned items, workspace home widgets, and future components.  
   - Remove stale icon/color exports once all consumers use the new API.  
   - Add lint rule or codemod note if necessary to prevent regressions.

## Milestones & UAT checklist

### Milestone 1 — Component refactor
- **Scope:** Complete steps 1–2 of the work plan (audit + pure `cva` schema inside `ResourceIcon`).  
- **UAT:** Use Storybook/Playground (or `ResourceIcon` preview) to render each resource type in both `solid` and `ghost` variants, sizes `sm`/`md`. Verify colors match the reference screenshot and there are no regressions in hover/focus states.

### Milestone 2 — Files page adoption (MVP)
- **Scope:** Step 3 of the work plan. `fileTypes`, creation menu, and requirement table rows all rely solely on `<ResourceIcon>`.  
- **UAT:**  
  1. Load `/files` with seed data; confirm requirement rows show the standardized icons.  
  2. Open the “New” dropdown and ensure each entry displays the correct icon and background.  
  3. Create a new requirement and confirm the icon renders instantly in the list.  
  Screenshots should align with the pinned visual to sign off.

### Milestone 3 — Workspace-wide rollout
- **Scope:** Step 4 of the work plan (pinned items, workspace home widgets, roadmaps, etc.). Remove leftover icon/color exports and add the lint guard.  
- **UAT:**  
  1. Visit each surface (Pinned items, Home dashboard, Projects) and confirm all cards/lists show the standardized icon treatment.  
  2. Run `npm run lint` to ensure the “no direct lucide resource icons” rule passes.  
  Once all surfaces match, this milestone closes.

## Acceptance Criteria
- Engineers add or update a resource icon by editing one config file and, optionally, `ResourceIcon` props—nowhere else.
- Files page shows the standardized icons for requirements in both list rows and creation menus.
- Documentation (this file) stays updated as we onboard additional resource types or styling tokens.
- No file other than `ResourceIcon` (and its tests) imports resource-specific Lucide icons directly; data modules like `pinned-items.ts` can only reference the `ResourceType` union.
