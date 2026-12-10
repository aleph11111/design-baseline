---
area: tooling
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 4
conventional_hours_by: agent
model: sonnet
model_reason: "scoped density-resolution change following the existing AppShell touch-density pattern in docs/STYLE.md"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Touch density for the tablet device in AppShell

## Context

The `tablet` device (1180x820, `hasTouch`, added by [[phone-surface-device-policy]], PR #955) runs the 44pt `tapTargets` check in `src/testing/invariants.mjs`. `AppShell` resolves density to touch only below `md` ("App touch density", `docs/STYLE.md`), so at 1180px the sidebar links (239x32), the workspace switcher (199x36) and default-size controls are 32-36px, and every `kind: "page"` archetype breaches `tapTargets` at tablet. `scripts/check-viewports.mjs` carries a tablet-scoped known gap (`TABLET_GAPS`, `tapTargets`) so CI stays green until this ships.

## What to do

- [ ] Make `AppShell` and `ControlDensityProvider` resolve touch density on touch devices at tablet width (coarse pointer, or a width rule), keeping an explicit `density` prop winning at every width.
- [ ] Delete `TABLET_GAPS` and its `checkPageInvariants` wrapper from `scripts/check-viewports.mjs`.
- [ ] Update "App touch density" in `docs/STYLE.md`, add a `CHANGELOG.md` entry and bump `package.json`.

## Acceptance

- `npm run check:viewports` passes with no known-gap warning for `tapTargets` at tablet on every `kind: "page"` archetype.
- A 30px button still fails `tapTargets` at tablet in the `invariants.test.ts` fixture.
- Desk27 and laptop14 pixel baselines are unchanged after the density change.

## Related

- [[phone-surface-device-policy]] — adds tablet and the known gap this removes
- [[phone-tap-targets-touch-density-default]] — the 44pt rule and the touch-below-`md` default
