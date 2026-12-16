---
area: archetypes
opened: 2026-12-16
status: ready
value: normal
conventional_hours: 1.5
conventional_hours_by: agent
model: sonnet
model_reason: "two demo-only layout/type-size fixes with established causes (fixed grid track widths; text-[10px] literals); no archetype API change"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-16T00:00:00Z
---

# Gallery demos overflow on phone and use sub-floor text

## Context

`impeccable detect` (2026-12-16) found two defects in gallery demo code only; the shipped archetypes under `src/components/archetypes/` are not affected.

1. `src/examples/detail-overview-demo.tsx` at 390px: muted sub-lines overflow their grid cells by 17-36px. The line-items table uses a fixed `grid grid-cols-[1fr_2.5rem_5rem_5.5rem]` (header at line 377, rows at line 387) whose fixed tracks leave the `1fr` label column too narrow for its `text-[11px]` sub-lines (line 399) on phone.
2. `src/examples/analytics-dashboard-demo.tsx:122`: the chart bar labels (`Actual` / `Prior year` / `Budget`, fed at line 98) use `text-[10px]`, below the 11px floor for functional text. The same literal appears in `src/examples/detail-overview-demo.tsx:496` (the document kind chip).

Repro: `npm run gallery:build` + `npm run gallery:preview`, then `impeccable detect --viewport 390x844 http://localhost:<port>/#/a/detail-overview`.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Rework the `grid-cols-[1fr_2.5rem_5rem_5.5rem]` line-items grid in `src/examples/detail-overview-demo.tsx` so the sub-lines fit at 390px (e.g. drop or stack a column on phone) without clipping at laptop/desk widths.
- [ ] Raise the `text-[10px]` literals in `src/examples/analytics-dashboard-demo.tsx:122` and `src/examples/detail-overview-demo.tsx:496` to 11px, and grep `src/examples/` for any other `text-[10px]` / sub-11px literal on functional text.
- [ ] Re-run the detect command at 390x844 against both demos and `npm run check:viewports`.

## Acceptance

- `impeccable detect --viewport 390x844` reports no overflowing sub-line and no sub-11px text on the `detail-overview` and `analytics-dashboard` demos.
- No other demo under `src/examples/` still carries a sub-11px functional-text literal or a fixed-track grid whose content overflows at 390px.
- `npm run check:viewports` passes and the desk/laptop layout of the detail-overview line items is unchanged.

## Related

- [[invariants-textclip-phone-demos]] — earlier phone-overflow demo fix of the same class
- [[archetype-rollout-detail-overview-header-data-dropped-without-title]]
- [ADR-0016](/docs/adr/0016-quiet-sentence-case-type-hierarchy.md) — type hierarchy
