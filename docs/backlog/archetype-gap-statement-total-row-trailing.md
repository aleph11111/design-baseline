---
area: archetypes
opened: 2026-12-11
status: ready
value: high
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "pattern-following: RowLabel already takes trailing; StatementTotalRow just does not forward it"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters StatementTotalRow lacks a trailing marker slot

## Context

Reported against design-baseline v0.121.0. `StatementRow` got an optional `trailing` slot in v0.119.0 (`archetype-gap-statement-row-disclosure-and-markers`), but `StatementTotalRow` in `src/components/archetypes/statement-with-filters/StatementTable.tsx` has no such prop: it renders `<RowLabel label={label} code={code} />` without `trailing`, so a totals row cannot carry a marker. `RowLabel` already renders `trailing` after the truncating label, outside the tooltip trigger, `shrink-0`, and never in the tooltip.

It blocks the controlling-app ticket `ledger-grid-one-line-rows`: its P&L renders the bottom line (e.g. BWA "Vorläufiges Ergebnis", a rollup) as `<StatementTotalRow tier="grand-total">` and custom-template total/subtotal lines as `<StatementTotalRow tier="total">` (`frontend/src/components/workspace/ledger-grid/PnlRow.tsx`, the `isGrandTotal` / total branch). In the entrepreneur view (ADR-0089 Bereinigungen) a line whose figure the adjustments moved carries an amber `AdjustedDot` marker (`PnlRow` trailing, `adjustment.tsx`). On total rows the dot is dropped, so the bottom line no longer signals that it is an adjusted figure.

Repro: render the P&L in the entrepreneur view with an active adjustment rule; the result line has `is_adjusted=true` but shows no dot. The consumer must not hand-roll a stopgap (baseline rule: the gap ships first, the consumer bumps its `design-baseline` dependency).

## What to do

- [ ] Add an optional `trailing?: React.ReactNode` prop to `StatementTotalRowProps` and forward it to `RowLabel` in `StatementTotalRow`, so it gets the same behaviour `StatementRow.trailing` has (never truncating, outside the tooltip trigger, not repeated in `TooltipContent`, one tab stop per interactive node) without a second implementation (matches the two existing `RowLabel` call sites in `StatementTable.tsx`).
- [ ] Make the trailing markers readable on the dark `grand-total` fill (`bg-foreground`, label `text-background`): the trailing wrapper must not inherit a colour that vanishes on it, and an amber dot or link stays visible on both `total` and `grand-total` tiers.
- [ ] Document `trailing` on `StatementTotalRow` in Layer 6 of `docs/archetypes/statement-with-filters.md` (role only, no Tailwind classes), extend `src/examples/statement-with-filters-demo.tsx` with a total row and a grand-total row carrying a marker (living-demo convention), and refresh the pixel baselines (`npm run screenshots:update`) for the changed demo.
- [ ] Add tests in `StatementWithFiltersShell.test.tsx` next to the existing `StatementRow` trailing tests: a `trailing` node on both tiers renders after the label with `shrink-0`, is absent from the tooltip content, and appears exactly once in the DOM.
- [ ] Bump the version in `MANIFEST.json` plus `package.json` with a changelog entry so the consumer adopts it via a design-baseline bump.

## Acceptance

- In the gallery `#/a/statement-with-filters`, a `total` row and a `grand-total` row passed a `trailing` marker show it beside the label, fully visible, on the dark grand-total fill too.
- With a long label on a total row, the label ends in an ellipsis while the `trailing` marker stays fully visible, at laptop14 and phone.
- Hovering or focusing a total row with `trailing` shows a tooltip with the label and account code only; the marker occurs exactly once in the DOM.
- A total row without `trailing` renders unchanged (same DOM, same one-line fixed height).
- `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass, and the new tagged version exports the prop from `design-baseline/archetypes/statement-with-filters`.

## Related

- [[archetype-gap-statement-row-disclosure-and-markers]] — shipped v0.119.0; introduced `RowLabel.trailing` on `StatementRow`, which this extends to totals
- [[statement-with-filters-one-line-rows]] — shipped one-line rule the total row must keep
- [[statement-with-filters-tooltip-tap-on-touch]] — open fix to the same `RowLabel` tooltip; independent change, no ordering
- [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) — appearance is fixed in the component, not overridden at call sites
