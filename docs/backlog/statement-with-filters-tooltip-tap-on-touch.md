---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
depends_on: [statement-with-filters-one-line-rows]
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters truncated row labels unreadable on touch devices

## Context

Reported against design-baseline v0.118.0 (the `statement-with-filters-one-line-rows` work, not yet on origin/main, which is v0.117.0 and has no `RowLabel` or tooltip). In `src/components/archetypes/statement-with-filters/StatementTable.tsx`, `RowLabel` (used by `StatementRow` and `StatementTotalRow`) shows the full label plus account code only in a Radix hover/focus tooltip. A Radix Tooltip does not open on tap, so on the phone device (390px, label column capped at 40cqw, about 143px) most long position names end in an ellipsis with no way to read them. Repro: gallery `#/a/statement-with-filters` on the phone device, tap `1. Land, land rights a...`: nothing shows. The tooltip primitive is `src/components/ui/tooltip.tsx`; the other `TooltipTrigger` callers are `src/components/archetypes/matrix-grid/MatrixCell.tsx` and `src/components/ui/sidebar.tsx`. Operator's fix idea: open the tooltip on tap (controlled open on pointerdown for coarse pointers), or render a popover on touch. `src/components/ui/toolbar-band.tsx` already detects touch via `matchMedia("(pointer: coarse)")`.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Make the shared `Tooltip` in `src/components/ui/tooltip.tsx` open on tap when the pointer is coarse (controlled `open`, toggled on `pointerdown`, closed on outside tap), so `RowLabel` and every other tooltip caller get it without per-call-site code (ADR-0004: behaviour fixed in the component).
- [ ] Keep hover and focus behaviour unchanged for fine pointers.
- [ ] Add a test in `StatementWithFiltersShell.test.tsx` (or a new `tooltip.test.tsx`) that stubs `(pointer: coarse)`, taps a truncated label and asserts the full label and account code appear; refresh the phone pixel baseline only if the demo changes.
- [ ] Bump the version in `MANIFEST.json` plus `package.json` with a changelog entry so consumers adopt the fix via a design-baseline bump.

## Acceptance

- On the phone device in the gallery, tapping a truncated label in `statement-with-filters` shows a tooltip with the full name and the account code.
- Tapping outside, or tapping the label again, closes the tooltip.
- With a fine pointer, hover and keyboard focus still open the tooltip exactly as before (unchanged).
- Every other `Tooltip` caller (`MatrixCell`, `sidebar`) also opens on tap under a coarse pointer; no other tooltip trigger stays hover-only on touch.
- `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass.

## Related

- [[statement-with-filters-one-line-rows]] — must ship first: it introduces `RowLabel` and its tooltip in the same `StatementTable.tsx`, so fixing tap before it exists means building it twice
- [[statement-with-filters-phone-label-column-squashed]] — earlier fix to the same phone label column
- [[matrix-grid-per-cell-tooltip-perf]] — prior work on the shared tooltip primitive
- [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) — behaviour fixed in the component, not at call sites
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface this reproduces on
