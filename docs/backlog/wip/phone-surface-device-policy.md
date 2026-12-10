---
area: tooling
opened: '2026-12-10'
status: ready
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
value: normal
conventional_hours: 6
conventional_hours_by: agent
model: sonnet
model_reason: "spec section Device policy fixes every decision; scoped test-harness change following the existing devices.mjs and invariants.mjs patterns"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Device policy for the two-surface model

## Context

Roadmap [[phone-surface-archetype-family]] (spec section "Device policy") splits the baseline into a work surface and a phone surface. Today `src/testing/invariants.mjs` `checkPageInvariants` keys every phone check on `device.isMobile` alone (`measure({ mobile })`, line 671), so a work-surface page at phone width is held to the strict phone set (`tapTargets`, `phoneToolbar`, `phoneNav`), and `src/testing/devices.mjs` has only the triad `desk27`, `laptop14`, `phone`. The operator decided a tablet device at about 1180px with touch tap targets kept, and that a work surface needs only the readable minimum at phone width. This ticket is independent of the PhoneShell ticket: tests use fixture DOM with and without the marker.

## What to do

- [ ] Add `tablet` to `src/testing/devices.mjs` (1180x820, `deviceScaleFactor` 2, `hasTouch: true`, `isMobile: false`); `devices` and `playwrightProjects` become `desk27`, `laptop14`, `tablet`, `phone`; update `src/testing/devices.d.mts` and `src/testing/devices.test.ts`.
- [ ] In `src/testing/invariants.mjs` `checkPageInvariants`, stop keying phone checks on `device.isMobile` alone: run `tapTargets` (and `tapOverlap`) when `device.hasTouch` (tablet and phone), and detect a phone-surface route by `[data-slot="phone-shell"]` in the DOM, with no consumer declaration at runtime.
- [ ] Work surface at phone: only page horizontal overflow and `phoneNav` are checked; `tapTargets`, `phoneToolbar`, `scrollCue` and the phone filter sheet are skipped. Phone surface at phone: all of those are checked, plus the action bar inside the safe area above `BottomNav`.
- [ ] Add `tablet` to the `kind: "page"` loop in `scripts/check-viewports.mjs`; leave `check:app-header-phone` unchanged.
- [ ] Rename `docs/STYLE.md` "The device triad" to "The devices" and document the device set and the work/phone surface split (readable minimum vs strict), per the spec table.
- [ ] Add fixture-DOM tests in `src/testing/invariants.test.ts` for each surface, with and without the marker.

## Acceptance

- A work-surface fixture with an inline phone toolbar at phone width reports no `phoneToolbar` failure.
- The same work-surface fixture overflowing sideways at phone width still fails the page horizontal overflow check.
- A fixture containing `data-slot="phone-shell"` with an inline phone toolbar fails `phoneToolbar` at phone width.
- A 30px button fails `tapTargets` at tablet.
- `playwrightProjects` lists four devices: `desk27`, `laptop14`, `tablet`, `phone`.
- `npm test` passes and `npm run check:viewports` shows tablet for every `kind: "page"` archetype.

## Related

- [[phone-surface-archetype-family]] — the roadmap and its spec
- [[phone-tap-targets-touch-density-default]] — the 44pt rule the `tapTargets` check enforces
- [[phone-column-allocation-across-list-shapes]] — phone layout checks at the same device
- [[device-triad-check-viewports]] — the device-triad loop this extends

Consumer impact (noted, not done here): consumers get a tablet Playwright project on bump and record tablet baselines once.
