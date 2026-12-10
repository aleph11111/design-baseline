---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 6
conventional_hours_by: agent
model: opus
model_reason: "new phone archetype: the prop contract (tile shape, header slot actions, link-vs-sheet action) is the design deliverable"
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T10:00:00Z
---

# Phone archetype launcher: tile grid with header actions

## Context

The phone-surface family (roadmap `phone-surface-archetype-family`, spec `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`, section "The family") ships `phone-launcher`: header slot actions (for example bell and messages popovers) above a 2-column grid of large tiles (icon, title, description). Each tile action is either a link target or an open-sheet callback. It is a `kind: "phone-page"` archetype and renders through `PhoneFrame`, never `PageFrame`.

Evidence for `promoted_from` (Rule of 2 met): brickshop-manager `/mobile` (`src/pages/MobileDashboard.tsx`), behandlungskompass portal home `/portal` (task cards), controlling-app phase-D phone home (operator decision 2026-12-10). Supersedes the work-surface gap ticket [[archetype-gap-launcher-tile-grid]]; that ticket is discarded separately.

## What to do

- [ ] Add the role-only contract `docs/archetypes/phone-launcher.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, no primitive names, no consumer names): header actions slot plus a tile grid, no data table, no KPI region.
- [ ] Ship typed primitives in `src/components/archetypes/phone-launcher/`, exported as `design-baseline/archetypes/phone-launcher`: tile list (icon, title, description, and an action that is either a link target or an open-sheet callback) and a header actions slot, rendering through `PhoneFrame`.
- [ ] Add the gallery demo `src/examples/phone-launcher-demo.tsx` showing every documented state (link tile, open-sheet tile, header actions, loading, empty, error) with loading/empty/error rendered through the shared state view.
- [ ] Add the MANIFEST entry with kind `"phone-page"` and `promoted_from` naming the consumer evidence above, and bump the package minor version, taking the next free minor at rebase time (spec "Versions and parallel branches").
- [ ] Keep every tap target at least 44px, cover the archetype in `npm run check:viewports` at the phone device (strict), and record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- The demo renders a 2-column tile grid at phone width, each tile showing icon, title and description.
- A tile with a link action navigates, and a tile with an open-sheet action opens the sheet instead of navigating.
- The header slot actions render above the grid and do not widen the page at phone width.
- Every tap target measures at least 44px in `npm run check:viewports` at phone, and loading, empty and error render through the shared state view, never a full-page spinner.
- `npm test` and `npx tsc --noEmit` pass; the contract names no Tailwind classes, primitive names or consumer names, and no existing archetype is changed.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — parent roadmap
- [[archetype-gap-launcher-tile-grid]] — superseded work-surface gap ticket (shape detail)
- [ADR-0001](/docs/adr/0001-grandfather-authored-report-calendar.md) — baseline ships archetypes from evidenced consumer shapes
