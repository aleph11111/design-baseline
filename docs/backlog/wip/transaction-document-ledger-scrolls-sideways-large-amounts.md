---
area: archetypes
opened: 2026-12-09
status: ready
value: high
conventional_hours: 3
conventional_hours_by: agent
depends_on: [transaction-document-next-step-bar-covers-ledger-lock-tap]
model: sonnet
model_reason: "scoped shell layout fix with a measured repro; pattern is existing hash variants in the demo"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-09T00:00:00Z
---

# TransactionDocumentShell ledger scrolls sideways at phone with large locked Cost amounts

## Context

`TransactionDocumentShell` (`src/components/archetypes/transaction-document/TransactionDocumentShell.tsx`, ledger slot `td-ledger`, rendered by `LedgerTable.tsx`) overflows horizontally at phone when a ledger line has `locks: { cost: lock }` and a 7-digit amount. Consumer controlling-app shows amounts in the millions, so this is a real-data shape, not a stress fixture.

Repro in the design-baseline gallery, transaction-document at phone (360/390/430 wide): one ledger line with `locks: { cost: lock }` (the compact lock is a 44px icon button inside the Cost cell, `LockPopover` in `src/components/archetypes/transaction-document/parts.tsx:64`), cost `1234567.89`, market `1500000`. The inner div of `[data-slot=td-ledger]` reports `scrollWidth > clientWidth` by a constant 10px at every phone width (296>286, 326>316, 366>356), so `scripts/check-viewports.mjs:427` fails with `ledger: scrolls sideways`.

Control cases from the report: the same fixture with cost 195 / market 289 is clean, and a short item label with 7-digit amounts still overflows. Amount width plus the lock button is therefore the cause, not the item label. The constant 10px excess across widths points at the Cost column's minimum content width (amount plus 44px button), not at the flexible label column.

The `?variant=locked-start` demo (from the open [[transaction-document-next-step-bar-covers-ledger-lock-tap]]) deliberately uses small amounts and so only guards the sticky-bar tap overlap; it cannot catch this.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Fix in the shell/`LedgerTable.tsx` Cost column (give the numeric column width priority over the label, or let the amount shrink or wrap), not by shrinking or abbreviating the data. Fix every numeric column that shares the rule (Market, Total), not only Cost.
- [ ] Add a large-amount phone variant to `src/examples/transaction-document-demo.tsx` (a hash variant like the existing `?variant=shipped` / `?variant=worst-title`, e.g. `?variant=large-amounts`): one locked-Cost line with cost `1234567.89`, market `1500000`, and register it in the `check-viewports.mjs` transaction-document pass so `check:viewports` guards it at the device triad and the sweep widths.
- [ ] Extend `TransactionDocumentShell.test.tsx` where jsdom can assert it, bump `package.json` version with a `CHANGELOG.md` entry (`scripts/verify-package-version.mjs`), and run `npm run screenshots:update` only if a baseline changes intentionally.

## Acceptance

- `npm run check:viewports` no longer reports `ledger: scrolls sideways` for the large-amounts variant at phone 360, 390 and 430 wide; every `[data-slot=td-ledger]` descendant satisfies `scrollWidth <= clientWidth + 1`.
- The large-amounts variant shows the full amounts (`1,234,567.89`) without truncation or abbreviation.
- Behaviour with small amounts (cost 195 / market 289) and at laptop and desktop widths is unchanged; the existing screenshot baselines stay identical.
- No other numeric ledger column or locked cell overflows at phone with 7-digit values: the variant covers Cost, Market and the Total row.

## Related

- [[transaction-document-next-step-bar-covers-ledger-lock-tap]] — must ship first: it adds the `?variant=locked-start` demo and edits the same shell, demo and version/CHANGELOG entry, so building this first means a conflicting second bump
- [[ledgertable-compact-row-lock]]
- [[transaction-document-ledger-row-lock-add-remove]]
- [[phone-column-allocation-across-list-shapes]]
- [[transaction-document-ledger-row-media]]
- [ADR-0014](/docs/adr/0014-transaction-document-page-archetype.md) — Transaction documents are their own `kind: page` archetype

## Resolution

Fixed in v0.86.3. Root cause: the inline figure column was a fixed 112px (`w-28`, `COLUMN_MIN`) regardless of content, so a 7-digit amount (`1.234.567,89 €`, 106px against 80px of content room) spilled out of its cell and widened the table. `LedgerTable` now sizes each inline column to its widest figure (measured in the ledger's font, never under 112px) and `fitColumns` budgets those widths (new optional `widthOf`). In a widened column the compact row lock wraps above the figure; the "more" line wraps its label above a figure that does not fit beside it. Applies to every figure column (Cost, Market, Total row), data shown in full.

Evidence:
- `npm test`: 119 files, 1239 tests pass (new `fitColumns` widthOf / `figureColumnWidth` tests).
- `npm run screenshots`: 57 passed, no baseline changed (small amounts, laptop and desktop unchanged).
- `npm run check:viewports`: every `transaction-document` case passes incl. new `?variant=large-amounts` ("Large amounts") at desk27, laptop14, phone and sweep 1024/1133/1280; probed at phone 360/390/430, no `[data-slot=td-ledger]` descendant with overflow-x auto/scroll exceeds `clientWidth`. Two runs each had one unrelated `page.goto`/`waitForSelector` timeout on a different page (settings-table @ sweep 1133, statement-with-filters @ phone); all other cases ok.
