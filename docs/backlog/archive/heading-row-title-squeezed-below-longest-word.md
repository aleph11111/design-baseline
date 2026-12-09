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

Shipped as the ticket specified for `HeadingRow`, plus one addition the ticket did not foresee; the Acceptance text above is unchanged and is met.

- **As specified:** `titleBlock` is `min-w-0 space-y-1 @xl:min-w-min @xl:flex-1 @xl:basis-0`, `row` wraps from `@xl`, `actions` gets `@xl:ml-auto` (a wrapped cluster right-aligns), doc comments updated, 80% cap kept (with the wrap it only bounds the side-by-side cluster; no run showed it squeezing the title).
- **Addition, measured:** `min-w-min` alone does not work for a hyphenated worst-case title. The browser's min-content breaks at hyphens, so it floors the h1 at one hyphen segment, while `checkPageInvariants` counts the whole space-free token (531-564px) as the longest word. Run against the consumer's worst-case page (brickshop-manager `/orders/:id`, this `HeadingRow` overlaid): laptop14Window `titleSqueeze` unchanged (499px) and width1024 worse (390px). Fix: `TransactionDocumentShell` renders each space-delimited word of a string title as `@xl:whitespace-nowrap`, so min-content is the whole word, and the ticket's design then behaves as intended.
- **Rejected alternative:** `@xl:flex-auto` (title block basis = its max-content) also cleared `titleSqueeze`, but a long multi-word title then took the full row and pushed its actions beneath it (CI `screenshots` failed on `transaction-document` at laptop14 and desk27: the default demo's "Millennium Falcon UCS 75192, Hogwarts Castle ..." title). Not shipped.
- **Verification:** `npm test` 1237 green, `npm run screenshots` 57 passed with no baseline change, `npm run check:viewports` 161/161. The new `?variant=worst-title` gallery document (40-char unbreakable title, three header actions; the primary action is `nextStep.primary`, not a header action) failed `titleSqueeze` 5 times against the old `HeadingRow`.
- **Known edge:** from `@xl`, a single word wider than the row overflows instead of breaking.
