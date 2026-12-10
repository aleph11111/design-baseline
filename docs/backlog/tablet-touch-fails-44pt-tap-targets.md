---
area: layout
opened: '2026-12-10'
status: needs-enrichment
value: normal
conventional_hours: 5
conventional_hours_by: agent
model: opus
model_reason: "design is the deliverable: which signal (pointer type, tablet width, per-chrome) resolves touch density changes the shell contract every consumer inherits"
depends_on: [phone-surface-device-policy]
gate:
  score: 4
  passed: [title, context, what-to-do, acceptance, related]
  failed:
    - open_question: "unresolved Open question caps readiness at 4"
  graded_at: '2026-12-10T00:00:00Z'
---

# Tablet touch viewport fails 44pt tap targets on every page archetype

## Context

The touch tablet device (1180x820, `hasTouch: true`, added by [[phone-surface-device-policy]]) fails the 44pt `tapTargets` invariant on every `kind: page` archetype. `AppShell` (`src/components/layout/AppShell.tsx`) leaves `density` unset, and the unset default in `src/components/ui/toolbar-band.tsx` (`ControlDensityProvider`) resolves to touch only below `md`. At 1180px the sidebar links measure 239x32, the workspace switcher 199x36 and default-size controls 32-36px, all under 44pt. `scripts/check-viewports.mjs` carries a tablet-scoped known gap, `TABLET_GAPS` (`tapTargets`), until this is fixed; that constant is introduced by the device-policy ticket, so this ticket cannot start before it lands. Found while shipping that ticket.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Make the unset `AppShell` density resolve to touch on coarse-pointer devices as well as below `md`, in the one place the default is derived (`ControlDensityProvider` in `src/components/ui/toolbar-band.tsx`), so the sidebar links, workspace switcher and every default-size control lift to `lg` together.
- [ ] Delete `TABLET_GAPS` from `scripts/check-viewports.mjs` so `tapTargets` is enforced on the tablet device for every `kind: page` archetype.
- [ ] Update `docs/STYLE.md` "App touch density" for the new default, and note in [ADR 0017](/docs/adr/0017-compact-density-step.md) terms that the compact step now also yields on coarse pointers (it is keyed to density, not breakpoint).
- [ ] Bump `package.json` and add the `CHANGELOG.md` row per `docs/RULES.md` (default density behaviour changes for consumers); regenerate screenshot baselines only if `npm run screenshots` shows an intended diff.

## Acceptance

- `npm run check:viewports` on the tablet device reports no `tapTargets` failure, and `TABLET_GAPS` no longer exists in `scripts/check-viewports.mjs`.
- No other chrome or control on any `kind: page` archetype is under 44pt at the tablet device, not only the sidebar links and workspace switcher named here.
- Desk27 and laptop14 (no touch) are unchanged: the compact step still applies there.

## Related

- [[phone-surface-device-policy]] — must ship first: it adds the tablet device and the `TABLET_GAPS` constant this ticket removes
- [[phone-tap-targets-touch-density-default]] — set the below-`md` touch default this ticket extends
- [[app-touch-density-control-size]] — introduced `AppShell density="touch"` and the provider
- [[compact-density-step-md-up]] — compact step keyed to density, interacts with touch
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — compact density step; touch keeps 44pt

## Open question

Which signal lifts density to touch at tablet width? Defaulted to the Recommended option; alternatives kept for review:

- (Recommended) Unset density follows `(pointer: coarse)` in addition to below `md`: one rule at the shared default, device-true, covers tablets of any width. Unconfirmed: that Playwright `hasTouch: true` with `isMobile: false` makes `pointer: coarse` match; verify before relying on it.
- Width-based: raise the touch breakpoint to cover 1180px. Simple, but also roomy-fies touch-less narrow desktop windows.
- Per-chrome: lift only sidebar links, workspace switcher and default controls via their own touch rules. No default change, but repeats the per-call-site pattern `app-touch-density-control-size` retired.
