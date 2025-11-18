# Roadmap Project Sheet Implementation Plan

## Overview
When clicking a project tile in the roadmap kanban view, open a side sheet displaying the project detail page for inline editing. The sheet must be wider than the default shadcn sheet to accommodate project content.

## Requirements
- Use pure shadcn/SDK components without custom wrappers (KISS/DRY principles)
- Open project detail in a side sheet when clicking kanban tiles
- Sheet must be wider than default `sm:max-w-sm` (384px)
- Keep requirements opening in new tabs (existing behavior)
- No customization of shadcn components

## Technical Approach

### Option Selected: **Pure shadcn Sheet with className Override**

Use shadcn's built-in `SheetContent` component with className override to increase width. This is the standard shadcn pattern and requires no custom wrappers.

**Width:** `sm:max-w-lg` (512px) - User specified

**Why this approach:**
- ✅ Pure shadcn - no custom code
- ✅ KISS/DRY - uses built-in className prop
- ✅ Standard pattern documented in shadcn examples
- ✅ No abstraction layers

## Implementation Steps

### 1. Add Sheet State to Roadmap Detail Page
**File:** `src/app/(workspace)/files/rm/[id]/page.tsx`

Add state management for sheet:
```typescript
const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
const [isProjectSheetOpen, setIsProjectSheetOpen] = useState(false);
```

### 2. Update handleItemClick Function
**Location:** `src/app/(workspace)/files/rm/[id]/page.tsx:223`

Modify to open sheet for projects, keep tabs for requirements:
```typescript
const handleItemClick = useCallback(
  (item: RoadmapItem) => {
    if (item.type === "project") {
      // Open in side sheet
      setSelectedProjectId(item.itemId);
      setIsProjectSheetOpen(true);
    } else if (item.type === "requirement") {
      // Keep existing tab behavior
      openTab({
        id: `requirement-${item.itemId}`,
        title: item.itemName,
        navigate: true,
      });
    }
  },
  [openTab]
);
```

### 3. Add Sheet Component to Roadmap Page
**Location:** `src/app/(workspace)/files/rm/[id]/page.tsx` (after FileListSection)

Import shadcn Sheet components and X icon:
```typescript
import { X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
```

Add Sheet markup:
```tsx
<Sheet open={isProjectSheetOpen} onOpenChange={(open) => {
  setIsProjectSheetOpen(open);
  if (!open) setSelectedProjectId(null);
}}>
  <SheetContent className="sm:max-w-lg overflow-y-auto">
    <SheetHeader>
      <div className="flex items-center justify-between">
        <SheetTitle>Project Details</SheetTitle>
        <SheetClose asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </SheetClose>
      </div>
    </SheetHeader>
    {selectedProjectId && (
      <ProjectDetailContent projectId={selectedProjectId} inSheet />
    )}
  </SheetContent>
</Sheet>
```

### 4. Extract Reusable Project Detail Component
**New File:** `src/components/projects/project-detail-content.tsx`

Extract the project detail logic from `src/app/files/p/[id]/page.tsx` into a reusable component that accepts `projectId` as a prop. This ensures DRY principles - the same component can be used in both:
- Full-page view: `/files/p/[id]`
- Sheet view: Roadmap kanban

**Component interface:**
```typescript
interface ProjectDetailContentProps {
  projectId: string;
  inSheet?: boolean; // Optional flag for sheet-specific styling
}

export function ProjectDetailContent({ projectId, inSheet }: ProjectDetailContentProps) {
  // All existing project detail logic from page.tsx
  // - State: title, body, workspaceId, teamspaceTag, requirements, isLoading, errorMessage
  // - Fetch project data from /api/projects/[id]
  // - Render RequirementEditor (title/description)
  // - Render FileListSection with requirements table
  // - Handle requirement creation via useRequirementActions
  // - Conditionally render: tab management, navigation breadcrumbs, AI panel based on inSheet flag
}
```

**Key differences when inSheet=true:**
- Skip tab management (`ensureTab`, `activateTab`)
- Skip navigation state (`setNavigationState`)
- Skip AI panel rendering (handled by parent page)
- Adjust layout classes for sheet context

### 5. Update Project Detail Page to Use New Component
**File:** `src/app/files/p/[id]/page.tsx`

Refactor to use the extracted component:
```tsx
export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  return <ProjectDetailContent projectId={projectId} />;
}
```

## File Changes Summary

### Modified Files
1. **`src/app/(workspace)/files/rm/[id]/page.tsx`**
   - Lines to modify: ~97-98 (add state), ~232-238 (update handleItemClick), ~378-398 (add Sheet)
   - Add sheet state: `selectedProjectId`, `isProjectSheetOpen`
   - Update `handleItemClick` to open sheet for projects (keep tabs for requirements)
   - Import `X` icon from lucide-react
   - Import Sheet components from `@/components/ui/sheet`: `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetClose`
   - Add `<Sheet>` component with `sm:max-w-lg overflow-y-auto` className after `</FileListSection>`
   - Implement state reset in `onOpenChange` handler
   - Add SheetClose button with X icon in header
   - Import and render `<ProjectDetailContent projectId={selectedProjectId} inSheet />` in sheet

2. **`src/app/files/p/[id]/page.tsx`**
   - Lines to refactor: 56-324 (entire component)
   - Extract logic into `ProjectDetailContent` component
   - Refactor page to use extracted component
   - Keep page-specific logic: params extraction, tab ID generation

### New Files
3. **`src/components/projects/project-detail-content.tsx`**
   - New reusable component containing all project detail logic
   - Accepts `projectId` prop
   - Optional `inSheet` prop for contextual rendering
   - Contains: RequirementEditor, FileListSection, ResourceTable, requirement handling
   - ~250-300 lines of code extracted from page.tsx

## Width Options (for reference)
- `sm:max-w-sm` (384px) - Default sheet width
- `sm:max-w-md` (448px) - Small
- **`sm:max-w-lg` (512px) - Medium** ✅ **Selected**
- `sm:max-w-xl` (576px) - Medium-large
- `sm:max-w-2xl` (672px) - Large
- `sm:max-w-4xl` (896px) - Extra large
- `sm:max-w-6xl` (1152px) - Very large
- `w-full max-w-none` - Full width

## User Flow
1. User navigates to `/files/rm/[id]` (roadmap detail page)
2. User sees kanban board with project and requirement tiles
3. User clicks a **Project** tile → Side sheet opens at 512px width with project details
4. User clicks a **Requirement** tile → New tab opens (existing behavior)
5. User can edit project inline in the sheet
6. User closes sheet (X button, Esc, or overlay click) → Returns to kanban view, sheet state resets

## Benefits
- ✅ No navigation required - inline editing in context
- ✅ Pure shadcn implementation - no custom code
- ✅ DRY - project detail logic reused via component
- ✅ KISS - simple className override for width
- ✅ Maintains existing requirement behavior (tabs)
- ✅ Better UX - stay in roadmap context while editing

## Testing Checklist
- [ ] Click project tile opens sheet at correct width (512px)
- [ ] Project details load correctly in sheet
- [ ] Can edit project title, description in sheet
- [ ] Can create/edit requirements in sheet
- [ ] Requirement rows in sheet open in new tabs (nested navigation)
- [ ] Sheet closes properly via X button and overlay click
- [ ] Requirement tiles in kanban still open in new tabs
- [ ] No visual regressions in full-page project view
- [ ] Sheet overlay and animations work correctly
- [ ] AI panel doesn't conflict with sheet

---

## Sheet Scaling Adjustments

### Problem
Content doesn't scale properly within 512px sheet width. Toolbar buttons wrap to multiple lines, and the outline sidebar takes up valuable horizontal space in the narrow sheet context.

### Current Utility Settings

**File:** `src/components/requirements/requirement-editor.tsx`

#### Line 326 - Toolbar Container
```tsx
className="flex flex-wrap items-center justify-between gap-2 bg-muted/20 px-4 py-2"
```
**Current tokens:**
- `flex` - Flexbox display
- `flex-wrap` - Allow wrapping (ISSUE: causes buttons to wrap on narrow widths)
- `items-center` - Vertical center alignment
- `justify-between` - Space between toolbar and properties trigger
- `gap-2` - 0.5rem (8px) gap between children
- `bg-muted/20` - Muted background at 20% opacity
- `px-4` - 1rem (16px) horizontal padding
- `py-2` - 0.5rem (8px) vertical padding

#### Line 327 - Toolbar Button Group Container
```tsx
className="flex flex-1 flex-wrap items-center gap-1"
```
**Current tokens:**
- `flex` - Flexbox display
- `flex-1` - Flex grow to fill available space
- `flex-wrap` - Allow wrapping (ISSUE: causes buttons to wrap)
- `items-center` - Vertical center alignment
- `gap-1` - 0.25rem (4px) gap between buttons

#### Line 343 - Individual Toolbar Buttons
```tsx
size="icon"
className="h-8 w-8"
```
**Current tokens:**
- `size="icon"` - shadcn Button size variant
- `h-8` - 2rem (32px) fixed height (ISSUE: doesn't scale for narrow contexts)
- `w-8` - 2rem (32px) fixed width (ISSUE: doesn't scale for narrow contexts)

#### Line 369 - Group Separators
```tsx
className="mx-2 hidden h-5 w-px bg-border/50 md:block"
```
**Current tokens:**
- `mx-2` - 0.5rem (8px) horizontal margin
- `hidden` - Hidden by default
- `h-5` - 1.25rem (20px) height
- `w-px` - 1px width
- `bg-border/50` - Border color at 50% opacity
- `md:block` - Show on medium screens and up (768px+)
**Status:** ✅ Already responsive - hides separators on narrow screens

#### Line 406 - Outline Sidebar
```tsx
className="border-t border-border/60 px-4 py-4 text-sm text-muted-foreground md:w-64 md:border-t-0 md:border-l"
```
**Current tokens:**
- `md:w-64` - 16rem (256px) width on medium screens and up (ISSUE: takes space in sheet context)
- `border-t` - Top border on mobile
- `border-border/60` - Border color at 60% opacity
- `px-4` - 1rem (16px) horizontal padding
- `py-4` - 1rem (16px) vertical padding
- `text-sm` - 0.875rem (14px) font size
- `text-muted-foreground` - Muted text color
- `md:border-t-0` - Remove top border on medium screens
- `md:border-l` - Add left border on medium screens

### Proposed Changes (Using Tailwind/shadcn Tokens Only)

**No custom CSS. All changes use Tailwind utilities and shadcn design tokens.**

#### 1. Add `inSheet` Prop to RequirementEditor

**File:** `src/components/requirements/requirement-editor.tsx`

Update component props interface (line 39):
```typescript
type RequirementEditorProps = {
  title: string;
  body: string;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  isSaving?: boolean;
  className?: string;
  propertiesTrigger?: ReactNode;
  showTitleInput?: boolean;
  inSheet?: boolean; // NEW PROP
};
```

Update component signature (line 60):
```typescript
export function RequirementEditor({
  title,
  body,
  onTitleChange,
  onBodyChange,
  isSaving = false,
  className,
  propertiesTrigger,
  showTitleInput = true,
  inSheet = false, // NEW DEFAULT
}: RequirementEditorProps) {
```

#### 2. Conditional Toolbar Layout (Line 326)

**Current:**
```tsx
className="flex flex-wrap items-center justify-between gap-2 bg-muted/20 px-4 py-2"
```

**Proposed:**
```tsx
className={cn(
  "flex items-center justify-between gap-2 bg-muted/20 px-4 py-2",
  inSheet ? "flex-nowrap overflow-x-auto" : "flex-wrap"
)}
```

**Tokens used:**
- Removed: `flex-wrap` (unconditional)
- Added conditional:
  - When `inSheet={true}`: `flex-nowrap` + `overflow-x-auto` (horizontal scroll instead of wrap)
  - When `inSheet={false}`: `flex-wrap` (original behavior)

#### 3. Conditional Button Group Layout (Line 327)

**Current:**
```tsx
className="flex flex-1 flex-wrap items-center gap-1"
```

**Proposed:**
```tsx
className={cn(
  "flex flex-1 items-center gap-1",
  inSheet ? "flex-nowrap" : "flex-wrap"
)}
```

**Tokens used:**
- Removed: `flex-wrap` (unconditional)
- Added conditional:
  - When `inSheet={true}`: `flex-nowrap`
  - When `inSheet={false}`: `flex-wrap`

#### 4. Responsive Button Sizing (Line 343)

**Current:**
```tsx
size="icon"
className="h-8 w-8"
```

**Proposed:**
```tsx
size="icon"
className={cn(
  "h-8 w-8",
  inSheet && "h-6 w-6"
)}
```

**Tokens used:**
- Default: `h-8 w-8` (2rem / 32px)
- When `inSheet={true}`: Override with `h-6 w-6` (1.5rem / 24px)
- Uses Tailwind's class override behavior - later classes in the string take precedence

#### 5. Hide Outline Sidebar When in Sheet (Line 405)

**Current:**
```tsx
{outlineItems.length ? (
  <aside className="border-t border-border/60 px-4 py-4 text-sm text-muted-foreground md:w-64 md:border-t-0 md:border-l">
    {/* outline content */}
  </aside>
) : null}
```

**Proposed:**
```tsx
{outlineItems.length && !inSheet ? (
  <aside className="border-t border-border/60 px-4 py-4 text-sm text-muted-foreground md:w-64 md:border-t-0 md:border-l">
    {/* outline content */}
  </aside>
) : null}
```

**Tokens used:**
- No className changes
- Conditional rendering: Only show outline when `!inSheet`
- All existing Tailwind tokens remain unchanged

#### 6. Pass `inSheet` Prop from ProjectDetailContent

**File:** `src/components/projects/project-detail-content.tsx`

Locate RequirementEditor usage and pass prop:
```tsx
<RequirementEditor
  title={title}
  body={body}
  onTitleChange={handleTitleChange}
  onBodyChange={handleBodyChange}
  isSaving={isSaving}
  propertiesTrigger={propertiesTrigger}
  inSheet={inSheet} // PASS THROUGH
/>
```

### Summary of Token Changes

| Location | Current Token | New Token | Reasoning |
|----------|--------------|-----------|-----------|
| Line 326 | `flex-wrap` | `inSheet ? "flex-nowrap overflow-x-auto" : "flex-wrap"` | Prevent wrapping in narrow sheet, enable horizontal scroll |
| Line 327 | `flex-wrap` | `inSheet ? "flex-nowrap" : "flex-wrap"` | Prevent button group wrapping in sheet |
| Line 343 | `h-8 w-8` | `cn("h-8 w-8", inSheet && "h-6 w-6")` | Smaller buttons (24px) in sheet context |
| Line 405 | Conditional render: `outlineItems.length ? ...` | `outlineItems.length && !inSheet ? ...` | Hide outline sidebar entirely in sheet |

### Tailwind Design Tokens Reference

**Spacing Scale Used:**
- `gap-1` = 0.25rem (4px)
- `gap-2` = 0.5rem (8px)
- `px-4` = 1rem (16px)
- `py-2` = 0.5rem (8px)
- `py-4` = 1rem (16px)

**Size Scale Used:**
- `h-5` = 1.25rem (20px)
- `h-6` = 1.5rem (24px) - NEW for sheet buttons
- `h-8` = 2rem (32px) - Existing button size
- `w-64` = 16rem (256px) - Outline sidebar width
- `w-px` = 1px - Separator width

**Breakpoints:**
- `md:` = 768px and up

**Color Tokens:**
- `bg-muted/20` - Muted background at 20% opacity
- `border-border/60` - Border color at 60% opacity
- `text-muted-foreground` - Muted text color

### Benefits of This Approach

- ✅ **Pure Tailwind/shadcn**: All tokens from design system
- ✅ **No custom CSS**: No inline styles or custom classes
- ✅ **Responsive**: Uses conditional rendering and Tailwind's class override
- ✅ **KISS**: Simple prop-based conditional logic
- ✅ **DRY**: Same component works in both contexts
- ✅ **Maintainable**: All tokens documented and sourced from design system

---

## Summary

This implementation follows pure shadcn/SDK patterns with no customization:
- ✅ Uses built-in `className` prop for width override
- ✅ Extracts reusable component for DRY
- ✅ No custom wrappers or abstractions
- ✅ KISS approach - simple and maintainable

**Estimated LOC Changes:**
- Extract component: ~250 lines to new file
- Roadmap page: +40 lines (state, handler, Sheet component)
- Project page: ~250 lines removed, +3 lines (use extracted component)
- **Net change: ~+40 lines total**

**Timeline:**
- Step 1-3 (Sheet basics): 10 minutes
- Step 4 (Extract component): 20 minutes
- Step 5 (Refactor page): 5 minutes
- Testing: 10 minutes
- **Total: ~45 minutes**
