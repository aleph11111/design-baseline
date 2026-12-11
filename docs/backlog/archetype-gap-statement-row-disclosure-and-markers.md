---
area: archetypes
opened: 2026-12-11
status: ready
value: high
conventional_hours: 6
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters StatementRow lacks disclosure toggle and trailing markers

## Context

Reported against design-baseline v0.118.0, the first tagged version with one-line tiered rows (`statement-with-filters-one-line-rows`). It blocks the controlling-app ticket `ledger-grid-one-line-rows`, which adopts `StatementTable` / `StatementRow` for `/workspace/balance-sheet` (`BsGrid`) and the P&L (`PnlGrid`). `src/components/archetypes/statement-with-filters/StatementTable.tsx` gives `StatementRow` only a `label` ReactNode, and `RowLabel` wraps the whole node in a `tabIndex=0` truncating `TooltipTrigger` span and repeats it in `TooltipContent`. The consumer's ledger rows need two things that cannot live inside that span:

1. An expand/collapse disclosure toggle: BS groups collapse their subtree and accounts drill into source rows (controlling-app `frontend/src/components/workspace/ledger-grid/BsRow.tsx:72-80`, `PnlRow.tsx:72-82`, via `LedgerLabelCell` `cells.tsx:139-154`, a chevron Button with `aria-expanded`).
2. Trailing markers that must stay visible beside a truncated label: the "Anp." adjustment Badge (`BsRow.tsx:91-97`), `AdjustedDot` and the `AdjustmentRuleLink` (a link, `PnlRow.tsx:85-100`, ADR-0089 Bereinigung rows), a deviation `AlertTriangle` (`PnlRow.tsx:85-88`) and the KPI Calculator icon (`cells.tsx:156`).

Repro: render `<StatementRow label={<><button>v</button>Name</>} …>` inside `StatementTable` and tab through: the button sits inside a focusable span (nested interactive) and appears a second time in the tooltip, and markers placed in `label` truncate away with it. The consumer must not hand-roll a stopgap (baseline rule: the gap ships first, the consumer bumps its `design-baseline` dependency).

## What to do

- [ ] Add a `disclosure` prop to `StatementRow` (`{ expanded: boolean; onToggle: () => void; label: string }`, `label` being the accessible name, e.g. "Expand Anlagevermögen") that renders a chevron button with `aria-expanded` inside the pinned label cell, outside the tooltip trigger, with no extra row height (rows stay one line, per `statement-with-filters-one-line-rows`).
- [ ] Add a `trailing` slot (ReactNode) to `StatementRow` rendered after the truncating label inside the pinned label cell, outside `TooltipTrigger` and not repeated in `TooltipContent`: it does not truncate (`shrink-0`) while the label truncates in the remaining width, and interactive nodes (a link) stay in tab order exactly once.
- [ ] Keep `RowLabel`'s tooltip content to the plain label plus account code, so a button or link passed through `disclosure` / `trailing` is never rendered twice.
- [ ] Document both props in Layer 6 of `docs/archetypes/statement-with-filters.md` (role only, no Tailwind classes, per the repo rule that the contract stays role-only), extend `src/examples/statement-with-filters-demo.tsx` with a collapsible group row and a row carrying a badge plus a link marker (living-demo convention), and refresh the pixel baselines (`npm run screenshots:update`) for the changed demo.
- [ ] Add tests in `StatementWithFiltersShell.test.tsx`: the disclosure button toggles `aria-expanded`, occurs once in the DOM after the tooltip opens, and a `trailing` link remains visible while a long label truncates.
- [ ] Bump the version in `MANIFEST.json` plus `package.json` with a changelog entry so the consumer adopts it via a design-baseline bump.
- [ ] ? Add a row `tone` prop (an amber tint for the ADR-0089 adjustment row, `PnlRow.tsx:60`, and an italic label for the KPI / ratio row) so the consumer does not override appearance at the call site (ADR-0004). Not asserted: the tone names and the tint token are a design choice no ADR fixes yet; settle them during implementation or split into its own ticket.

## Acceptance

- In the gallery `#/a/statement-with-filters`, a group row shows a chevron whose click toggles `aria-expanded` and the child rows.
- Hovering or focusing a row that has a `disclosure` and `trailing` markers shows a tooltip with the label and account code only; the chevron button and the marker link each occur exactly once in the DOM.
- With a long label, the label ends in an ellipsis while the `trailing` markers stay fully visible beside it, at laptop14 and phone.
- Every row, with or without `disclosure` / `trailing`, stays on one line at the one fixed row height (unchanged).
- The tab order of a row is disclosure button, label, trailing link: no interactive element sits inside another focusable element.
- `npm test`, `npx tsc --noEmit` and `npm run check:viewports` pass, and the new tagged version exports the props from `design-baseline/archetypes/statement-with-filters`.

## Related

- [[statement-with-filters-one-line-rows]] — shipped v0.118.0; introduced `RowLabel`, the tier prop and the one-line rule this extends
- [[statement-with-filters-tooltip-tap-on-touch]] — open fix to the same `RowLabel` tooltip (tap-to-open in the shared `Tooltip`); independent files, no ordering
- [[archetype-gap-phone-grouped-collapsible-list]] — precedent for a disclosure in a grouped list
- [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) — appearance and behaviour are fixed in the component, not overridden at call sites
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface the one-line rule must also hold on
