# Requirements Pending UX Plan

## Purpose
Define a lightweight UX that lets Speqq AI propose requirement additions/edits while keeping every AI-authored row visibly “pending” until the human reviewer approves or rejects it. The plan covers chat interactions, table states, and the minimal UI affordances needed to demo the behavior using the approved stack.

## Surfaces & Roles
- **AI chat panel (shadcn Sheet/Dialog + shared chat UI)**: AI messages describe proposed requirement changes and broadcast a structured payload (temporary row id, intent, summary) to the workspace state; the chat never renders the table itself—only summaries and “View in table” links.
- **Requirements Data Table (TanStack Table + shadcn table primitives)**: Renders persisted rows plus an overlay state for pending rows or pending edits. Acts as the single review surface.
- **Toast/inline banner (shadcn Alert/Toast)**: Optional lightweight reminder when at least one pending change exists, helping users jump back to the pending filter.

## Implementation Stages & UAT Criteria
1. **Stage 1 – Chat proposal handshake**
   - **Scope**: Capture the active requirement table/file id inside the chat payload, emit structured pending entries with `pendingId`, and show the “thinking → summary” UX using Vercel AI’s built-in streaming states while keeping the response UI extremely simple (plain text + basic buttons).
   - **UAT**: From one requirements document, ask “Add two security requirements.” Chat streams a response tied to that file id, lists two temporary ids, and no other document shows changes.
2. **Stage 2 – Table pending state**
   - **Scope**: Render new/edited rows with the green highlight, dual-value view, inline accept/reject controls, and honor “View row” links emitted from chat.
   - **UAT**: Clicking “View row” in chat scrolls the Requirements table on the document page (not inside chat), green rows appear only for that table, and hovering reveals check/X icons (actions can still be stubbed).
3. **Stage 3 – Document (Tiptap) annotations**
   - **Scope**: Mirror inline insertions via emerald marks, represent removals as translucent ghost spans with restore affordances, and keep controls aligned with the existing block toolbar.
   - **UAT**: When the AI edits a paragraph, additions show as green inline marks and removed text shows as dashed ghost spans inside the same document.
4. **Stage 4 – Confirmation loop**
   - **Scope**: Accept/Reject actions update Prisma via existing server actions, clear styling, sync chat system messages, and surface inline errors if persistence fails.
   - **UAT**: Accepting a highlighted row persists it and removes the highlight within one second while chat logs “Applied change ✅”. Rejecting removes/reverts the entry and logs “Dismissed ✖️”. A forced API failure keeps the highlight and shows “Save failed, retry”.

## Requirement Row States

| State | Description | Visual treatment (Tailwind + shadcn tokens) |
| --- | --- | --- |
| `default` | Persisted row with no outstanding AI edits. | Standard table chrome. |
| `pending:new` | New row proposed by AI, not yet committed. | Full-row subtle green background (`bg-emerald-50`) with a left border accent (`border-l-4 border-emerald-400`) and inline accept/reject icon buttons on hover—no “pending” label text. |
| `pending:edit` | Existing row edited by AI but waiting for confirmation. | Keep original values faintly visible (muted text + strike-through) with the updated cell content pill-highlighted in green; accept/reject icons sit beside the field rather than badges. |
| `confirmed` | Pending change accepted by user. | Row reverts to default styling; chat shows “Applied ✅” system chip. |
| `rejected` | Pending change declined; if it was a new row, remove it; if it was an edit, restore previous values. | Chat shows “Declined ✖️” system chip; table no longer highlights. |

### Minimal UI Elements
- Inline `Tooltip` on the hover controls to explain “Apply” vs “Dismiss”.
- Row-level `Button` pair (`Accept`, `Reject`) rendered as icon buttons (`Check`, `X`) on hover/focus for minimal noise, matching the chat guidance.
- Optionally a compact “Review pending changes (2)” button in the toolbar using `Button variant="outline"`.

## End-to-End Flow

1. **AI proposes a change in chat**
   - User asks the AI to add or update requirements.
   - AI response includes:
     - Plain-language summary.
     - Auto-generated pending id (e.g., `P-REQ-12`), referenced in the message bubble and stored in chat metadata.
     - Structured diff payload (title, description, priority, links) pushed to shared state so the table can optimistically render.
   - Chat reply stays minimal: a short sentence (“Done — added 2 security requirements.”) plus simple text buttons `[Accept all] [Reject all] [View row]` that trigger the same table actions—no extra badges or complex styling.

2. **Requirements table reflects the pending change**
   - New rows appear at the top (or sorted position) with `pending:new` styling and disabled drag/reorder until confirmed.
   - Edited rows keep their position but show the edited cells with dual-value display: muted prior value above, bold pending value below; removed text renders as a translucent “ghost” pill (strikethrough, dashed border) with a restore icon.
   - Table toolbar automatically enables the “Pending filter” pill so users can focus on review mode.

3. **User reviews inside the table**
   - Hovering a pending row reveals inline `Accept` / `Reject` icon buttons plus a “Details” popover (`Popover`) showing the AI’s rationale.
   - Selecting multiple pending rows enables bulk actions in the toolbar using shadcn `DropdownMenu` (“Accept selected”, “Reject selected”) so the UX scales.
   - For edited rows, a `Diff` popover uses shadcn `Tabs` (Before / After) to show longer text fields without stretching the table.

4. **User confirms or declines**
   - Accepting a new row:
     - Calls the same server action that would run for a manual add, persisting the row.
     - On success, removes pending styling, sends a system chat message “Requirement REQ-204 added”.
   - Accepting an edit:
     - Writes the updated fields, clears pending metadata, collapses the dual-value display.
   - Rejecting triggers either a delete (new row) or a revert (edited row) and informs chat with a short system chip.

5. **State sync after decision**
   - Shared state marks the pending id as resolved, so both chat and table clear the badge.
   - If additional pending items remain, the toolbar badge decrements; if none remain, any banner/toast disappears.

### Requirement Document Treatment (Tiptap)
- **Inserted text**: Wrap new spans/blocks in a Tiptap mark styled with `bg-emerald-50 border-l-2 border-emerald-400 px-1`. Hovering exposes miniature accept/reject icons attached to the selection bubble for parity with the table.
- **Removed text**: Keep deleted content visible as a translucent “ghost” span (`text-muted-foreground line-through border border-dashed border-rose-200 bg-rose-50/40`) with a restore icon so reviewers can bring it back instantly.
- **Block insertions**: Entirely new requirement blocks appear inside a tinted container with the same inline controls, giving reviewers a consistent way to approve text-only edits without leaving the editor.

## Chat ↔ Table Synchronization
- Each AI proposal carries a `pendingId`. Chat bubbles show a `View in table` button that calls `scrollToRow(pendingId)` via TanStack ref.
- Table rows display the same `pendingId` inside a muted monospace tag, so users can reconcile conversation snippets.
- When a user takes action from the table, we emit a silent chat system message to keep the transcript authoritative (mirrors Cursor’s “Applied change” pattern).
- If a user dismisses a pending row from the chat (future enhancement), the action dispatches the same reducer used by the table to avoid drift.

## Data & State Model (Conceptual)
- `RequirementRow` gains optional fields: `pendingId`, `pendingFields`, `pendingReason`, `pendingStatus`.
- Pending rows live in shared React/TanStack table state (exposed through a lightweight context) until confirmed, then we persist via the existing server actions; state resets on refresh in this demo.
- Chat messages reference pending rows through `message.metadata.pendingIds`, enabling UI chips (“1 pending change created”).

## Edge Considerations
- **Undo**: After accepting, offer a transient toast with “Undo” that reverts by re-opening a pending entry (stretch goal).
- **Multi-message batching**: If AI proposes multiple rows at once, group them under one chat bubble with a numbered list; the table still shows individual pending rows.
- **Offline/error states**: If persistence fails on accept, keep the row pending and show an inline error chip (“Save failed, retry”).
- **Viewport awareness**: When a pending row is outside the viewport, clicking “View row” in chat triggers a gentle scroll and flashes the row background for 1s.

## Implementation Notes (when coding begins)
- Reuse shadcn Data Table patterns; no bespoke table components.
- Pending styling should rely on Tailwind utility classes layered via `class-variance-authority` or simple conditional classnames.
- Keep all proposal/decision events documented in `engineering-notes.md` once implementation starts.
