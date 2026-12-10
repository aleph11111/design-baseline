---
area: tooling
opened: '2026-12-10'
status: ready
depends_on: [phone-surface-kpi-summary]
value: normal
conventional_hours: 2.5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Add pixel baselines for kind:phone-page archetypes

## Context

`tests/screenshots.spec.mjs` loops only over MANIFEST entries with `kind === "page"`, so `kind: "phone-page"` archetypes (starting with `phone-kpi-summary`, route `#/phone/<slug>`) have no pixel baselines; they are covered by `npm run check:viewports` alone. The baseline step was dropped from the phone-kpi-summary PR because Docker was unavailable there, and a test without a recorded baseline turns CI red. The pixel baselines are recorded inside the pinned Playwright Docker image via `npm run screenshots:update`, which is why this needs a session with Docker.

## What to do

- [ ] In `tests/screenshots.spec.mjs`, add a second loop over MANIFEST entries with `kind === "phone-page"`: `page.goto(`/#/phone/${slug}`)`, wait for `[data-slot=phone-shell] h1`, then `toHaveScreenshot(`${slug}.png`)`, with the same fixed clock, `networkidle` and `document.fonts.ready` steps as the `kind: "page"` loop.
- [ ] Run that loop in the phone Playwright project only (skip it on desk27, laptop14 and tablet), so baselines land in `tests/screenshots/phone/<slug>.png` and no other device directory gains files.
- [ ] Run `npm run screenshots:update` in the pinned Docker image and commit `tests/screenshots/phone/<slug>.png` for every phone-page archetype shipped at that time.

## Acceptance

- `tests/screenshots/phone/<slug>.png` exists for every MANIFEST entry with `kind: "phone-page"`, and no other device directory contains a phone-page baseline.
- `npm run screenshots` passes in the pinned Docker image, and the CI screenshots job is green.
- Every phone-page archetype is covered by the loop, not only `phone-kpi-summary`: a later `kind: "phone-page"` MANIFEST entry without a baseline makes the screenshots run fail.
- The existing `kind: "page"` baselines are unchanged after the update (the PR diff adds only phone-page PNGs and the spec change).

## Related

- [[phone-surface-kpi-summary]] — must ship first: it adds the first `kind: "phone-page"` MANIFEST entry and the `#/phone/<slug>` demo this loop screenshots
- [[phone-surface-device-policy]] — the work/phone surface policy for the device projects
- [[phone-surface-archetype-family]] — the roadmap the phone archetypes belong to
- [[phone-screenshot-baselines-flake]] — prior phone baseline nondeterminism in CI
