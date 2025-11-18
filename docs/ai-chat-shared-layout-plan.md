# Speqq AI Chat Layout Hand-off

This note gives a new engineer the full picture of the Speqq AI chat surfaces (the `/ai` tab and the inline sheet) so they can continue the refactor without rereading prior threads. It sticks to the approved stack (Next.js + shadcn/ui + Tailwind) and avoids custom helpers unless we secure explicit approval.

## Background
- Speqq AI currently ship in two places:
  - `/ai` full-page tab inside the workspace shell.
  - Inline sheet that opens from projects/requirements.
- Both entry points reuse `SpeqqAIChat` (in `src/components/workspace/speqq-ai/chat-interface.tsx`), which renders the header, message area, and composer as one big block with shared padding, borders, and width.
- We recently removed shadcn `Card` wrappers and hard-coded icon assets so everything uses the shared primitives, but layout concerns still live inside the component.

## Current State
- `SpeqqAIChat` exports a single JSX tree:
  - Title input + toolbar buttons.
  - Static “Getting started” buttons and placeholder system messages.
  - Composer form (select, textarea, toolbar buttons, send button).
- The component applies `px-6 py-8 gap-8` (and similar) directly to root containers, so every surface inherits the same spacing.
- `/ai` tab wraps `SpeqqAIChat` in a flex column with page padding; inline sheet wraps it inside `SpeqqAIPanel` alongside other sheet content.
- Because everything is in one tree, the header cannot stretch edge-to-edge while the body/composer stay narrower; any padding tweak affects both surfaces.

## Issues
1. **Layout Coupling** – Shared padding/border classes inside `SpeqqAIChat` prevent the tab and sheet from expressing different horizontal spacing, width caps, or breakpoints.
2. **Scaling Risk** – Future surfaces (e.g., requirement details) would need even more overrides, encouraging engineers to copy/paste fragments instead of reusing the component.
3. **Shadcn Purity** – To stay KISS/DRY, we want each page to compose existing shadcn primitives. Right now we still have “mini layouts” hidden inside the component, which is effectively custom code.

## Goal / Future State
- Split the chat experience into three lean sections so pages own layout:
  1. **Header** – title input + buttons; no padding baked in beyond what shadcn buttons need.
  2. **Body** – scrollable area for quick actions + future messages; only manages its own internal spacing.
  3. **Composer** – existing form (select, textarea, toolbar) stays intact but exposes props for disabled state, default prompt, etc.
- Export both the individual sections and a `SpeqqAIChat` convenience component (header + body + composer stacked) for places that still want the default layout.
- `/ai` tab: header spans full width of the content column; body/composer sit inside a responsive center column (e.g., `max-w-3xl mx-auto px-12` on desktop, falling back to `px-6` on smaller screens). Header padding remains controlled by the page layout, not the chat component.
- Inline sheet: host layout remains a fixed-width column controlled by the sheet; it chooses the same sections but passes `className` overrides to make them fill the available height.
- No additional wrappers/divs unless necessary—reuse existing containers from the shell or sheet so we stay DRY.

## Implementation Plan

1. **Component Split**
   - Refactor `chat-interface.tsx` to export `SpeqqAIChatHeader`, `SpeqqAIChatBody`, `SpeqqAIChatComposer`, plus a `SpeqqAIChat` that simply stacks them.
   - Each section accepts `className` so pages can add their own spacing.
2. **Page Layout Ownership**
   - Update `src/app/(workspace)/ai/page.tsx` to render:
     ```tsx
     <section className="flex flex-col h-full">
       <SpeqqAIChatHeader className="px-6 lg:px-0" />
       <div className="flex-1 px-12 lg:px-24">
         <SpeqqAIChatBody className="h-full" />
       </div>
       <div className="px-12 lg:px-24 pb-8">
         <SpeqqAIChatComposer />
       </div>
     </section>
     ```
     (Exact spacing can evolve, but the page—not the chat component—owns it.)
3. **Inline Sheet Alignment**
   - Update `src/components/workspace/speqq-ai/speqq-ai-panel.tsx` to compose the same sections inside the sheet’s container (no duplicate headers). Ensure the panel width stays flexible per latest feedback (currently `flex-1`; revisit if PM wants a fixed width later).
4. **Clean-up**
   - Remove leftover border/padding overrides inside the chat component now that layout lives in the parent.
   - Confirm we didn’t introduce new wrappers; rely on existing shell containers wherever possible.
5. **Verification**
   - Manually test both `/ai` and inline sheet:
     - Header stretches full width.
     - Body/composer respect page-specific padding.
     - Layout remains full-height and scrollable.

Following this plan keeps us in the approved stack, enforces KISS/DRY, and makes future UI tweaks (e.g., chat transcript, streaming states, empty states) straightforward without forking components.
