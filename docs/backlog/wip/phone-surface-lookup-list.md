---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 8
conventional_hours_by: agent
model: opus
model_reason: "new phone archetype: the remote-query state contract and the fallback-panel slot are the design deliverable"
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T10:00:00Z
---

# Phone archetype lookup list: pinned search and card rows

## Context

The phone-surface family (roadmap `phone-surface-archetype-family`, spec `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`, section "The family") ships `phone-lookup-list`: a pinned search input with an optional type filter, a stack of tappable multi-field card rows (label/value fields, navigate-on-tap chevron), remote-query states driven by typing (idle with no query yet, loading, no-match, results), and an optional secondary fallback panel ("also found" / external lookup) below the results, absent when not passed.

It is a new `kind: "phone-page"` archetype, not a `list-with-detail` variant: it renders through `PhoneFrame` rather than `PageFrame`, and the phone shape is a remote query driven by typing, not a filter over loaded rows (the spec records this).

Evidence for `promoted_from` (Rule of 2 met): brickshop-manager `/mobile/items` (`MobileItemSearch`), `/mobile/lots/find` (`MobileLotFind`), `/box-finder`; behandlungskompass `/portal/person-waehlen`. Supersedes [[archetype-gap-phone-search-lookup-list]], which proposed the variant cut; that ticket is discarded separately.

## What to do

- [ ] Add the role-only contract `docs/archetypes/phone-lookup-list.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, no primitive names, no consumer names), including the four query states and the optional fallback panel.
- [ ] Ship typed primitives in `src/components/archetypes/phone-lookup-list/`, exported as `design-baseline/archetypes/phone-lookup-list`, rendering through `PhoneFrame`: pinned search slot with optional type filter, multi-field card row with navigate-on-tap chevron, query-state props, optional fallback panel.
- [ ] Add the gallery demo `src/examples/phone-lookup-list-demo.tsx` showing every documented state (idle, loading, no-match, results, fallback panel present and absent, error) with loading/empty/error through the shared state view.
- [ ] Add the MANIFEST entry with kind `"phone-page"` and `promoted_from` naming the consumer evidence above, and bump the package minor version, taking the next free minor at rebase time.
- [ ] Keep every tap target at least 44px, cover the archetype in `npm run check:viewports` at the phone device (strict), and record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- The demo renders the pinned search input, which stays visible while the result stack scrolls at phone width.
- The demo shows idle, loading, no-match and results states, each rendering through the shared state view, never a full-page spinner.
- Each card row shows its label/value fields and navigates on tap; the fallback panel renders below the results and is absent when the consumer passes none.
- Every tap target measures at least 44px in `npm run check:viewports` at phone.
- `npm test` and `npx tsc --noEmit` pass; the contract names no Tailwind classes, primitive names or consumer names, and `list-with-detail` is unchanged.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — parent roadmap
- [[archetype-gap-phone-search-lookup-list]] — superseded gap ticket (shape detail)
- [ADR-0001](/docs/adr/0001-grandfather-authored-report-calendar.md) — baseline ships archetypes from evidenced consumer shapes
