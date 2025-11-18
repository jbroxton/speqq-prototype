Workspace Layout Restructure – Engineering Requirements
=======================================================

Status: Draft for PO review  
Last updated: 2025-11-04

Purpose
-------
Codify the desired workspace layout so engineering can align the application shell with the latest UI direction. Once approved, this document becomes the single source of truth for the implementation plan.

High-Level Goals
----------------
- Promote a global workspace experience with a persistent primary sidebar.
- Present requirement authoring and detail review side-by-side for faster context switching.
- Keep familiar navigation anchors (tab bar, toolbar) while tightening vertical hierarchy (breadcrumb → toolbar → title → document content).
- Ensure the layout scales from the current single-user demo toward future collaboration features without rewrites.

Page-Level Structure
--------------------
- **Global Shell**
  - Persistent primary sidebar pinned to the left edge on all authenticated workspace pages.
  - Sidebar width stays consistent with existing `SidebarLayout`; reuse current tokens for background (`bg-sidebar`) and border (`border-sidebar-border`).
  - Main content region spans the remaining width; applies page background (`bg-background`) and top padding to clear the shell tabs.

- **Main Content Grid**
  - Split the content into a two-column responsive grid:
    - **Primary column (document workspace)** occupies ~65–70% width.
    - **Secondary column (requirement details panel)** occupies remaining width (30–35%), with a minimum width to protect readability (target ≥ 320px).
  - Columns stack vertically below a tablet breakpoint (≤ 1024px). Requirement details collapse into an accordion or tab positioned beneath the document for smaller screens (implementation detail to confirm).
  - Apply `gap-6` between columns to match existing dashboard spacing tokens.

Content Column Ordering
-----------------------
1. **Tab Bar**  
   - Retain the existing tabs component and positioning (full-width above other elements).
   - Tab interactions (navigation, active state) remain unchanged.

2. **Breadcrumb Row**  
   - Immediately below the tab bar, introduce a breadcrumb trail (e.g., `Home / My Files / Untitled`).
   - Use `text-xs` or `text-sm` muted text with hover states aligning to shadcn defaults (`text-muted-foreground`, `hover:text-foreground`).
   - Breadcrumb should be keyboard navigable; use `nav` landmarks for accessibility.

3. **Toolbar Row**  
   - Position the existing rich-text/insert toolbar directly beneath the breadcrumb.
   - Align actions to the left; keep “Insert” (or similar secondary actions) on the right as in the provided mock.
   - Maintain current button styles; ensure responsive wrapping on smaller widths.

4. **Document Title Block**  
   - Title input sits below the toolbar with generous padding (`py-4` target) to create hierarchy.
   - Subtitle/description field follows the title input, matching the mock (“Enter a description…” placeholder).
   - Title + description should remain horizontally flush with the document column edges.

5. **Document Body**  
   - Below the title block, render the Tiptap editor followed by the requirements data table (current component).
   - Filter bar, table, and footer stack vertically with existing spacing tokens (`space-y-4`).
   - Ensure table width respects the primary column and maintains current styling (bordered card).

Requirement Details Column
--------------------------
- Dedicated right-hand column showing metadata for the currently selected requirement or document segment.
- Content blocks (e.g., owner, status, due date, linked OKRs) should use existing card components with `bg-card/70`.
- Sticky behavior: panel should remain visible when scrolling through the document, using `position: sticky; top: var(--toolbar-height)` (exact offset to be confirmed after implementation).
- Provide an empty state when no requirement is selected (“Select a requirement to view details”).
- Reserve space at the top for quick actions (e.g., “Edit metadata”, “Open history”).

Spacing & Tokens
----------------
- Use Tailwind spacing tokens already present in the project; avoid introducing inline styles.
- Align vertical rhythm to increments of 8px (`gap-2`, `gap-4`, `py-4`, etc.).
- Colors must reference existing design tokens (`bg-card`, `border-border`, `text-muted-foreground`, etc.) to stay consistent with dark/light themes.
- Typography: continue using the app’s base font settings (`text-lg` for titles, `text-sm` body).

Responsive Behaviour
--------------------
- ≥ 1280px: two-column layout with the right panel fully visible.
- 1024px–1279px: maintain two columns but reduce side padding; ensure right panel does not drop below 280px.
- < 1024px: stack columns (document first, requirement details second). Provide a toggle or sticky tab to access details quickly.
- At all breakpoints, sidebar remains docked; on very small screens consider overlay mode (future enhancement, not in current scope).

Accessibility & Interaction Notes
---------------------------------
- Breadcrumb must communicate the current page via `aria-current="page"`.
- Toolbar buttons retain existing keyboard focus states; verify focus order remains logical after reordering sections.
- Requirement details panel should announce context changes when users select different rows (`aria-live="polite"` optional stretch goal).

Implementation Guidelines
-------------------------
- Update the primary layout component (likely `src/app/(workspace)/layout.tsx` or equivalent) to host the sidebar + main grid.
- Refactor the requirements page to split content into the described column layout without duplicating logic between server/client components.
- Create a reusable breadcrumb component accepting an array of `{ label, href? }`.
- Audit existing toolbar, title, and document components to ensure they can be repositioned without breaking state management.
- Maintain DRY by extracting shared layout primitives if multiple pages will adopt the same structure.

## Navigation Bar Plan
-------------------
- **Component:** Build a dedicated `WorkspaceNavigator` component (client component) that renders immediately below the tab bar and ahead of the editor toolbar. It must be shared across workspace routes (requirements, files, roadmaps, etc.).
  - Props:
    ```ts
    type WorkspaceNavigatorProps = {
      breadcrumbs: Array<{ label: string; href?: string; opensNewTab?: boolean }>;
      onNavigateBack?: () => void;
      onNavigateForward?: () => void;
      onOpenCurrentInNewTab?: () => void;
      dense?: boolean; // allows reuse in compact contexts later
    };
    ```
  - Layout: left-aligned back/forward chevrons, center-aligned breadcrumb trail (using `nav` + `aria-label="Breadcrumb"`), right-aligned “Open in new tab” icon button (mirrors mock). Use shadcn `Button` variants for controls and `Separator` to divide actions if needed.
  - Breadcrumb behaviour: items with `href` perform shallow transitions; the last crumb is marked with `aria-current="page"`. Hover states and typography follow the breadcrumb row guidance above.
- **Data orchestration:** derive breadcrumbs from the current workspace entity hierarchy (e.g., `Home > Project [id] > Requirement [id]`). The requirements page should own its crumb array and pass it to `WorkspaceNavigator`; other pages can do the same without duplicating UI logic.
- **Navigation rules:** capture when a click opens a new workspace tab vs. navigates within the current page:
  1. Breadcrumb items representing *workspace-level* entities (Home, Inbox, Files, Marketplace) should activate/open tabs via `useWorkspaceTabs`. If a tab already exists, switch to it; otherwise open a new tab.
  2. Items representing *in-page* anchors (sections inside the same requirement, e.g., “Overview”, “Files sub-tab”) should scroll or route within the current page (`router.push` with shallow routing or hash). These items must not open new tabs.
  3. Intermediate project nodes follow PO direction: if the destination is a unique document (Project PRD, individual requirement), open/switch tabs; if it’s a collection view already within the same context, navigate in page.
  4. The explicit “Open in new tab” icon always spawns a new tab for the current entity, bypassing the auto-detection above.
- **State & shortcuts:** the component hooks into `useWorkspaceTabs` for tab creation and uses Next Router for breadcrumb navigation. Keyboard support: arrow-left/right trigger `onNavigateBack`/`onNavigateForward` if provided; crumb links remain focusable buttons/links.
- **Styling tokens:** use `border-border` for the bottom divider, `bg-card`/`bg-background` for surface; height target 48px with padding `px-4`.

Open Questions / Decisions Needed
---------------------------------
- Confirm the exact minimum width for the requirement details panel.
- Decide how the requirement details panel should collapse on small screens (accordion vs. tab vs. toggle).
- Define which metadata fields appear in the details panel MVP.
- Align on scroll behavior: should the toolbar/title become sticky? (Mock implies static, but confirm with PO.)

Next Steps
----------
1. Product owner review and sign-off on this layout spec.
2. Produce wireframes for mobile/tablet breakpoints if needed.
3. Once approved, break implementation into tickets (layout scaffolding, breadcrumb component, requirement details panel, responsive behavior).

Appendix
--------
- Reference mock shared in “MacBook Pro 14 – 2” screenshot for visual hierarchy.
- Existing layout components: `MainSidebar`, `WorkspaceTabs`, `RequirementsDataTable`.
