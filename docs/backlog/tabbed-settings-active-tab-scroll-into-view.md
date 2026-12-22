---
area: archetypes
opened: 2026-12-22
status: ready
value: normal
conventional_hours: 4
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-22T12:00:00Z
---

# Tabbed-settings shell leaves the active tab off-screen on phone deep links

## Context

`SettingsPageShell` (`src/components/archetypes/tabbed-settings/SettingsPageShell.tsx`) shows its tab strip as a horizontally scrolling row on a phone (390 px). Opening the page with a later tab active (for example `?tab=korrekturen`, the 7th of 7 tabs) renders that tab body but leaves the strip scrolled to the start: no visible tab is marked active, so the user cannot tell which tab they are on. Reported repro: controlling-app `/workspace/stammdaten?tab=korrekturen` at 390x844 (that repo's `frontend/src/app/workspace/stammdaten/page.tsx`). The shell has no `scrollIntoView` call. On a phone the strip sits inside two nested `ScrollCue` scrollers: the shell's own, and the one around the view switch in `MobileBand` (`src/components/layout/ToolbarBand.tsx`).

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `SettingsPageShell`, scroll the active tab trigger into view on mount and whenever the active tab changes, for both the controlled (`tab`) and uncontrolled (`defaultTab`) forms.
- [ ] Add tests to `SettingsPageShell.test.tsx` and bump the `package.json` version (per `docs/RULES.md` rule 11), plus the `tabbed-settings` MANIFEST version if the version checks require it.

## Acceptance

- At 390 px in a real browser, opening the shell with a later tab active shows that tab's trigger inside the visible part of the strip, not hidden under the right-edge fade.
- After the active tab changes through the controlled `tab` prop, the strip shows the newly active trigger.
- A test in `SettingsPageShell.test.tsx` fails if the scroll call is missing on mount or on tab change.
- Every tab position under both `tab` and `defaultTab` shows its active trigger, not only the last tab of the reported page.
- The vertical scroll position of the page is unchanged by the strip scrolling.

## Related

- [[tabbed-settings-tabs-to-viewswitch-slot]]
- [[feed-master-detail-narrow-focus-scroll-loss]]
- [ADR-0008](/docs/adr/0008-one-page-frame-slot-owned-placement.md) — the tab strip is the frame's `viewSwitch`
