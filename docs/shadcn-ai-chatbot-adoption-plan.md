# shadcn AI Chatbot Adoption Plan

## Purpose
- Adopt shadcn’s AI Chatbot block (and its supporting `@repo/ai/*` primitives) to replace the bespoke `SpeqqAIChat` UI, giving us a production-ready streaming experience with reasoning panels, source toggles, and resilient scroll management.
- Keep both the `/ai` workspace tab and the inline `SpeqqAIPanel` in sync while minimizing duplicate layout/styling work.
- Lean on the OSS block for long-term needs (model switching, accessibility, TypeScript schemas) while preserving Speqq-specific context/state management.
- **UI-only scope for now**: This plan stops at fully wired mock UI. Real backend/AI integration will be scheduled later once the front-end experience is approved.
- **SDK purity**: Follow the shadcn AI Chatbot implementation verbatim—no custom chat UI code, no rewritten state machines, and no bespoke styling utilities beyond Tailwind classes already supported by shadcn.

## Guardrails & Approvals
- ✅ Product owner approved adding the new SDK so long as it remains aligned with shadcn/ui and Tailwind tokens.
- The block ships as composable React components we vendor into `@/components/ui/ai/*`; no additional runtime services are introduced.
- Maintain the existing “split layout” requirement: pages own spacing, while the chat components focus on behavior.
- No deviations from the SDK’s component tree or props; any customization must happen through documented extension points (className, simple wrappers).

## What We’re Integrating
- shadcn `Conversation`, `Message`, `PromptInput`, `Reasoning`, `Sources`, `Loader`, and helpers exported by the AI Chatbot block (`ConversationScrollButton`, etc.).
- The block expects higher-level props: `messages`, `onMessageSend`, `isStreaming`, `selectedModel`, `onModelChange`. We’ll supply those via our own hooks (initially mocked, later powered by real AI APIs).
- Styling stays Tailwind-first; tokens should map to our design system (colors, spacing). We only override classNames where the workspace shell demands it.

## Phase Breakdown

### Phase 0 — Spike & Packaging (1 day)
1. Pull the AI Chatbot block code into `src/components/workspace/speqq-ai/vendor/…` without changing logic—only path aliases or tokens may be adjusted.
2. Verify dependencies (e.g., Radix primitives already present via shadcn) and normalize import paths to `@/components/ui`.
3. Document any required Tailwind config additions (animations, keyframes).
4. **UAT:** Product owner can run Storybook/Playground entry showing the vanilla block rendered inside our shell (no Speqq styling yet) to confirm import success.

### Phase 1 — Shared Infrastructure (1–2 days)
1. Create `useSpeqqAIChatState` hook (simple React state, no custom streaming logic):
   - Manages `messages`, `input`, `isStreaming`, `selectedModel`, `reasoning`, and placeholder sources.
   - Provides adapters to/from the block’s `ChatMessage` interface and Speqq placeholder data.
2. Build a `SpeqqAIChatShell` component that only handles outer layout slots (`header`, `sidebar`, `footer`) and renders the unmodified `<AIChatbot>` within.
3. Ensure the shell accepts `variant="tab" | "panel"` for spacing differences, but leaves all chat behavior/styling to the SDK components.
4. **UAT:** Load a temporary `/dev/ai-chat` route that renders the shell with mocked state; verify typing, send button states, model dropdown, reasoning toggle, and quick actions all work with placeholder data.

### Phase 2 — `/ai` Tab Migration (2–3 days)
1. Replace `SpeqqAIChat` usage on `/ai` page with `SpeqqAIChatShell` + the stock block components (no forks).
2. Preserve existing header/title controls (reset, settings) by positioning them above the block while the body/composer come from the new SDK.
3. Validate responsive behavior (header full width, chat constrained) and update docs/screenshots if layout shifts.
4. **UAT:** Navigate to `/ai` in the workspace, confirm the header/actions still match Speqq requirements, the chat body/composer reflect the new SDK, and interactions mirror Phase 1 behavior.

### Phase 3 — Inline Panel Migration (1–2 days)
1. Update `SpeqqAIPanel` to import the same shell but pass `variant="panel"` and constrained width styles, keeping the block untouched.
2. Confirm panel open/close transitions still work and that the auto-scroll logic behaves in a fixed-height sidebar.
3. Add panel-specific toggles (e.g., optional hiding of reasoning sources if space-constrained).
4. **UAT:** Open the inline panel via `SpeqqAINavButton`, confirm the chat renders inside the sidebar, auto-scroll handles streamed placeholder responses, and panel open/close animations remain smooth.

### Phase 4 — Enhanced Features & Persistence (follow-up)
1. Wire model list, reasoning, and sources to real data once the backend is ready (leveraging the block’s props).
2. Introduce persistence (localStorage or backend) by serializing the `messages` array before unmount.
3. Replace placeholders with real streaming (Vercel AI SDK) while reusing the block’s streaming controls.
- ✅ Defer until after UI sign-off. No backend or AI SDK work is needed for the current milestone beyond mocked responses.
4. **UAT:** Once scheduled, run regression passes on both `/ai` and panel surfaces with real AI integration to confirm streaming + persistence behave identically to mocked flows.

## Implementation Checklist
- [ ] Vendor/organize block source under `src/components/ui/ai`.
- [ ] Add Storybook/Playground entry for the new chat shell (optional but recommended).
- [ ] Create mapping layer between existing placeholder data (`speqqAIQuickActions`, etc.) and the block’s UI (quick actions become prefill buttons feeding the prompt input).
- [ ] Update `docs/speqq-ai-plan.md` to reference the new SDK once Phase 1 ships.
- [ ] Remove legacy `SpeqqAIChat` component once both surfaces fully migrated.

## Testing & QA
- Visual regression: `/ai` tab full-width, inline panel fixed-width, mobile breakpoints, light/dark themes.
- Interaction: typing, send button states, quick actions, model dropdown, reasoning toggle, sources list, scroll behavior during long responses.
- Accessibility: keyboard navigation, focus traps, ARIA live regions (confirm block wiring still works inside our layout), screen reader check for streaming content.

## Risks & Mitigations
| Risk | Mitigation |
| --- | --- |
| **Bundle Size** – pulling entire block may add ~15kb gz | Tree-shake unused AI components; lazy-load reasoning/sources where possible; monitor with `next build --analyze`. |
| **Styling drift** – block uses its own Tailwind tokens | Map color/spacing tokens to workspace theme, keep overrides centralized in `speqq-ai-chat-shell.module.css` or Tailwind classes. |
| **Behavioral mismatch** – block expects streaming state management | `useSpeqqAIChatState` ensures we conform to the API, even while still on placeholders. |
| **Panel constraints** – reasoning/source drawers might overflow | Provide props to hide advanced UI in tight layouts until we introduce collapsible sections or modals. |

## Rollback Plan
- Keep legacy `SpeqqAIChat` component available behind a feature flag until Phase 3 completes.
- Add `chatInterfaceVariant` env toggle so we can revert surfaces individually if regressions appear.
- Maintain unit tests (or basic render tests) for both shells until the legacy component is deleted.

## Open Questions
1. Do we want the block’s left-hand conversation list, or keep the minimalist single-conversation layout for the demo?
2. Should reasoning/sources ship day one, or stay hidden until backend accuracy meets expectations?
3. Does the product owner expect custom toolbar actions (roadmap templates, requirement analysis) that the block doesn’t include out of the box?

Once these questions are resolved, we can schedule Phase 1 work and update the milestone plan accordingly.
