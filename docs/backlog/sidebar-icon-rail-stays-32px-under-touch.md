---
area: layout
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 2.5
conventional_hours_by: agent
model: sonnet
model_reason: "scoped CSS lift plus one check-viewports case; cause is established (the !size-8 important override)"
depends_on: [tablet-touch-fails-44pt-tap-targets]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T14:00:00Z'
---

# Collapsed icon-mode sidebar stays 32px under touch density

## Context

`sidebarMenuButtonVariants` in `src/components/ui/sidebar.tsx` carries `group-data-[collapsible=icon]:!size-8` (and `!p-2`). The `!important` wins over the `h-11` touch lift that [[tablet-touch-fails-44pt-tap-targets]] (PR #980) adds for touch density, so on the tablet device (1180x820, `hasTouch`, `pointer: coarse`) a collapsed icon rail still measures menu buttons at 32x32, under the 44pt `tapTargets` rule. The icon rail width comes from `SIDEBAR_WIDTH_ICON = "3rem"` (`--sidebar-width-icon`, `src/components/ui/sidebar.tsx`), which a 44px button would not fit. `scripts/check-viewports.mjs` never collapses the sidebar at tablet (only the 1920 `STEPS` entry collapses it, via `Control+b`), so nothing catches this.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `sidebarMenuButtonVariants` (`src/components/ui/sidebar.tsx`), lift the icon-mode size to 44px under touch density instead of the unconditional `!size-8`, keyed to the same density signal the `h-11` lift uses, so the size and padding overrides apply to every `SidebarMenuButton` size (`default`, `sm`, `lg`) and the `aboveNav` switcher in the rail.
- [ ] Widen the icon rail width (`--sidebar-width-icon` / `SIDEBAR_WIDTH_ICON`) under touch density so the 44px buttons fit with the rail's existing padding.
- [ ] Add a tablet collapsed-sidebar case to `scripts/check-viewports.mjs`: collapse the sidebar at the tablet device (as the 1920 `STEPS` entry does, waiting for `[data-state="collapsed"]`) and run the `tapTargets` invariant on it.
- [ ] Bump `package.json` and add the `CHANGELOG.md` row per `docs/RULES.md`; regenerate screenshot baselines only if `npm run screenshots` shows an intended diff.

## Acceptance

- `npm run check:viewports` on the tablet device with the sidebar collapsed reports every menu button at 44x44 or larger and no `tapTargets` failure.
- No other collapsed-rail control (menu buttons of every size, the `aboveNav` switcher, the trigger) is under 44pt at the tablet device, not only the default-size menu buttons named here.
- Desk27 and laptop14 (non-touch) collapsed rails are unchanged at 32px.
- The new tablet collapsed-sidebar case fails when the `!size-8` override is restored.

## Related

- [[tablet-touch-fails-44pt-tap-targets]] — must ship first: it adds the touch lift in `sidebar.tsx` that this override defeats
- [[sidebar-abovenav-hidden-in-icon-rail]] — prior icon-rail fix for the `aboveNav` slot
- [[touch-density-icon-button-step]] — touch step for icon buttons
- [[app-touch-density-control-size]] — introduced the touch density provider
- [[device-triad-check-viewports]] — the device matrix `check-viewports` runs
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — compact density step; touch keeps 44pt
