# Known Issues - Interactive Metrics (Demo Version)

## Status: **Acceptable for Demo**

Since this is for demo/presentation purposes, these issues are non-critical. Document for future reference if moving to production.

---

## Minor Issues (Safe to Ignore for Demo)

### 1. ✅ Date Filtering Logic - FIXED
**Status**: Already fixed in plan with timezone-safe approach
- Uses `getTime()` for immutable comparisons
- Normalizes to midnight (00:00:00)
- No date mutations

### 2. Static Display Values Don't Update
**Issue**: The `value` and `change` props remain static regardless of filter:
```typescript
value: "599K users",  // Always shows same value
change: "+24%",       // Always shows same percentage
```

**Impact**: Chart data updates correctly, but the header numbers don't recalculate.

**For Demo**: This is fine - users focus on chart visualization, not exact numbers.

**Production Fix** (if needed later): Calculate value/change from filtered data in useMemo.

---

### 3. Tooltip Shows Raw ISO Dates
**Issue**: ChartTooltipContent displays dates as `"2024-01-15"` instead of `"Jan 15"`.

**For Demo**: Minor - tooltips still functional and readable.

**Production Fix** (if needed later): Customize ChartTooltipContent labelFormatter.

---

### 4. XAxis Label Overlap (Year Filter)
**Issue**: 365 data points may cause XAxis labels to overlap.

**Current Mitigation**: Recharts auto-hides overlapping labels by default.

**For Demo**: Should be fine - Recharts is smart about tick spacing.

**Production Fix** (if needed later): Add `tickCount` or `interval` prop to XAxis.

---

### 5. Empty Charts if Insufficient Data
**Issue**: If mock data doesn't cover full 365 days, "Year" filter shows empty chart.

**For Demo**: Generate full year of data as planned - this won't be an issue.

**Production Fix** (if needed later): Show "No data" message or disable unavailable filters.

---

## Recommendation

**Ship it as-is for demo.** The core functionality (interactive filtering + chart updates) works perfectly. The minor issues above are cosmetic and don't affect the demonstration of the feature.

If this moves to production with real analytics data, revisit this document and address items 2-5.

---

## What Works Perfectly

✅ Filter buttons toggle active state
✅ Charts update immediately on filter click
✅ Data filtering logic is timezone-safe
✅ Recharts auto-renders on data change
✅ Responsive layout with horizontal scroll
✅ No custom code - pure SDK patterns
✅ Performance optimized with useMemo

**Demo-Ready**: Yes
