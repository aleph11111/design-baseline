---
area: layout
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 5
conventional_hours_by: agent
model: opus
model_reason: "design is the deliverable: which signal (pointer type, tablet width, per-chrome) resolves touch density changes the shell contract every consumer inherits"
depends_on: [phone-surface-device-policy]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T13:00:00Z'
---

# Tablet touch viewport fails 44pt tap targets on every page archetype

## Context

The touch tablet device (1180x820, `hasTouch: true`, added by [[phone-surface-device-policy]]) fails the 44pt `tapTargets` invariant on every `kind: page` archetype. `AppShell` (`src/components/layout/AppShell.tsx`) leaves `density` unset, and the unset default in `src/components/ui/toolbar-band.tsx` (`ControlDensityProvider`) resolves to touch only below `md`. At 1180px the sidebar links measure 239x32, the workspace switcher 199x36 and default-size controls 32-36px, all under 44pt. `scripts/check-viewports.mjs` carries a tablet-scoped known gap, `TABLET_GAPS` (`tapTargets`), until this is fixed; that constant is introduced by the device-policy ticket, so this ticket cannot start before it lands. Found while shipping that ticket.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Make the unset `AppShell` density resolve to touch when the viewport is below `md` OR `(pointer: coarse)` matches, in the one place the default is derived (`ControlDensityProvider` in `src/components/ui/toolbar-band.tsx`), so the sidebar links, workspace switcher and every default-size control lift to `lg` together. Add a separate `matchMedia('(pointer: coarse)')` subscription there (same jsdom no-matchMedia guard) and resolve `isMobile || coarse`; do not widen `useIsMobile` (`src/hooks/use-mobile.ts`) — its other callers mean width. Use `pointer`, not `any-pointer`, so touch laptops with a trackpad (`pointer: fine`) stay compact.
- [ ] Delete `TABLET_GAPS` from `scripts/check-viewports.mjs` so `tapTargets` is enforced on the tablet device for every `kind: page` archetype.
- [ ] Update `docs/STYLE.md` "App touch density" for the new default (wording: "coarse primary pointer", not "touch device"), and note in [ADR 0017](/docs/adr/0017-compact-density-step.md) terms that the compact step now also yields on coarse pointers (it is keyed to density, not breakpoint).
- [ ] Bump `package.json` and add the `CHANGELOG.md` row per `docs/RULES.md` (default density behaviour changes for consumers); regenerate screenshot baselines only if `npm run screenshots` shows an intended diff.

## Acceptance

- `npm run check:viewports` on the tablet device reports no `tapTargets` failure, and `TABLET_GAPS` no longer exists in `scripts/check-viewports.mjs`.
- No other chrome or control on any `kind: page` archetype is under 44pt at the tablet device, not only the sidebar links and workspace switcher named here.
- Desk27 and laptop14 (no touch) are unchanged: the compact step still applies there, and the `laptop14Window` / width-sweep devices in `src/testing/devices.mjs` stay compact.

## Related

- [[phone-surface-device-policy]] — must ship first: it adds the tablet device and the `TABLET_GAPS` constant this ticket removes
- [[phone-tap-targets-touch-density-default]] — set the below-`md` touch default this ticket extends
- [[app-touch-density-control-size]] — introduced `AppShell density="touch"` and the provider
- [[compact-density-step-md-up]] — compact step keyed to density, interacts with touch
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — compact density step; touch keeps 44pt

## Decision

Resolved 2026-12-10 by independent review (operator delegated the call): unset density follows `(pointer: coarse)` in addition to below `md`. Verified: Playwright 1.63 Chromium with `hasTouch: true, isMobile: false` at 1180x820 matches `(pointer: coarse)` and `(hover: none)`; the laptop14 config gives `pointer: fine`, so `src/testing/devices.mjs` needs no change. Rejected: a wider breakpoint (cannot tell a 1180px tablet from a 1133px laptop window, loses ADR-0017's compact step on desktop windows) and per-chrome rules (repeats the pattern [[app-touch-density-control-size]] retired). Known edge: an iPad with a trackpad reports `pointer: fine` and stays compact — accepted. First paint shows one compact frame before the effect switches, same as phones today — accepted.
