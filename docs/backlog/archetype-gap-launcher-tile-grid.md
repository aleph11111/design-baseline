---
area: archetypes
opened: 2026-12-09
status: ready
value: high
conventional_hours: 6
conventional_hours_by: agent
model: opus
model_reason: "new archetype: the prop contract (tile shape, header slot actions, link-vs-sheet action) is the design deliverable"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-09T00:00:00Z
---

# Archetype gap: phone launcher tile grid for app-home pages

## Context

No `kind: page` archetype in `docs/archetypes/MANIFEST.json` fits a launcher page. Consumer brickshop-manager, `src/pages/MobileDashboard.tsx` (route `/mobile`), is an app-home: header slot actions (bell and messages popovers) above a 2-column grid of big tappable tiles (icon, title, description) that either navigate to a tool or open a sheet. It has no data table and no KPIs.

Nearest archetypes and why each misses:

- `analytics-dashboard` (`docs/archetypes/analytics-dashboard.md`) needs KPI and chart regions; these tiles are navigation, not measurements.
- `settings-sections` is form sections, not launchers.
- `list-with-detail` with `presentation=card-grid` needs rows, columns and a selection model; these tiles are static links, and one opens a sheet.

Per the baseline-first rule (CLAUDE.md, Project-Specific Notes) the consumer must not hand-roll this shape: this gap ships first, brickshop-manager bumps `design-baseline`, then builds on the export. It blocks `archetype-page-shape-migrate-mobile` in brickshop-manager.

## What to do

- [ ] Add the contract `docs/archetypes/launcher.md` (role-only, rules 2–3 of `docs/RULES.md`): a static grid of launcher tiles plus header slot actions, no data table, no KPI region.
- [ ] Ship `src/components/archetypes/launcher/` as typed props: tile list (icon, title, description, and an action that is either a link target or an open-sheet callback), a header actions slot, and a 2-column phone grid that widens on laptop and desk.
- [ ] Add the gallery demo `src/examples/launcher-demo.tsx` showing both tile actions (navigate and open-sheet) and the header actions slot, plus the MANIFEST entry with `promoted_from` naming brickshop-manager `MobileDashboard` and the package version bump.
- [ ] Keep tiles at the 44pt touch target and cover the archetype in `npm run check:viewports` at desk27, laptop14 and phone.
- [ ] Add a pixel baseline for the demo via `npm run screenshots:update`.

## Acceptance

- The launcher demo renders a 2-column tile grid at phone width, each tile showing icon, title and description.
- A tile with a link action navigates, and a tile with an open-sheet action opens the sheet instead of navigating.
- The header slot actions render above the grid and do not widen the page at phone width.
- Every tile measures at least 44px in both dimensions in `npm run check:viewports` at desk27, laptop14 and phone.
- The contract names no Tailwind classes or primitive names, and no existing archetype contract or consumer is changed.

## Related

- [[archetype-gap-work-queue-list]]
- [[archetype-gap-transaction-document]]
- [ADR-0011](/docs/adr/0011-analytics-dashboard-edit-mode.md) — variant-vs-new-archetype precedent
