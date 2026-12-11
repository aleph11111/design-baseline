---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters one-line rows with tier backgrounds

## Context

The `statement-with-filters` archetype (`src/components/archetypes/statement-with-filters/StatementTable.tsx`, contract `docs/archetypes/statement-with-filters.md` Layer 6) needs a one-line-row rule that consumers get as a tagged export. Today `StatementRow` truncates its label but marks hierarchy by `indent` (`pl-4`, plus `border-l` at depth 2), and `StatementTotalRow` is only a tinted semibold row. The label column is "fluid" in the donor, with no stated share, no sticky behaviour and no tooltip. The consumer is controlling-app `/workspace/balance-sheet`: its ledger-grid (`LEDGER_ACCOUNT_COL_CLASS`, fixed `w-[200px]`) wraps HGB position names over up to 20 hyphenated lines at 1512px (laptop14), so 12 month columns do not fit. Consumer ticket: `ledger-grid-one-line-rows`. Operator mockup: https://claude.ai/artifact/BRyoVmmH2vxGiFoyLpBaSE (not read at filing time; the rules below are the operator's words).

The rule, as the operator stated it:
- Each position is exactly one line at fixed row height; the label truncates with an ellipsis.
- The full name and the account code appear only in a tooltip; the row shows no indentation and no codes.
- Hierarchy comes from font weight plus a whole-row background: group bold on the darker tint, subgroup semibold on the light tint, leaf regular on white, grand-total row dark.
- The label column is about 25% wide and sticky, so 12 month columns fit at 1512px.

## What to do

- [ ] Add a row `tier` prop to `StatementRow` / `StatementTotalRow` (group, subgroup, leaf, grand-total) that sets font weight and the whole-row background; drop the rendering of `indent` (padding and `border-l`).
- [ ] Make every row one line at a fixed row height (`whitespace-nowrap`, label `truncate`), and add a tooltip carrying the full label plus the account code.
- [ ] Make the label column about 25% of the table width and sticky on horizontal scroll, derived in `statementGridClass` so the header row and data rows share one layout.
- [ ] Rewrite Layer 6 of `docs/archetypes/statement-with-filters.md` (replace the indent keying rule with the tier rule), update `src/examples/statement-with-filters-demo.tsx` with a 12-month, long-label statement, and bump the version in `MANIFEST.json` plus `package.json` with a changelog entry so the consumer adopts it via a design-baseline bump.
- [ ] Update `StatementWithFiltersShell.test.tsx` and refresh the pixel baselines (`npm run screenshots:update`) for the demo.

## Acceptance

- The demo at laptop14 (1512px) shows 12 month columns plus the sticky label column with no horizontal clipping of figures.
- Every row, including the longest HGB-style label, renders on exactly one line at one fixed row height, with an ellipsis on overflow, and shows no indentation and no account code.
- Hovering or focusing a label shows a tooltip with the full name and the account code.
- Group, subgroup, leaf and grand-total rows each render their own weight and whole-row background; the grand-total row is dark.
- The label column stays pinned while the figure columns scroll sideways.
- `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass after the change, and the new tagged version exports the `tier` prop from `design-baseline/archetypes/statement-with-filters`.

## Related

- [[statement-with-filters-phone-label-column-squashed]] — earlier fix to the same label column's width
- [[refactor-figure-table-grid-report-statement]] — origin of the shared `FigureTable` grid this builds on
- [[ledgertable-compact-row-lock]] — compact row-height precedent
- [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) — appearance is fixed in the component, so tier styling lives in the archetype, not at call sites
- [ADR-0009](/docs/adr/0009-figures-in-the-house-sans.md) — figure typography stays tabular sans
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — compact density step for desktop tables
