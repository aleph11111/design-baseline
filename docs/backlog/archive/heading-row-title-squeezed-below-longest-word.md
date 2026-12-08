---
area: layout
opened: 2026-12-08
status: done
value: high
conventional_hours: 3
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-08T00:00:00Z
---

# HeadingRow squeezes a long unbreakable title below its longest word

## Context

`HEADING_ROW_CLASSES.actions` in `src/components/layout/HeadingRow.tsx` carries `@3xl:max-w-[80%] @3xl:shrink-0`, so from a 768px row a wide actions cluster (Send email, Sync with BrickLink, overflow menu plus the primary action) can claim 80% of the row and leaves the title block as little as 20%. The `row` constant is `flex flex-col … @xl:flex-row` with no wrap, so the title block (`min-w-0`) is the only thing that gives, and the h1 wraps mid-token. Consumer repro (brickshop-manager `/orders/:id`, worst-case fixture, `TransactionDocumentShell`): at `laptop14Window` the h1 `SO-VISUAL-WORST-CASE-2026-10-00001234567` is squeezed to 499px while its longest word is 531px, and `checkPageInvariants` reports `titleSqueeze` (`src/testing/invariants.mjs` ~line 317, keyed on `data-slot="heading-row-title"`). The consumer cannot fix it: `HeadingRow` is not re-exported and cluster width is its only lever, which only shrinks the actions. Blocks the brickshop-manager ticket `orders-offers-detail-visual-invariants` (known-failing entry `/orders/:id` `laptop14Window` `titleSqueeze`). `PageHeader` and `NestedPageHeading` both render through `HeadingRow`, so the fix belongs in the shared constant.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `HEADING_ROW_CLASSES` (`src/components/layout/HeadingRow.tsx`), make the title block never narrower than its longest word and let the actions cluster wrap beneath the title as a full row instead: give `titleBlock` `min-w-min` (min-content of the `flex-wrap` title row is its widest item, i.e. the h1's longest word), give the side-by-side `row` `@xl:flex-wrap`, and have `titleBlock` take the leftover space via `@xl:flex-1 @xl:basis-0` so flex-wrap breaks on the title's min-content rather than its max-content (a plain long title must still sit beside the actions). Keep the cluster right-aligned when it wraps (`@xl:ml-auto` on `actions`).
- [ ] Reconcile the `actions` constant with that wrap: keep `@3xl:shrink-0` and the widest-action min-width, but verify the 80% cap no longer matters once the cluster can wrap; drop the cap only if a demo/test shows it still squeezes. Class change only, no new prop (per [ADR-0004](/docs/adr/0004-appearance-locality-derived-vs-inherited.md) pattern used by the archived `heading-row-actions-squeeze-title-container-query`).
- [ ] Update the `HEADING_ROW_CLASSES` doc comments (`row`, `titleBlock`, `actions`) to state the new rule, and add a `HeadingRow`/`PageHeader` test or gallery demo fixture with a 40-character unbreakable title plus a four-action cluster.
- [ ] Bump `package.json` `version` (currently 0.86.0) and add the `CHANGELOG` entry in the same PR (per `docs/RULES.md` rule 11).

## Acceptance

- `checkPageInvariants` reports no `titleSqueeze` for the worst-case fixture (40-character unbreakable title, three buttons plus overflow menu and primary action) at `width1024`, `laptop14Window` and `width1280`: the actions cluster wraps beneath the title and the h1 content width is at least its longest word.
- No other `HeadingRow` consumer shows a `titleSqueeze` at those widths: every gallery demo page renders clean under `npm run check:viewports`, so the class is fixed and not only the reported page.
- A short title with a wide cluster still renders title and actions side by side from `@xl`, and the existing `HeadingRow` invariants and screenshot baselines are unchanged (`npm run screenshots` passes without baseline updates unless a demo's cluster genuinely wraps now).

## Related

- [[heading-row-actions-squeeze-title-container-query]] — archived: introduced the container-query row this ticket extends
- [[transaction-document-header-title-action-overlap-1024]] — archived: same shell, earlier overlap at 1024
- [[page-header-actions-squeeze-title-on-phones]] — archived: the viewport-keyed predecessor fix
- [[list-with-detail-sheet-title-squeezed-by-actions]] — archived: sibling squeeze in the sheet surface
- [ADR-0008](/docs/adr/0008-one-page-frame-slot-owned-placement.md) — one page frame, slot-owned placement

## Outcome

Shipped with one deliberate deviation from the second What-to-do item; the Acceptance text above is unchanged and is met.

- **Deviation:** `titleBlock` is `min-w-0 space-y-1 @xl:flex-auto`, not `min-w-min @xl:flex-1 @xl:basis-0`. The row wraps (`@xl:flex-wrap`), the title block's flex basis is the title's own max-content, and the subtitle is `@xl:[contain:inline-size]` so it cannot widen the block. The wrapped cluster right-aligns (`@xl:ml-auto`).
- **Why (measured, not assumed):** the ticket's `min-w-min` design was built first and run against the consumer's worst-case page (brickshop-manager `/orders/:id`, this `HeadingRow` overlaid, `npm run test:visual`). Result: laptop14Window `titleSqueeze` unchanged (h1 499px) and width1024 worse (390px; it had passed before). `min-w-min` is the browser's min-content, which breaks at hyphens, so it floors the title at one hyphen segment, while `checkPageInvariants` counts the whole space-free token (531-564px) as the longest word. The row only wraps before squeezing when the title block starts at its max-content.
- **With `flex-auto`:** the same overlay run removes laptop14Window `titleSqueeze` (the consumer's shrink-only check reports its known-failing entry now passes) and width1024/width1280 are clean. The gallery's new `?variant=worst-title` transaction-document (40-char unbreakable token, three header actions + overflow menu; the primary action is `nextStep.primary`, not a header action) fails `titleSqueeze` 5 times against the old `HeadingRow` (499px/465px vs a 564px word) and passes at every device and width with the fix.
- **Trade-off accepted:** a long multi-word title whose single-line width does not fit beside the cluster now drops the cluster beneath it instead of wrapping beside it. `npm run screenshots` shows no baseline change (no existing demo is that shape), `npm test` is 1237 green.
- **80% cap:** kept; with the wrap it only bounds the side-by-side cluster, and no run showed it squeezing the title.

