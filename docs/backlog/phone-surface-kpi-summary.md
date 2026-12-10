---
area: archetypes
opened: '2026-12-10'
status: ready
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
value: normal
conventional_hours: 12
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Phone archetype phone-kpi-summary: KPI tiles, chart card, drill-in

## Context

Phase A of the phone-surface-archetype-family roadmap (spec "The family") ships one `kind: "phone-page"` archetype per phone shape. This one is `phone-kpi-summary`: a read-only screen of KPI tiles plus one chart card, where tapping a tile drills into that figure. Evidence: the controlling-app phase-D reporting phone home (operator decision 2026-12-10: read-only BI, view numbers, asset status, KPIs) and the brickshop-manager `/mobile` stat tiles. The Rule of 2 is met with one live and one decided consumer, as the spec records. Reuse the shipped `StatTile` / `StatTileRow` in `src/components/layout/` where they fit instead of forking them. The archetype renders through `PhoneFrame`, never `PageFrame` (spec "Two layers").

## What to do

- [ ] Write the role-only contract `docs/archetypes/phone-kpi-summary.md` (rules 2–3 of `docs/RULES.md`): no Tailwind classes, no primitive names, no consumer names. It states the roles: KPI tiles, one chart card, tap-to-drill, read-only.
- [ ] Ship typed primitives in `src/components/archetypes/phone-kpi-summary/`, exported as `design-baseline/archetypes/phone-kpi-summary`, rendering through `PhoneFrame`; reuse `StatTile` / `StatTileRow` where they fit.
- [ ] Add the gallery demo `src/examples/phone-kpi-summary-demo.tsx` showing every documented state (living-demos convention), including loading, empty and error through the shared state view.
- [ ] Add the `docs/archetypes/MANIFEST.json` entry with `kind: "phone-page"` and `promoted_from` naming the controlling-app phase-D phone home and the brickshop-manager `/mobile` stat tiles; bump the package minor, taking the next free minor at rebase time.
- [ ] Cover it in `npm run check:viewports` at phone, strict; record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- `design-baseline/archetypes/phone-kpi-summary` resolves and the MANIFEST lists it with `kind: "phone-page"`.
- The demo renders every documented state, and loading, empty and error render through the shared state view.
- Every tap target measures at least 44px, and `npm run check:viewports` passes at phone strictly.
- The contract contains no Tailwind classes, no primitive names and no consumer names; `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — the roadmap this ticket belongs to
- [Design spec](/docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md) — "The family" row for this archetype
