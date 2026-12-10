---
area: testing
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "scoped spec extension following the existing per-archetype loop; cause and shape are established"
roadmap: phone-surface-archetype-family
depends_on: [phone-surface-launcher, phone-surface-lookup-list, phone-surface-detail-stack, phone-surface-task-form, phone-surface-kpi-summary, phone-surface-thread, phone-surface-decision-queue, phone-surface-document-view]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:00:00Z
---

# Record phone-device pixel baselines for kind: phone-page archetypes

## Context

`tests/screenshots.spec.mjs` loops only over MANIFEST entries with `kind === "page"` and navigates to `#/a/<slug>`, waiting for `.db-content-column h1`. The `kind: "phone-page"` archetypes of roadmap `phone-surface-archetype-family` (phone-launcher, phone-lookup-list, phone-detail-stack, phone-task-form, phone-kpi-summary, phone-thread, phone-decision-queue, phone-document-view) render on `#/phone/<slug>` inside `PhoneShell`, outside `AppShell` (per ADR-0019, decision 4), so they get no pixel baseline today. Each of the eight archetype tickets deliberately skipped this shared file to avoid merge conflicts, so this ticket owns the one edit. (Their Acceptance bullets still say "record the phone pixel baseline via `npm run screenshots:update`"; whichever lands this spec change records the baselines, and the archetype PRs must not touch `tests/screenshots.spec.mjs`.)

`playwright.config.mjs` runs every test in every device project (desk27, laptop14, tablet, phone from `src/testing/devices.mjs`), so a phone-page test must be restricted to the `phone` project, or it would record desk/laptop/tablet baselines that the strict phone-only policy forbids (ADR-0019, "check:viewports checks them at the phone device only"). The npm script is `npm run screenshots` / `npm run screenshots:update` (there is no `test:screenshots`).

## What to do

- [ ] Add a second loop to `tests/screenshots.spec.mjs` over `manifest.archetypes.filter((a) => a.kind === "phone-page")`, going to `#/phone/<slug>`, with the same fixed clock, `networkidle` and `document.fonts.ready` waits as the `kind: "page"` loop and a wait selector valid for `PhoneShell` (not `.db-content-column h1`).
- [ ] Skip the loop's tests when `testInfo.project.name !== "phone"` so only the phone device records a phone-page baseline.
- [ ] Leave the `kind: "page"` loop and `list-with-detail-bulk-summary` untouched; update the header comment to name both kinds.
- [ ] Run `npm run screenshots:update` once, review the new PNGs under `tests/screenshots/phone/`, and commit only the new phone-page baselines.

## Acceptance

- `npm run screenshots` records and then matches exactly one baseline per `kind: "phone-page"` archetype, under `tests/screenshots/phone/`, and no phone-page baseline exists under desk27, laptop14 or tablet.
- The existing `kind: "page"` baselines are unchanged: the PR diff shows no modified or deleted PNG outside the new phone-page files.
- A new `kind: "phone-page"` MANIFEST entry added later is picked up by the loop with no spec edit, and a baseline is recorded for it on the next `npm run screenshots:update`.

## Related

- [[phone-surface-archetype-family]] — parent roadmap
- [[phone-surface-launcher]] — must ship first: one of the eight archetypes whose baseline this records
- [[phone-surface-lookup-list]] — must ship first: same
- [[phone-surface-detail-stack]] — must ship first: same
- [[phone-surface-task-form]] — must ship first: same
- [[phone-surface-kpi-summary]] — must ship first: same
- [[phone-surface-thread]] — must ship first: same
- [[phone-surface-decision-queue]] — must ship first: same
- [[phone-surface-document-view]] — must ship first: same
- [[phone-screenshot-baselines-flake]] — prior phone baseline stability fix
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model, `#/phone/<slug>` route
