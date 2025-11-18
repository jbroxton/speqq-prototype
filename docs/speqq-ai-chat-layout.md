# Speqq AI Chat Layout Refactor Plan

## Background
Speqq AI has two entry points: the `/ai` tab (full-page chat) and inline panels on project/requirement pages. We recently built a shared `SpeqqAIChat` component that combines the header, message area, and composer using shadcn primitives. However, the current implementation hardcodes layout (padding, borders, widths) inside the component, making it hard for each surface to control spacing independently. This plan documents the current state, issues, and desired future state so any engineer can continue the work.

## Current State
- `SpeqqAIChat` renders:
  - Header (title input + reset/settings buttons)
  - Message area with quick actions
  - Composer form
  inside a single flex container.
- The `/ai` page drops `SpeqqAIChat` directly inside a flex section with responsive padding, but the header + body + composer all share the same padding/borders defined inside the component.
- Inline panels (`SpeqqAIPanel`) reuse the same component but wrap it in a fixed-width sidebar.
- Because the chat component owns its interior spacing, headers can’t stretch edge-to-edge while the body/composer have different widths.

## Problem
- **Layout coupling**: The header, message area, and composer share the same `px-6` padding defined inside `SpeqqAIChat`, so the `/ai` tab can’t provide a full-width header while maintaining narrower body/composer sections.
- **Border overrides**: We were fighting shadcn `Card` defaults; even after removing `Card`, the component still controls all spacing, making it hard to adapt per surface.
- **Responsiveness**: The `/ai` tab needs different horizontal padding than the inline panel. With the current monolith, every change affects both surfaces.

## Goal / Future State
- Split the chat interface into three reusable sections:
  1. **Header** – title input + toolbar
  2. **Body** – scrollable message list + quick actions
  3. **Composer** – existing form (select, textarea, toolbar)
- Each section remains a simple wrapper using shadcn primitives (no custom containers).
- Export the sections individually plus a `SpeqqAIChat` shell that renders all three for convenience.
- `/ai` page controls layout by placing the header across the full width and constraining the body/composer with responsive padding.
- Inline panels can reuse the same sections but wrap them in a fixed-width column, optionally hiding certain actions.

## Tasks Overview
1. Refactor `src/components/workspace/speqq-ai/chat-interface.tsx` so the header/body/composer are separate components.
2. Update `/ai` page to compose those pieces with responsive padding (header full width, body/composer centered at max width).
3. Update `SpeqqAIPanel` to render the same pieces inside a fixed-width sidebar without extra headers.
4. Verify both surfaces still use only shadcn primitives and pass lint.

Once complete, layout decisions live at the page/panel level, keeping the shared components simple, DRY, and easy to integrate with future SDK work.
