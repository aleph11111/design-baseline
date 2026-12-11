---
area: archetypes
opened: 2026-12-11
status: ready
value: normal
conventional_hours: 4
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters StatementTable per-column highlight for non-base periods

## Context

Archetype gap raised by controlling-app ticket `ledger-grid-one-line-rows`, which adopts `StatementTable` (design-baseline v0.118.0, `src/components/archetypes/statement-with-filters/StatementTable.tsx`) for `/workspace/balance-sheet` (BsGrid) and the P&L PnlGrid. The consumer marks months whose figures come from a different source than the base period (fallback, forecast or budget months of a coalesced report): every body cell of that month gets a tinted background (controlling-app `frontend/src/components/workspace/ledger-grid/utils.ts` `makeCellBg` returns `bg-status-info-bg/60`, applied per cell in `BsRow.tsx:113` and `PnlRow.tsx:110`), and the header cell is tinted with a small dot marker under the month label (`LedgerTable.tsx:48-63`, `isNonBasePeriod`), explained by `LedgerLegend`.

The donor cannot express this. `StatementTable` takes `columns: readonly string[]` (label-first), and `StatementRow` / `StatementTotalRow` expose no per-column cell class: `FigureRow`'s `cellClassName` in `FigureTable.tsx` applies to every cell of the row. The only consumer route is a call-site `className` on every row, which ADR-0004 forbids. Repro: render a 13-column `StatementTable` and try to tint column 10 without passing a className to every `StatementRow` — impossible today.

Design (ADR-0004: a per-call-site prop is legal only with a decision rule in the contract): add optional `highlightColumns?: readonly number[]` (indices into `columns`; index 0, the label column, is invalid) to `StatementTable`, with the derivation rule "a column is highlighted exactly when its figures come from a different source than the report's base period" written into the contract. `StatementTable` passes the set to its rows via context, so rows and header share one source and consumers pass no per-row prop. The tint is fixed in the component (one token-based tint, no colour prop).

## What to do

- [ ] Add `highlightColumns` to `StatementTableProps` and provide it to `StatementRow` / `StatementTotalRow` via a React context inside `StatementTable.tsx`; the tint is fixed in the component and uses the `--color-status-info-bg` token (`src/styles/tokens.layer.css`), not a prop.
- [ ] Tint the matching header cell and the matching cell of every body row, grand-total row included; make the tint opaque (a `color-mix` over `--color-card`, like the tier tints in `StatementTable.tsx`) so it survives the sticky pinned label column and the tier row backgrounds.
- [ ] Render a small dot marker under the highlighted header label with an accessible name (`aria-label` or a visually hidden text such as "different source than base period"); add an optional `highlightLabel` string for the consumer's wording only if the legend needs it, otherwise a fixed default.
- [ ] Reject index 0 and out-of-range indices defensively (ignored, not thrown) so a consumer bug cannot hide the label column.
- [ ] Document the prop and its derivation rule in `docs/archetypes/statement-with-filters.md` Layer 6, add a highlighted month to the demo `src/examples/statement-with-filters-demo.tsx` (living-demo convention: every documented variant gets a visible demo), extend `StatementWithFiltersShell.test.tsx`, and refresh pixel baselines with `npm run screenshots:update`.
- [ ] Bump the version in `docs/archetypes/MANIFEST.json` plus `package.json` with a changelog entry so controlling-app adopts it through a design-baseline bump.

## Acceptance

- A 13-column `StatementTable` rendered with `highlightColumns={[10]}` shows a tinted header cell with a dot marker, and a tinted cell in column 10 of every body and total row; no other column is tinted.
- The tinted cells stay opaque over the sticky label column when the figure columns scroll sideways, and the tint is unchanged when a row's tier background (group, subgroup, leaf, grand-total) applies.
- The dot marker exposes an accessible name that a test finds via `getByLabelText` or `getByText`.
- With `highlightColumns` omitted, the rendered markup is unchanged for every existing demo and the existing pixel baselines match.
- An index of 0 or beyond the last column renders no tint and throws no error.
- `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass, and the new tagged version exports `highlightColumns` from `design-baseline/archetypes/statement-with-filters`.

## Related

- [[statement-with-filters-one-line-rows]] — shipped v0.118.0 tier backgrounds and pinned label column this tint must sit over
- [[statement-with-filters-tooltip-tap-on-touch]] — open sibling in the same archetype and release channel
- [[refactor-figure-table-grid-report-statement]] — origin of the shared `FigureTable` grid and `cellClassName`
- [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) — why a call-site `className` is forbidden and the prop needs a contract derivation rule
