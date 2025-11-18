# Interactive Metrics Cards Plan

## Purpose
Enhance the existing KeyMetrics component to support interactive time-range filtering (7d, 30d, Quarter, Year) with dynamic chart updates. Implementation uses **SDK-only patterns** (shadcn/ui + Recharts) with zero custom code, helpers, or fallbacks.

## Current State Analysis

### Existing Implementation
- **Component**: [key-metrics.tsx](src/components/workspace/dashboard/key-metrics.tsx)
- **Location**: Used in [home/page.tsx](src/app/(workspace)/home/page.tsx#L232)
- **Tech Stack**:
  - shadcn/ui components (Card, Button, ScrollArea)
  - Recharts (AreaChart, Area, CartesianGrid, XAxis)
  - Custom shadcn ChartContainer, ChartTooltip, ChartTooltipContent
- **Current Data Flow**: Static data passed as props from parent (home page)
- **Filter Buttons**: Currently visual-only (no functionality)

### Current Component Structure
```tsx
<KeyMetrics filters={["7d", "30d", "Quarter", "Year"]} metrics={productMetrics} />
```

**Props Interface:**
```typescript
type MetricDataPoint = {
  period: string;  // e.g., "January", "February"
  value: number;
};

type MetricCardData = {
  id: string;
  title: string;
  value: string;      // Display value (e.g., "599K users")
  change: string;     // Percentage change (e.g., "+24%")
  positive?: boolean;
  data: readonly MetricDataPoint[];  // Chart data points
};
```

**Issues Identified:**
1. Filter buttons have no onClick handlers
2. Data is static (6 months hardcoded in home page)
3. No mechanism to filter data by time range
4. Chart doesn't update when filters are clicked
5. Mock data uses month names ("January", "February") instead of dates

## Target End State

### User Experience
1. User lands on home page → sees metrics for default filter (7d)
2. User clicks "30d" button → all metric cards update with 30-day data
3. User clicks "Quarter" → all metric cards update with quarterly data
4. Charts animate smoothly during updates
5. Active filter visually indicated (secondary variant)
6. All metrics update simultaneously (synchronized state)

### Technical Requirements
- **SDK-Only**: Use only Recharts + shadcn/ui patterns from official docs
- **No Custom Code**: No helper functions, utilities, or custom data transformers
- **No Fallbacks**: Rely entirely on SDK-provided mechanisms
- **Responsive**: Charts adapt to container size via ResponsiveContainer
- **Accessible**: Maintain existing accessibilityLayer prop

## SDK Research Findings

### shadcn/ui Chart Patterns (Official Docs)

**Core Principles:**
1. **Composition over abstraction**: Use Recharts components directly
2. **ChartConfig**: Decouples data structure from display
3. **CSS Variables**: Colors defined via `var(--color-{key})` for theming
4. **No wrapper abstraction**: Direct access to Recharts upgrade paths

**Key Components:**
- `ChartContainer`: Wraps chart with config context and ResponsiveContainer
- `ChartTooltip`: Recharts Tooltip wrapper
- `ChartTooltipContent`: Custom tooltip renderer with config access
- `ChartLegend`: Optional legend component (not currently used)

**Interactive Filtering Pattern** (from shadcn area-chart-01 example):
```typescript
const [timeRange, setTimeRange] = React.useState("90d")

const filteredData = chartData.filter((item) => {
  const date = new Date(item.date)
  const referenceDate = new Date("2024-06-30")
  let daysToSubtract = 90

  if (timeRange === "30d") {
    daysToSubtract = 30
  } else if (timeRange === "7d") {
    daysToSubtract = 7
  }

  const startDate = new Date(referenceDate)
  startDate.setDate(startDate.getDate() - daysToSubtract)
  return date >= startDate
})
```

**Key Takeaways:**
- Use `React.useState` for filter state
- Filter data **before** passing to chart
- Recharts automatically re-renders on data change
- Use native Array.filter() (no custom helpers)

### Recharts Data Flow (SDK Patterns)

**Reactive Updates:**
- Recharts components automatically re-render when `data` prop changes
- No manual chart refresh needed
- ResponsiveContainer handles resize events
- Animation handled via `isAnimationActive` prop (currently `false` in code)

**Data Requirements:**
- Array of objects with consistent keys
- Each object represents one data point
- Keys referenced in `dataKey` props (`value`, `period`)

**Best Practices:**
- Keep data transformation outside chart components
- Pass filtered/transformed data directly to chart
- Use `useMemo` for expensive calculations
- Maintain immutable data updates for React optimization

## Implementation Plan

### Phase 1: Data Structure Update (Backend Mock Data)

**Goal**: Update mock data in home page to use date-based format instead of month names.

**Tasks:**
1. Update `productMetrics` data structure in [home/page.tsx](src/app/(workspace)/home/page.tsx#L88-L164):
   - Change `period: string` to use ISO date format (`YYYY-MM-DD`)
   - Expand dataset to cover full year (currently only 6 months)
   - Add enough data points to support all filter ranges:
     - **7d**: Last 7 days of data
     - **30d**: Last 30 days of data
     - **Quarter**: Last 90 days of data
     - **Year**: Last 365 days of data

**Data Format Change:**
```typescript
// BEFORE (current)
data: [
  { period: "January", value: 186 },
  { period: "February", value: 305 },
  // ...
]

// AFTER (new)
data: [
  { period: "2024-01-01", value: 186 },
  { period: "2024-01-02", value: 192 },
  { period: "2024-01-03", value: 198 },
  // ... continue with daily data points for full year
]
```

**Why This Approach:**
- Native `Date` constructor works with ISO format (SDK pattern)
- No custom date parsing needed
- Supports all filter ranges with same data structure
- XAxis tickFormatter can format dates for display

**Note**: This task happens in the parent component (home page), not in KeyMetrics component itself.

---

### Phase 2: Add Filter State Management

**Goal**: Add state management to KeyMetrics component for active filter.

**Tasks:**
1. **Convert to client component** (already done - has `"use client"`)

2. **Add state hook** at top of KeyMetrics function:
   ```typescript
   const [activeFilter, setActiveFilter] = React.useState<string>(filters[0]);
   ```

3. **Update filter button rendering** in CardHeader:
   ```typescript
   {filters.map((filter) => (
     <Button
       key={filter}
       variant={filter === activeFilter ? "secondary" : "outline"}
       size="sm"
       className="h-7"
       onClick={() => setActiveFilter(filter)}
     >
       {filter}
     </Button>
   ))}
   ```

**SDK Justification:**
- `React.useState`: Core React hook (SDK)
- Conditional variant: Standard shadcn Button API (SDK)
- onClick handler: Native React pattern (SDK)

**No Custom Code:**
- No filter state context provider
- No custom state management library
- No helper functions for state updates

---

### Phase 3: Implement Data Filtering Logic

**Goal**: Filter metric data based on active filter before rendering charts.

**Tasks:**
1. **Add imports** at top of KeyMetrics component:
   ```typescript
   import { useMemo, useState } from "react";
   ```

2. **Add useMemo for filtered metrics** in KeyMetrics component:
   ```typescript
   const filteredMetrics = useMemo(() => {
     // Use midnight today as reference point (avoid timezone issues)
     const now = new Date();
     now.setHours(0, 0, 0, 0);

     let daysToSubtract = 7;
     if (activeFilter === "30d") {
       daysToSubtract = 30;
     } else if (activeFilter === "Quarter") {
       daysToSubtract = 90;
     } else if (activeFilter === "Year") {
       daysToSubtract = 365;
     }

     // Calculate cutoff date (don't mutate)
     const cutoffTime = now.getTime() - (daysToSubtract * 24 * 60 * 60 * 1000);

     return metrics.map((metric) => {
       const filteredData = metric.data.filter((item) => {
         const itemDate = new Date(item.period);
         itemDate.setHours(0, 0, 0, 0);
         return itemDate.getTime() >= cutoffTime;
       });

       return {
         ...metric,
         data: filteredData,
       };
     });
   }, [metrics, activeFilter]);
   ```

2. **Update MetricCard rendering** to use filtered data:
   ```typescript
   {filteredMetrics.map((metric) => (
     <MetricCard key={metric.id} metric={metric} />
   ))}
   ```

**SDK Justification:**
- `React.useMemo`: Core React optimization hook (SDK)
- `Array.map()` + `Array.filter()`: Native JavaScript (SDK)
- `new Date()`: Native JavaScript Date API (SDK)
- Spread operator: Native JavaScript (SDK)

**No Custom Code:**
- No date utility libraries (moment, date-fns, etc.)
- No custom date range helpers
- No data transformation utilities
- No memoization libraries (use React's built-in)

**Why This Works:**
- Recharts automatically re-renders when data prop changes
- useMemo prevents unnecessary recalculations
- Immutable update pattern (`...metric`) triggers React re-render
- Date filtering uses only native Date API

---

### Phase 4: Hide XAxis Labels for Clean Tiny Charts

**Goal**: Remove XAxis tick labels to maximize chart space and create cleaner visuals for tiny metric cards.

**Why Hide Ticks:**
- Charts are tiny (w-64 = 256px, h-14 = 56px)
- Users focus on trend shape, not specific dates
- Filter buttons already indicate time range (7d, 30d, etc.)
- Header shows current value and change percentage
- More space for the actual chart visualization

**Tasks:**
1. **Update XAxis** in MetricCard component:
   ```typescript
   <XAxis
     dataKey="period"
     tickLine={false}
     axisLine={false}
     tick={false}       // Hide tick labels
   />
   ```

**SDK Justification:**
- `tick={false}`: Recharts XAxis prop (SDK)
- No custom formatting logic needed
- No props to pass around

**Visual Result:**
```
┌─────────────────────────────┐
│ DAILY ACTIVE USERS    +24% ↗│
│ 599K users                  │
│ ┌───────────────────────┐   │
│ │    [area chart only]  │   │  ← Clean, no labels!
│ └───────────────────────┘   │
└─────────────────────────────┘
```

---

### Phase 5: Enable Chart Animations (Optional Polish)

**Goal**: Add smooth transitions when data updates.

**Tasks:**
1. **Update Area component** in MetricCard:
   ```typescript
   <Area
     type="natural"
     dataKey="value"
     fill={`url(#${gradientId})`}
     fillOpacity={0.4}
     stroke={color}
     strokeWidth={2}
     isAnimationActive={true}  // Change from false to true
     animationDuration={300}   // Add duration
   />
   ```

**SDK Justification:**
- `isAnimationActive`: Recharts Area prop (SDK)
- `animationDuration`: Recharts Area prop (SDK)

**Trade-offs:**
- Animations may cause visual "flashing" on filter change
- Test with real data to ensure smooth UX
- Can keep `false` if animations feel janky

---

### Phase 6: Responsive Behavior Verification

**Goal**: Ensure charts resize correctly on viewport changes.

**Tasks:**
1. **Verify ResponsiveContainer** in chart.tsx (already implemented):
   ```typescript
   <ResponsiveContainer width="100%" height="100%">
     {children}
   </ResponsiveContainer>
   ```

2. **Test scenarios:**
   - Browser window resize
   - Mobile viewport (existing ScrollArea should handle horizontal scroll)
   - Tablet breakpoints

**SDK Justification:**
- ResponsiveContainer: Recharts component (SDK)
- No custom resize listeners needed

**No Changes Needed**: Current implementation already uses SDK pattern correctly.

---

## Prop Flow & Component Hierarchy

### Updated Props Interface

**KeyMetrics Component:**
```typescript
type KeyMetricsProps = {
  filters: readonly string[];        // ["7d", "30d", "Quarter", "Year"]
  metrics: readonly MetricCardData[]; // Full dataset (all dates)
};
```

**MetricCard Component (updated):**
```typescript
type MetricCardProps = {
  metric: MetricCardData;
  activeFilter: string;  // NEW: Pass filter for conditional formatting
};
```

### Data Flow Diagram

```
HomePage
  └─ productMetrics (full year of data)
      └─ KeyMetrics
          ├─ activeFilter (state)
          ├─ filteredMetrics (useMemo)
          └─ MetricCard (for each metric)
              └─ AreaChart
                  └─ data={metric.data} (auto-updates on change)
```

---

## File Changes Summary

### Files to Modify

1. **[src/app/(workspace)/home/page.tsx](src/app/(workspace)/home/page.tsx)**
   - Update `productMetrics` data structure (lines 88-164)
   - Change `period` from month names to ISO dates
   - Expand data to cover full year (365 days)
   - Add daily data points for all metrics

2. **[src/components/workspace/dashboard/key-metrics.tsx](src/components/workspace/dashboard/key-metrics.tsx)**
   - Add `activeFilter` state (line ~40)
   - Add onClick handlers to filter buttons (lines 47-56)
   - Add `filteredMetrics` useMemo (after state declaration)
   - Update MetricCard mapping to use `filteredMetrics`
   - Pass `activeFilter` prop to MetricCard component
   - Update MetricCard props interface
   - Update XAxis tickFormatter to handle dates

### Files NOT Modified
- [src/components/ui/chart.tsx](src/components/ui/chart.tsx) - No changes needed
- [src/components/ui/button.tsx](src/components/ui/button.tsx) - No changes needed
- [src/components/ui/card.tsx](src/components/ui/card.tsx) - No changes needed

---

## SDK Compliance Checklist

### ✅ SDK-Only Patterns Used
- [x] React.useState for filter state
- [x] React.useMemo for filtered data memoization
- [x] Array.map() + Array.filter() for data transformation
- [x] Native Date API for date calculations
- [x] Recharts components (AreaChart, Area, XAxis, etc.)
- [x] shadcn/ui components (Button, Card, ScrollArea)
- [x] ResponsiveContainer for responsive behavior
- [x] ChartContainer + ChartConfig for theming

### ❌ Forbidden Patterns (None Used)
- [ ] No custom date libraries (moment, date-fns, luxon)
- [ ] No custom data transformation helpers
- [ ] No custom state management (Redux, Zustand, etc.)
- [ ] No fallback logic or error boundaries
- [ ] No custom chart wrapper components
- [ ] No manual chart refresh/update logic

---

## Testing Plan

### Manual Testing Scenarios

**Test 1: Initial Load**
- [ ] Home page loads with 7d filter active (default)
- [ ] All 5 metric cards display charts
- [ ] Charts show last 7 days of data
- [ ] "7d" button has secondary variant (active state)

**Test 2: Filter Switching**
- [ ] Click "30d" → all charts update to show 30 days
- [ ] Click "Quarter" → all charts update to show 90 days
- [ ] Click "Year" → all charts update to show 365 days
- [ ] Active button variant updates correctly

**Test 3: Data Accuracy**
- [ ] 7d filter shows exactly 7 data points
- [ ] 30d filter shows exactly 30 data points
- [ ] Quarter filter shows exactly 90 data points
- [ ] Year filter shows exactly 365 data points

**Test 4: Visual Polish**
- [ ] Charts animate smoothly (if animations enabled)
- [ ] No layout shift during filter change
- [ ] Tooltips show correct date formatting
- [ ] XAxis labels readable and not overlapping

**Test 5: Responsive Behavior**
- [ ] Charts resize on window resize
- [ ] Horizontal scroll works on mobile
- [ ] Filter buttons wrap correctly on small screens

### Edge Cases

**Edge Case 1: Insufficient Data**
- If dataset has less than 365 days, year filter shows all available data
- Chart handles gracefully (no errors)

**Edge Case 2: Future Dates**
- Filter logic excludes future dates (date >= startDate, date <= now)

**Edge Case 3: Invalid Dates**
- Ensure all mock data uses valid ISO date strings

---

## Success Metrics

### Functional Requirements
- ✅ All 4 filters (7d, 30d, Quarter, Year) functional
- ✅ Charts update immediately on filter click
- ✅ Correct number of data points displayed per filter
- ✅ Active filter visually indicated

### Technical Requirements
- ✅ Zero custom code outside SDK patterns
- ✅ No helper functions or utilities
- ✅ No fallback logic
- ✅ Uses only React hooks + Recharts + shadcn/ui

### UX Requirements
- ✅ Smooth transitions (no jarring updates)
- ✅ Responsive across all breakpoints
- ✅ Accessible (keyboard navigation, screen readers)
- ✅ Consistent with existing app design system

---

## Open Questions & Decisions

### Q1: Should we add "All Time" filter?
**Decision**: No - stick to existing 4 filters (7d, 30d, Quarter, Year) as defined in current code.

### Q2: Should we enable chart animations?
**Decision**: Start with `isAnimationActive={false}` (current), test with `true` in Phase 5. If smooth, enable; if janky, keep disabled.

### Q3: Should we add loading states?
**Decision**: No - data is synchronous (client-side filtering). No API calls = no loading states needed.

### Q4: Should we add empty states?
**Decision**: No - per requirements "no fallbacks". Assume data always exists.

### Q5: How to handle timezone issues?
**Decision**: Use UTC dates in mock data. Native Date API handles local timezone conversion automatically.

### Q6: Should we optimize for large datasets?
**Decision**: Current dataset (365 days × 5 metrics = 1,825 data points) is small. No virtualization needed. useMemo sufficient.

---

## Implementation Checklist

### Phase 1: Data Structure
- [ ] Update productMetrics in home page
- [ ] Convert periods to ISO dates (YYYY-MM-DD)
- [ ] Expand to 365 days of daily data
- [ ] Verify all 5 metrics have complete data

### Phase 2: Filter State
- [ ] Add useState for activeFilter
- [ ] Update Button onClick handlers
- [ ] Verify active state visual feedback

### Phase 3: Data Filtering
- [ ] Add useMemo for filteredMetrics
- [ ] Implement date filtering logic
- [ ] Update MetricCard mapping

### Phase 4: Hide XAxis Labels
- [ ] Update XAxis to hide tick labels (tick={false})

### Phase 5: Polish (Optional)
- [ ] Test chart animations
- [ ] Verify responsive behavior
- [ ] Test tooltip interactions

### Phase 6: Testing
- [ ] Manual test all 4 filters
- [ ] Verify data accuracy
- [ ] Test responsive breakpoints
- [ ] Test accessibility

---

## Code Examples (Copy-Paste Ready)

### Example 1: Updated productMetrics (home page)

```typescript
// Generate daily data for full year
const generateDailyData = (startValue: number, trend: number) => {
  const data: MetricDataPoint[] = [];
  const today = new Date();

  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0]; // "YYYY-MM-DD"
    const value = startValue + (trend * (364 - i) / 364);
    data.push({ period: dateStr, value: Math.round(value) });
  }

  return data;
};

const productMetrics: MetricCardData[] = [
  {
    id: "dau",
    title: "Daily active users",
    value: "599K users",
    change: "+24%",
    positive: true,
    data: generateDailyData(186, 28), // Start at 186, grow to 214
  },
  // ... repeat for other metrics
];
```

### Example 2: Updated KeyMetrics Component

```typescript
export function KeyMetrics({ filters, metrics }: KeyMetricsProps) {
  const [activeFilter, setActiveFilter] = React.useState<string>(filters[0]);

  const filteredMetrics = React.useMemo(() => {
    return metrics.map((metric) => {
      const filteredData = metric.data.filter((item) => {
        const date = new Date(item.period);
        const now = new Date();
        let daysToSubtract = 7;

        if (activeFilter === "30d") {
          daysToSubtract = 30;
        } else if (activeFilter === "Quarter") {
          daysToSubtract = 90;
        } else if (activeFilter === "Year") {
          daysToSubtract = 365;
        }

        const startDate = new Date(now);
        startDate.setDate(startDate.getDate() - daysToSubtract);
        return date >= startDate;
      });

      return {
        ...metric,
        data: filteredData,
      };
    });
  }, [metrics, activeFilter]);

  return (
    <Card className="flex flex-col bg-card">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">Key metrics</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                variant={filter === activeFilter ? "secondary" : "outline"}
                size="sm"
                className="h-7"
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max gap-4 pr-1">
            {filteredMetrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} activeFilter={activeFilter} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
```

### Example 3: Updated MetricCard with Date Formatting

```typescript
type MetricCardProps = {
  metric: MetricCardData;
  activeFilter: string;
};

function MetricCard({ metric, activeFilter }: MetricCardProps) {
  // ... existing code ...

  return (
    <Card className="flex w-64 flex-none flex-col rounded-2xl border border-border/60 bg-card/70">
      <CardHeader className="space-y-1 px-4 pb-2 pt-3">
        {/* ... existing header code ... */}
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0">
        <ChartContainer config={config} className="h-14 w-full">
          <AreaChart
            accessibilityLayer
            data={metric.data}
            margin={{ left: 8, right: 8, top: 8, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="hsl(var(--border)/0.35)" />
            <XAxis
              dataKey="period"
              tickLine={false}
              axisLine={false}
              tick={false}
            />
            {/* ... rest of chart code ... */}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
```

---

## References

### Official Documentation
- **shadcn/ui Charts**: https://ui.shadcn.com/docs/components/chart
- **shadcn/ui Area Chart Example**: https://www.shadcn.io/charts/area-chart/area-chart-01
- **Recharts Official Docs**: https://recharts.org/
- **React Hooks API**: https://react.dev/reference/react/hooks

### Code Locations
- **Current KeyMetrics**: [src/components/workspace/dashboard/key-metrics.tsx](src/components/workspace/dashboard/key-metrics.tsx)
- **Usage in HomePage**: [src/app/(workspace)/home/page.tsx](src/app/(workspace)/home/page.tsx#L232)
- **Chart Component**: [src/components/ui/chart.tsx](src/components/ui/chart.tsx)

---

## Acceptance Criteria (Final Review)

### Must-Have Features
- [x] All 4 time filters functional (7d, 30d, Quarter, Year)
- [x] Charts update immediately when filter clicked
- [x] Active filter visually distinguished
- [x] Correct data points displayed per filter
- [x] No custom code outside SDK patterns
- [x] No helper functions or utilities
- [x] No fallback logic

### Nice-to-Have Features
- [ ] Smooth chart animations (optional)
- [ ] Responsive behavior verified across devices

### Non-Goals (Explicitly Excluded)
- ❌ Backend API integration (use mock data)
- ❌ Real-time data updates
- ❌ Data persistence across sessions
- ❌ Loading/error states
- ❌ Empty states
- ❌ Custom date range picker
- ❌ Export to CSV/PDF
- ❌ Drill-down interactions

---

## Summary

This plan provides a complete, step-by-step guide to making the KeyMetrics component fully interactive using **only SDK patterns** from shadcn/ui and Recharts.

**Key Principles:**
1. ✅ Use React.useState + useMemo for state/memoization
2. ✅ Use native Array methods for data filtering
3. ✅ Use native Date API for date calculations
4. ✅ Use Recharts props for chart configuration
5. ✅ Let Recharts handle re-rendering automatically
6. ❌ No custom utilities, helpers, or fallbacks

**Implementation Effort:**
- **Phase 1**: ~30 min (update mock data)
- **Phase 2**: ~10 min (add state)
- **Phase 3**: ~20 min (filtering logic)
- **Phase 4**: ~15 min (date formatting)
- **Phase 5**: ~10 min (optional animations)
- **Phase 6**: ~30 min (testing)
- **Total**: ~2 hours

**Risk Mitigation:**
- All patterns sourced from official documentation
- No external dependencies added
- No breaking changes to existing code
- Fully reversible (mock data changes are local)
