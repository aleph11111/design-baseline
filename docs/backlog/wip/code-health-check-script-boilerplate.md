---
area: tooling
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 7
conventional_hours_by: agent
model: sonnet
model_reason: "mechanical extraction with a before/after case list as the guard"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Browser check scripts share one case runner and derive their totals

## Context

Batch F of the 2026-12-26 code-health session (operator approved). Nothing here ships in the package. `scripts/check-viewports.mjs`, `check-joined-label.mjs`, `check-crud-dialog-demo.mjs`, `check-detail-sheet.mjs` and `check-app-header-phone.mjs` each repeat the same case loop, progress line, failure list and exit code around `scripts/lib/serve-gallery.mjs`. `check-joined-label.mjs:25` hardcodes `total = 17`, which goes stale when a case is added. Further items:

- `tests/screenshots.spec.mjs` repeats the same shot steps.
- `scripts/lint-design.test.mjs` has fixture setups that bypass its own `runFilesFixture` (line 532).
- Several tests carry their own `matchMedia` stub.
- `scripts/verify-exports.mjs:95-106` has a stale header comment and an unused `dirname` import; `.design-sync/fetch-fonts.mjs:8` imports an unused `readFileSync`; the `MIME` export in the gallery server helper has no importer.

Open PR #1058 also edits `scripts/check-viewports.mjs`; rebase on it once it merges.

## What to do

- [ ] Record the case count and case labels each check script prints before the change.
- [ ] Add `runCase` and `finish` to `scripts/lib/serve-gallery.mjs` and use them in the five check scripts; keep the scripts separate.
- [ ] Derive every total from the case list, including the one in `check-joined-label.mjs`.
- [ ] Extract one shot helper in `tests/screenshots.spec.mjs`, keeping every baseline file name.
- [ ] Route the bypassing fixtures in `scripts/lint-design.test.mjs` through `runFilesFixture`.
- [ ] Add one non-shipped `matchMedia` test stub that each test imports explicitly; do not install it globally, because tests rely on jsdom having none.
- [ ] Remove the unused imports and the unused export, and correct the stale header.

## Acceptance

- The PR description shows the case count and labels of each check script before and after, and they are unchanged.
- A failing case still makes its script exit non-zero; verified once by breaking one case locally.
- The screenshot baselines and their file names are unchanged.
- The package tarball contents are unchanged, so no version bump is needed.
- `npx tsc --noEmit` and `npm test` exit 0, and the CI statuses `check` and `screenshots` are green.

## Related

- [[code-health-browser-check-scripts-shared-server]]
- [[code-health-lint-design-rule-kind-dispatch]]
- [[select-trigger-value-ellipsis]]
