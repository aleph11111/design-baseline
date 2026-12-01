---
area: archetypes
opened: '2026-12-01'
status: active
value: high
model: opus
model_reason: "check-semantics tradeoff — which repeats are restatement vs data; reverses part of a recorded operator decision"
conventional_hours: 5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-01T00:00:00Z'
---

# duplicateFact false positives on data grids, labels and zero values

## Context

`duplicateFact` (`measure()` in `src/testing/invariants.mjs`, shipped v0.72.0, `data-fact-exempt` added v0.84.4) counts every formatted money/percent token in `main` and fails when one repeats more than twice. The consumer controlling-app (pin v0.79.0, PR #2770, branch `feat/adopt-baseline-typed-page-header-actions`) fails `make check-visual` on 21 cells (7 routes x desk27/laptop14/phone) where the repeat is not a restated fact. It is blocked: its `KNOWN_FAILING` list only accepts grandfathered pages. Census:

1. **Rate inside a label/name** — `FACT_PCT` matches account names that carry a tax rate (SKR03/04 seed names such as `Erlöse 19 % USt`, `Wareneingang 19 % Vorsteuer`): workspace-mappings `19%` x36 + `19 %` x35, workspace-cashflow-builder `19%` x29, workspace-balance-sheet `19%` x6.
2. **Equal values in a grid** — consolidation-liquiditaet `0 €` x23 (weekly liquidity grid, empty weeks), consolidation-planset `0,0 %` x13 (per-row effect percentages).
3. **Distinct facts that coincide** — workspace-liquidity `0 €` x3 (min headroom, total credit lines, chart point label, all zero on the seed); workspace-overview `7,3 %` / `4,4 %` x3 (GL-share sublines of three different HGB subtotals, equal under an EAV/Organschaft).

The archived decision [[duplicatefact-reference-demo-duplicates]] chose the `data-fact-exempt` marker and explicitly rejected narrowing the heuristic for tables (option c). Marking consumer data grids would be a local silencing the consumer may not do, so the donor must decide the semantics.

## What to do

- [x] Count a token only when it is the whole own text of the element (the figure is a value, not a number embedded in label prose); a rate inside `Erlöse 19 % USt` is then never tallied (census 1), without depending on consumer markup.
- [x] Leave zero values out of the tally (`0 €`, `0,0 %`, `0 %`, any zero amount, either locale spelling) — they repeat by nature (census 2 and the liquidity case in 3).
- [x] Leave figures inside data-grid cells (`td`, `[role=gridcell]`, `[role=cell]`) out of the tally: a grid cell is its own fact, repetition across cells is not restatement. Rails, summaries, stat strips and prose outside a grid still count, so the > 2x restatement smell stays caught there.
- [x] Add unit cases in `src/testing/invariants.test.ts`: label-embedded rate passes, zero x5 passes, equal non-zero cells in a `table` pass, the same non-zero figure x3 across a rail, a stat strip and a total row still fails with `duplicateFact: "<token>" rendered 3 times in main`.
- [x] Rewrite the `duplicateFact` paragraph of `docs/STYLE.md` (line ~735) to the new rules and state that `data-fact-exempt` stays the opt-out for intended restatement surfaces outside grids; bump `package.json` and add a `CHANGELOG.md` entry.
- [x] Re-run `npm run check:viewports` and confirm `detail-overview` and `print-statement` still pass without their `data-fact-exempt` markers being load-bearing for grid cells (markers may stay, no reference demo regresses).
- [x] Census 3 `7,3 %` / `4,4 %` (resolved by reading controlling-app): the sublines are rendered as one text node `7,3 % v. GL` by `YearColumnsGrid.tsx` (`formatPercentDE(...) + " % v. GL"`) inside the grid's cells, so the whole-own-text rule and the grid rule each leave them out — no `data-fact-exempt` needed. `docs/STYLE.md` documents the general case: a distinct non-zero fact that coincides outside a grid is marked `data-fact-exempt` on that one surface, the check is not widened. The `0 €` x3 on workspace-liquidity is cleared by the zero rule.

## Acceptance

- A page whose label text embeds `19 %` thirty times passes `duplicateFact`; a page rendering `0 €` or `0,0 %` twenty times passes.
- Equal non-zero figures repeated across the cells of one data grid pass `checkPageInvariants`.
- No other repeat pattern is loosened: one non-zero figure rendered three times outside grid cells still fails `duplicateFact` naming the token, and every existing `invariants.test.ts` duplicateFact case is unchanged.
- controlling-app's 21 cells for the census-1 and census-2 routes no longer report `duplicateFact` when run against the new donor version.

## Related

- [[duplicatefact-reference-demo-duplicates]] — recorded the `data-fact-exempt` decision and rejected narrowing for tables; this ticket revisits that part
- [[invariants-duplicate-fact-check]] — shipped the check and its loose-heuristic rationale
- [[invariants-text-checks-cap-and-dedupe]] — sibling change to the same `measure()` tally and report cap
- [STYLE.md](/docs/STYLE.md) — the `duplicateFact` rubric paragraph to rewrite

## Decision

Operator confirmed the Recommended route on 2026-12-01 (AskUserQuestion in the controlling-app session, answer "Narrow the rule (Recommended)"): label-embedded figures, zero values and data-grid cells are not counted, the check stays strict outside grids, `data-fact-exempt` stays for non-grid restatement surfaces. This partly reverses option (c) of [[duplicatefact-reference-demo-duplicates]].

Counting rule as built: a figure counts only when it is the element's whole own text (whitespace normalised, an optional leading `+`/`±` stripped), so a figure with a trailing qualifier in the same text node (`7,3 % v. GL`) is label text, because no text-level test separates it from `Vorsteuer 19 %`. A fact meant as a value sits in its own element. A table's total row is a `td` and is not counted; its restatement outside the grid is.

Rejected alternatives:

- (b) keep the check as is and sanction `data-fact-exempt` for data grids in `docs/STYLE.md`: the smallest donor change, but every financial consumer would have to mark every grid and label column, and a consumer-side marker is the local silencing the consumer cannot do.
- (c) whole-text rule plus zero exemption only, grid cells still counted: fixes census 1 and the zero cases, but leaves non-zero repeats in census 2 grids failing.

## Resolution

Shipped in v0.85.0 (`src/testing/invariants.mjs`, rules as in `## Decision`).

- Donor: `npm test` 1233/1233 passed; `npm run check:viewports` 155/155 passed, no `duplicateFact` finding; the three new unit cases fail against the v0.84.4 check and pass against the new one.
- Consumer: controlling-app branch `feat/adopt-baseline-typed-page-header-actions` (PR #2770, head `1bdca37b`) with design-baseline pinned to `8bccdc7` — `make check-visual` full compare-mode run 2026-12-01 17:53: PASSED, 124 passed / 2 skipped / 0 failed, 0 `duplicateFact` breaches, 0 screenshot diffs. The same run at v0.84.4 had exactly 21 failed cells, all `duplicateFact` (workspace-overview, -balance-sheet, -liquidity, -mappings, -cashflow-builder, consolidation-liquiditaet, consolidation-planset x desk27/laptop14/phone).
