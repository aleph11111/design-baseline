---
area: archetypes
opened: 2026-11-30
status: ready
value: normal
model: opus
model_reason: "cause not yet established — header max-content vs stale check expectation is a diagnosis plus a sizing-rule call on a locked archetype"
conventional_hours: 2
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-11-30T00:00:00Z
---

# check:detail-sheet case 7 fails, sheet 510px not 448px floor

## Context

`npm run check:detail-sheet` (`scripts/check-detail-sheet.mjs`) fails on a clean `origin/main` export (v0.81.0), case 7 `3 actions + long title @ 1280` (line 7/16): the list-with-detail detail overlay measures 510px, the case wants `w === 448` (the floor) with the title at 437px. The check is local-only (real Chrome, not in CI), so nothing caught the drift. The "Show management" demo panel in `src/examples/list-with-detail-demo.tsx:373` now passes `detailActions` as the typed `{ primary, secondary }` form, the only form since v0.79.0 (`2cf7db7`, #882 removed the flat ReactNode form). Before that the actions were a node that `SurfaceHeaderBar` wrapped beneath the title (#821, `list-with-detail-sheet-title-squeezed-by-actions`). Likely cause, not yet measured: with the typed form the actions sit inline, and their max-content width widens the content-sized sheet (`ListWithDetailShell`, ADR-0010) past the floor even though the detail body is a one-line summary.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Run `npm run check:detail-sheet` on `origin/main` and in a browser measure which element's max-content drives the 510px (header bar title, actions row, or the detail body), then record the finding in the PR description.
- [ ] Fix the sizing at the shared point (`ListWithDetailShell` / `SurfaceHeaderBar`) so header content alone never widens the sheet beyond the floor: the sheet width follows the detail body (ADR-0010), and the header wraps its actions beneath the title as #821 intended. Do not loosen case 7's `want` to fit 510px.
- [ ] If the measurement shows the 510px comes from the detail body or a deliberate typed-actions layout, instead update the check's expectation for case 7 and its comment, and say why in the PR.
- [ ] Bump `package.json` and add the `CHANGELOG.md` entry (`scripts/verify-package-version.mjs` fails `npm test` otherwise).

## Acceptance

- `npm run check:detail-sheet` exits 0 on the fixed branch: case 7 measures the sheet at the 448px floor with the title still at least 200px wide.
- All 16 cases in `scripts/check-detail-sheet.mjs` pass, including the other typed-actions cases (`typed actions + ⋯`, `stepper + title`), and no other demo panel with typed `detailActions` opens wider than its detail body requires.
- `npm test` passes and the screenshot baselines are unchanged or re-baselined with a reviewed PNG diff.

## Related

- [[list-with-detail-sheet-title-squeezed-by-actions]] — shipped the wrap-beneath-title fix this case guards
- [[list-with-detail-sheet-sizes-to-content]] — origin of the content-sized sheet and the 448px floor
- [[list-with-detail-sheet-detail-actions-overflow]] — typed actions with ⋯ overflow
- [ADR-0010](/docs/adr/0010-detail-overlay-sizes-to-content.md) — the list-with-detail overlay sizes to its content
