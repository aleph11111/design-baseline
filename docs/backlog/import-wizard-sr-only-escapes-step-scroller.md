---
area: layout
opened: '2026-11-30'
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
depends_on:
  - invariants-textclip-descendant-false-positive
model: sonnet
model_reason: "cause established by real-Chrome probe and caller list; one shared class fix plus gap and comment cleanup"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-11-30T14:00:00Z'
---

# ScrollCue scroller lets sr-only step labels inflate the import-wizard card

## Context

The `import-wizard` phone `textClip` known gap (`PAGE_GAPS` in `scripts/check-viewports.mjs`) was settled in v0.77.0 as "geometry ambiguous". It has an identified cause. Real-Chrome probe at 390px: card right edge 374, card `scrollWidth` 487. Hiding the step strip's `.sr-only` state labels (`src/components/archetypes/import-wizard/WizardStepper.tsx:77`) drops the card's `scrollWidth` to 356, equal to its `clientWidth`. The scroller itself contributes nothing.

`sr-only` is `position: absolute`. The scroller in `src/components/archetypes/shared/ScrollCue.tsx` is static, so the spans are not contained by it: they escape to the positioned wrapper outside the scroller, which does not clip them, and they widen the card. This is the same defect class as [[scroll-box-not-containing-block-sr-only-widens-page]]. `CalendarShell`, `BoardShell`, `MatrixGridShell` and `ui/table` already pass `relative` through `scrollClassName`; `WizardStepper`, `PrintStatementShell`, `FigureTable` and both `ToolbarBand` `ScrollCue` uses do not. `ProgressTracker` has the same `sr-only` label pattern but no scroller of its own.

The `PAGE_GAPS` comment says the entry stays until a "real browser capability change" and is not a candidate for a check change. The first premise is wrong: a component fix removes the finding. The second still holds: no check changes, and the box-level scroller exemption stays closed.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add `relative` to the scroller's own classes in `ScrollCue.tsx` (the shared point for every caller listed in Context), and pin it in `ScrollCue.test.tsx`.
- [ ] Add `relative` to the raw `overflow-x-auto` view-switch box in `src/components/layout/ToolbarBand.tsx` (`data-view-switch`, about line 126), the one other unpositioned horizontal scroller the grep found outside `SurfaceFrame`, whose root is already `relative`.
- [ ] Remove the `import-wizard` `textClip` entry and its comment from `PAGE_GAPS` in `scripts/check-viewports.mjs`.
- [ ] Correct the "ambiguous geometry" wording in the `textClip` comment of `src/testing/invariants.mjs` and in `docs/STYLE.md` "The device triad" (including "two known cases", which becomes none). State the real cause and keep the record that the box-level exemption stays closed. Comments and docs only: no check logic changes.
- [ ] Bump `package.json` version and add the `CHANGELOG.md` entry.

## Acceptance

- At 390px the `import-wizard` demo card's `scrollWidth` equals its `clientWidth` in a real-Chrome probe. Measure this directly: a missing `textClip` finding alone does not prove it, because [[invariants-textclip-descendant-false-positive]] changes what the check reports.
- `npm run check:viewports` shows no `textClip` problem for `import-wizard`, with no `PAGE_GAPS` entry for it.
- No other horizontal scroller in `src/components/` is left unpositioned, so no `.sr-only` descendant of a scroller widens an ancestor box.
- The existing `textClip` unit test at the 356/487 probe geometry passes unchanged, `npm test` exits 0, and `npm run screenshots` shows unchanged baselines.

## Related

- [[invariants-textclip-descendant-false-positive]] — must ship first: it is in flight and rewrites the same `textClip` block whose comment this ticket corrects
- [[transaction-document-title-vs-heading-lines]] — wartet auf diese Karte: both edit `PAGE_GAPS` in `scripts/check-viewports.mjs`
- [[duplicatefact-reference-demo-duplicates]] — wartet auf diese Karte: both edit `PAGE_GAPS`, `src/testing/invariants.mjs` and `docs/STYLE.md`
- [[invariants-textclip-phone-demos]] — recorded the per-page settlement this ticket resolves
- [[scroll-box-not-containing-block-sr-only-widens-page]] — earlier fix of the same containing-block defect, which did not cover `ScrollCue`'s scroller
