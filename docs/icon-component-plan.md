# Reusable Icon Component Plan - Pure shadcn/UI Approach

**Date:** 2025-11-07 (Revised v2)
**Status:** Planning - No Code Changes Yet
**Objective:** Create reusable icon component using **pure shadcn/UI patterns** with KISS & DRY principles

---

## Problem Statement

Currently, icons in buttons throughout the app are implemented with inline repetitive patterns:

```tsx
// Current approach - repeated everywhere:
<div className={cn("flex h-4 w-4 items-center justify-center rounded", color)}>
  <Icon className="h-2.5 w-2.5 text-white" aria-hidden="true" />
</div>
```

**Issues:**
1. **Violates DRY** - Same wrapper pattern copy-pasted
2. **Not using shadcn patterns** - Should use `cva` like Badge/Button do
3. **No variant system** - Different contexts need different visual styles
4. **Hardcoded colors** - Should use design tokens

---

## Visual Requirements (from UI Reference)

### Two Main Visual Styles:

#### 1. **Ghost Style** (Image 1 - Envelope Icon)
- No background
- Icon only, subtle appearance
- Uses muted foreground color
- Minimal visual weight

#### 2. **Color Style** (Image 2 - Purple Document Icon)
- Solid colored background (rounded square)
- White icon on colored background
- High contrast, bold appearance
- More visual prominence

---

## Proposed Solution - Pure shadcn Pattern

### Component: `ProjectIcon` (following shadcn conventions)

**File:** `src/components/ui/project-icon.tsx`

**Key Insight:** Use the **exact same pattern** as shadcn's `Badge` and `Button`:
- ✅ Use `cva` (class-variance-authority) for variants
- ✅ Use `VariantProps` type for prop types
- ✅ Follow shadcn naming: `variant`, `size`, `className`
- ✅ Use design tokens from Tailwind (no hardcoded colors)
- ✅ Support `asChild` pattern (Radix Slot)

---

## Component Architecture (shadcn Pattern)

### Variants System

#### 1. **`variant` prop** - Visual style (Ghost vs Color)

```typescript
variant: {
  // Ghost variants (no background, subtle)
  ghost: "text-muted-foreground",                                    // Default ghost
  "ghost-muted": "text-muted-foreground/60",                        // Even more subtle

  // Color variants (solid background, bold)
  default: "bg-primary text-primary-foreground",                    // Primary color
  requirement: "bg-indigo-500 text-white",                          // Indigo (requirements)
  roadmap: "bg-violet-500 text-white",                              // Violet (roadmaps)
  initiative: "bg-emerald-500 text-white",                          // Emerald (initiatives)
  launch: "bg-amber-500 text-white",                                // Amber (launches)

  // Context-based color variants (themeable)
  accent: "bg-accent text-accent-foreground",                       // Accent color
  secondary: "bg-secondary text-secondary-foreground",              // Secondary color
  muted: "bg-muted text-muted-foreground",                         // Muted color
}
```

**Visual Style Mapping:**
- `ghost` / `ghost-muted` = Image 1 style (envelope icon - no background)
- `default` / `requirement` / `roadmap` / etc. = Image 2 style (purple document - colored background)

#### 2. **`size` prop** - Icon dimensions

```typescript
size: {
  sm: "size-4 [&>svg]:size-2.5",     // Small icons (quick actions)
  default: "size-5 [&>svg]:size-3",  // Default size (most common)
  md: "size-5 [&>svg]:size-3",       // Alias for default
  lg: "size-6 [&>svg]:size-3.5",     // Large icons (sidebar)
  xl: "size-8 [&>svg]:size-4",       // Extra large (featured)
}
```

#### 3. **`type` prop** - Project type (which icon to render)

```typescript
type ProjectIconType = "requirement" | "roadmap" | "initiative" | "launch";
```

**Note:** `type` determines which Lucide icon to render, NOT the color

---

## Component Props Interface

```typescript
// Pure shadcn pattern - exactly like Badge/Button
type ProjectIconProps = React.ComponentProps<"div"> &
  VariantProps<typeof projectIconVariants> & {
    type: ProjectIconType;     // Which icon to show
    asChild?: boolean;          // Radix Slot pattern
  }
```

**Props:**
- `type`: "requirement" | "roadmap" | "initiative" | "launch" (required)
- `variant`: "ghost" | "default" | "requirement" | "roadmap" | etc. (optional, default: "default")
- `size`: "sm" | "default" | "md" | "lg" | "xl" (optional, default: "default")
- `className`: string (optional, for overrides)
- `asChild`: boolean (optional, Radix Slot support)
- ...all standard div props (onClick, aria-label, etc.)

---

## Usage Examples

### Example 1: Ghost style (like Image 1 - envelope icon)
```tsx
<ProjectIcon type="requirement" variant="ghost" />
```
**Result:** Icon only, no background, subtle muted color

### Example 2: Color style (like Image 2 - purple document)
```tsx
<ProjectIcon type="requirement" variant="requirement" />
```
**Result:** White icon on indigo background, rounded square

### Example 3: Sidebar with ghost style
```tsx
<ProjectIcon type="roadmap" variant="ghost" size="lg" />
```
**Result:** Large ghost icon for sidebar navigation

### Example 4: Tab with colored icon
```tsx
<ProjectIcon type="initiative" variant="initiative" size="sm" />
```
**Result:** Small colored icon for tab headers

### Example 5: List item with ghost icon
```tsx
<ProjectIcon type="launch" variant="ghost-muted" size="default" />
```
**Result:** Subtle ghost icon for list items

### Example 6: Using with Button (composition)
```tsx
<Button variant="outline" size="sm">
  <ProjectIcon type="requirement" variant="requirement" size="sm" />
  <span>Requirements</span>
</Button>
```
**Result:** Colored icon inside button (like Home page quick actions)

---

## Technical Implementation Details

### 1. Use `cva` for variants (pure shadcn pattern)

```typescript
import { cva, type VariantProps } from "class-variance-authority";

const projectIconVariants = cva(
  // Base classes (always applied)
  "inline-flex items-center justify-center rounded shrink-0 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        // Ghost variants (no background)
        ghost: "text-muted-foreground",
        "ghost-muted": "text-muted-foreground/60",

        // Color variants (solid background)
        default: "bg-primary text-primary-foreground",
        requirement: "bg-indigo-500 text-white",
        roadmap: "bg-violet-500 text-white",
        initiative: "bg-emerald-500 text-white",
        launch: "bg-amber-500 text-white",

        // Themeable color variants
        accent: "bg-accent text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        muted: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "size-4 [&>svg]:size-2.5",
        default: "size-5 [&>svg]:size-3",
        md: "size-5 [&>svg]:size-3",
        lg: "size-6 [&>svg]:size-3.5",
        xl: "size-8 [&>svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

**Key shadcn patterns used:**
- `[&>svg]:size-3` - shadcn's SVG size targeting pattern (from Button)
- `shrink-0` - prevent flex shrinking (from Button/Badge)
- `inline-flex items-center justify-center` - centering pattern (from Badge)
- Design token colors: `bg-primary`, `text-muted-foreground`, etc.
- Opacity modifiers: `/60` for ghost-muted variant

### 2. Icon mapping (from existing data)

```typescript
import { itemTypeIcons } from "@/data/pinned-items";

// This object already exists! Just import it.
// No custom code needed.
```

### 3. Component implementation (pure shadcn pattern)

```typescript
function ProjectIcon({
  type,
  variant,
  size,
  className,
  asChild = false,
  ...props
}: ProjectIconProps) {
  const Comp = asChild ? Slot : "div";
  const Icon = itemTypeIcons[type];

  return (
    <Comp
      data-slot="project-icon"
      className={cn(projectIconVariants({ variant, size }), className)}
      aria-hidden="true"
      {...props}
    >
      <Icon />
    </Comp>
  );
}
```

**This is exactly how Badge/Button work!**

---

## Visual Style Guide

### When to use Ghost vs Color:

| Context | Variant | Reasoning |
|---------|---------|-----------|
| **Sidebar navigation** | `ghost` | Subtle, doesn't compete with text |
| **Tab headers (inactive)** | `ghost-muted` | Even more subtle for inactive state |
| **Quick action buttons** | `requirement`/`roadmap`/etc. | Bold, colorful, draws attention |
| **Filter dropdowns** | `requirement`/`roadmap`/etc. | Color-coded for quick scanning |
| **List items (subtle)** | `ghost` | Minimal, focuses on content |
| **List items (prominent)** | `requirement`/`roadmap`/etc. | Type identification |
| **Inside buttons** | `requirement`/`roadmap`/etc. | Matches button importance |

---

## Color Token Strategy

### Approach: Both Type-Specific AND Themeable

**Type-Specific Colors** (maintains current design):
- `variant="requirement"` → `bg-indigo-500` (consistent indigo for all requirements)
- `variant="roadmap"` → `bg-violet-500` (consistent violet for all roadmaps)
- `variant="initiative"` → `bg-emerald-500` (consistent emerald for all initiatives)
- `variant="launch"` → `bg-amber-500` (consistent amber for all launches)

**Themeable Colors** (flexible for contexts):
- `variant="default"` → `bg-primary` (adapts to theme)
- `variant="accent"` → `bg-accent` (adapts to theme)
- `variant="secondary"` → `bg-secondary` (adapts to theme)

**Ghost Styles** (always subtle):
- `variant="ghost"` → `text-muted-foreground` (no background)
- `variant="ghost-muted"` → `text-muted-foreground/60` (even more subtle)

**Benefits:**
- ✅ Preserves current color associations (requirement=indigo)
- ✅ Provides themeable options when needed
- ✅ Supports both bold (color) and subtle (ghost) styles

---

## Implementation Steps (When Ready to Code)

### Step 1: Create the component
**File:** `src/components/ui/project-icon.tsx`

**What to import:**
- `cva`, `VariantProps` from `class-variance-authority`
- `cn` from `@/lib/utils`
- `Slot` from `@radix-ui/react-slot`
- `itemTypeIcons` from `@/data/pinned-items`
- Icon types from `lucide-react` (for TypeScript only)

**What to export:**
- `ProjectIcon` component
- `projectIconVariants` (for composability - shadcn pattern)

### Step 2: Update Home page
**File:** `src/app/(workspace)/home/page.tsx`

**Replace lines 216-218 (Quick actions - colored icons):**
```tsx
// Before:
<div className={cn("flex h-4 w-4 items-center justify-center rounded", color)}>
  <Icon className="h-2.5 w-2.5 text-white" aria-hidden="true" />
</div>

// After:
<ProjectIcon type={value} variant={value} size="sm" />
```

**Replace lines 245-247 (Filter menu - colored icons):**
```tsx
// Before:
<div className={cn("flex h-5 w-5 items-center justify-center rounded", color)}>
  <Icon className="h-3 w-3 text-white" aria-hidden="true" />
</div>

// After:
<ProjectIcon type={label.toLowerCase()} variant={label.toLowerCase()} size="default" />
```

### Step 3: Find other usages
**Search for patterns:**
- Colored icons in buttons/badges
- Ghost icons in sidebars/tabs
- Replace with `<ProjectIcon>`

### Step 4: Export from index (optional)
**File:** `src/components/ui/index.ts`
```typescript
export { ProjectIcon, projectIconVariants } from "./project-icon";
```

---

## Benefits of Pure shadcn Approach

### 1. **100% shadcn Pattern**
- ✅ Uses `cva` like Badge/Button
- ✅ Uses `VariantProps` for type safety
- ✅ Supports `asChild` pattern
- ✅ Follows shadcn naming conventions
- ✅ Uses design tokens

### 2. **No Custom Code**
- ✅ Just imports and SDK primitives
- ✅ No helper functions
- ✅ No custom logic
- ✅ Pure composition

### 3. **Supports Both Visual Styles**
- ✅ Ghost variants for subtle appearance (Image 1 style)
- ✅ Color variants for bold appearance (Image 2 style)
- ✅ Easy to switch between styles via `variant` prop

### 4. **Flexible & Composable**
- Variants for different contexts (ghost, colored, themeable)
- Works with other shadcn components (Button, Badge, etc.)
- Extensible via `className` prop
- Type-safe via TypeScript

### 5. **Themeable**
- Ghost variants use `text-muted-foreground` (adapts to theme)
- Colored variants have both fixed (indigo) and themeable (primary) options
- Automatically adapts to light/dark mode

---

## Comparison: Current vs. Proposed

### Current (Inline)
```tsx
// Colored icon (Image 2 style)
<div className={cn("flex h-4 w-4 items-center justify-center rounded", "bg-indigo-500")}>
  <SquareChartGantt className="h-2.5 w-2.5 text-white" />
</div>

// Ghost icon (Image 1 style) - would need different code
<SquareChartGantt className="h-4 w-4 text-muted-foreground" />
```

**Issues:**
- ❌ Two different patterns for two styles
- ❌ Repeated wrapper code
- ❌ Hardcoded sizes
- ❌ Not composable

### Proposed (shadcn Component)
```tsx
// Colored icon (Image 2 style)
<ProjectIcon type="requirement" variant="requirement" size="sm" />

// Ghost icon (Image 1 style)
<ProjectIcon type="requirement" variant="ghost" size="sm" />
```

**Benefits:**
- ✅ Same component for both styles
- ✅ DRY - one component
- ✅ Token-based sizes
- ✅ Composable with Button/Badge
- ✅ Variants for all contexts

---

## Real-World Usage Examples

### Home Page Quick Actions (Current Usage)
```tsx
{quickActions.map(({ label, value, onClick, disabled }) => (
  <Button
    key={label}
    variant="outline"
    size="sm"
    onClick={onClick}
    disabled={disabled}
  >
    <ProjectIcon type={value} variant={value} size="sm" />
    <span>{label}</span>
  </Button>
))}
```

### Filter Dropdown Menu (Current Usage)
```tsx
{homeFilters.map(({ label, icon, count }) => (
  <DropdownMenuItem key={label} className="gap-2">
    <ProjectIcon
      type={label.toLowerCase()}
      variant={label === "All" ? "default" : label.toLowerCase()}
      size="default"
    />
    <span>{label}</span>
    <Badge variant="secondary">{count}</Badge>
  </DropdownMenuItem>
))}
```

### Sidebar Navigation (Ghost Style)
```tsx
<SidebarMenuItem>
  <SidebarMenuButton>
    <ProjectIcon type="requirement" variant="ghost" size="lg" />
    <span>Requirements</span>
  </SidebarMenuButton>
</SidebarMenuItem>
```

### Tab Headers (Ghost Muted Style)
```tsx
<TabsList>
  <TabsTrigger value="requirements">
    <ProjectIcon type="requirement" variant="ghost-muted" size="sm" />
    Requirements
  </TabsTrigger>
</TabsList>
```

---

## Variant Reference Table

| Variant | Visual Style | Background | Text Color | Use Case |
|---------|-------------|------------|------------|----------|
| `ghost` | Subtle icon only | None | `text-muted-foreground` | Sidebar, tabs (inactive) |
| `ghost-muted` | Very subtle icon | None | `text-muted-foreground/60` | Tabs (inactive), subtle lists |
| `default` | Colored background | `bg-primary` | `text-primary-foreground` | General purpose colored icon |
| `requirement` | Indigo background | `bg-indigo-500` | `text-white` | Requirements (type-specific) |
| `roadmap` | Violet background | `bg-violet-500` | `text-white` | Roadmaps (type-specific) |
| `initiative` | Emerald background | `bg-emerald-500` | `text-white` | Initiatives (type-specific) |
| `launch` | Amber background | `bg-amber-500` | `text-white` | Launches (type-specific) |
| `accent` | Accent background | `bg-accent` | `text-accent-foreground` | Themeable accent |
| `secondary` | Secondary background | `bg-secondary` | `text-secondary-foreground` | Themeable secondary |
| `muted` | Muted background | `bg-muted` | `text-muted-foreground` | Themeable muted |

---

## Open Questions / Decisions Needed

### 1. Default variant behavior
**Question:** Should default variant be `"default"` (colored) or `"ghost"` (subtle)?

**Recommendation:** Keep `"default"` as colored (matches Image 2 - more prominent by default)

### 2. Additional ghost variants?
**Question:** Do we need more ghost variants (e.g., `ghost-accent`, `ghost-primary`)?

**Current proposal:** Just `ghost` and `ghost-muted` covers most cases

### 3. Additional sizes?
**Question:** Do we need `xs` size?

**Current proposal:** `sm`, `default/md`, `lg`, `xl` covers all use cases

---

## Migration Path

### Phase 1: Create component (pure shadcn pattern)
- Use `cva` for variants
- Follow Badge/Button structure exactly
- Support both ghost and color styles

### Phase 2: Update Home page
- Replace colored icons (quick actions, filters)
- Use type-specific color variants

### Phase 3: Find other usages
- Search for both colored and ghost icon patterns
- Replace all instances with `<ProjectIcon>`

### Phase 4: Update sidebars/tabs
- Use ghost variants for subtle contexts
- Use colored variants for prominent contexts

---

## Next Steps

1. ✅ **Approved visual styles** - Ghost (Image 1) and Color (Image 2)
2. **Approve variant names** - ghost, ghost-muted, requirement, roadmap, etc.
3. **Implement component** (when ready to code)
4. **Test both styles** (ensure ghost and color variants look correct)
5. **Replace all instances** (DRY refactor)

---

## Notes

- This follows **exact shadcn patterns** from Badge/Button
- Zero custom code - pure SDK + existing shadcn utilities
- Supports **both visual styles** from UI reference images
- Fully type-safe with `VariantProps`
- Composable with all shadcn components
- Theme-aware (ghost uses design tokens, colors can too)
- Estimated time: 20-25 minutes (includes testing)
