---
area: archetypes
opened: 2026-12-11
status: ready
value: high
conventional_hours: 4
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters figures overflow their column track

## Context

In v0.118.0 the `statement-with-filters` table (`src/components/archetypes/statement-with-filters/StatementTable.tsx`) lets figures paint over the neighbouring column instead of scrolling. The grid template comes from `statementGridClass` in `src/components/archetypes/shared/FigureTable.tsx` (the `STMT_GRID` lookup): a label track `minmax(min(max(7rem,25%),40cqw),1fr)` plus numeric tracks `minmax(3.75rem,8rem)` and a `min-w` floor sized for 60px figures, so tracks shrink below their content.

Measured in controlling-app `/workspace/balance-sheet` with 13 numeric columns (12 months + Saldo), 13px tabular-nums, 8px gap:
- laptop14 1512px: content box 1318px, label 25% = 329.5px, month column 68px. `(1.160.736)` (76.2px, accounting negatives) overflows 6-8px; `1.160.736,42` (86.3px) overflows 18px, spilling right into the next column. The last column causes stray horizontal scroll.
- 1440px: months 63.9px, even `1.160.736` (66px) overflows.
- 1280px: months 60.1px.

Consumer: controlling-app `ledger-grid-one-line-rows` is blocked on this together with `archetype-gap-statement-row-disclosure-and-markers` and `archetype-gap-statement-period-column-highlight`.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `statementGridClass` / `STMT_GRID`, give numeric tracks a content floor (`min-content` or an equivalent per-figure width) so a track is never narrower than its widest figure, and recompute each count's `min-w` from that floor.
- [ ] Make the label column yield first: shrink from its 25% share toward a floor of about 180px (truncating with the existing ellipsis) before the table falls back to horizontal scroll in the enclosing `FigureTable`.
- [ ] Extend `src/examples/statement-with-filters-demo.tsx` with a 13-column case carrying 7-digit parenthesised negatives and decimals, and add a `check:viewports` assertion (`scripts/check-viewports.mjs`) that no figure cell's scroll width exceeds its track at the devices.
- [ ] Update `FigureTable.test.tsx` (the `min-w` assertions for 12 and 3 columns), the contract `docs/archetypes/statement-with-filters.md` layout rule, refresh pixel baselines if the demo changes, and bump the version in `MANIFEST.json` plus `package.json` with a changelog entry so the consumer adopts it.

## Acceptance

- The demo at laptop14 (1512px) with 13 columns, 7-digit parenthesised negatives and decimals shows no figure overlapping a neighbouring column, and no stray horizontal scroll while the table fits.
- `check:viewports` fails when any figure cell in any statement table overflows its track, at every device, not only the 13-column demo case.
- At widths where the figures no longer fit, the label column narrows (truncating) toward its floor first, and horizontal scroll appears only after that.
- Rows with fewer columns (1 to 12) are unchanged in layout whenever their figures already fit.

## Related

- [[statement-with-filters-one-line-rows]] — shipped v0.118.0 layout this regresses on
- [[statement-with-filters-tooltip-tap-on-touch]] — sibling work on the same table
- [[statement-with-filters-phone-label-column-squashed]] — earlier label-column sizing fix
