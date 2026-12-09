---
area: archetypes
opened: 2026-12-09
status: needs-enrichment
value: high
conventional_hours: 12
conventional_hours_by: agent
model: opus
model_reason: "variant-vs-new-archetype and the async search-slot contract are design decisions; wrong cut forks the consumer shape"
gate:
  score: 4
  passed: [title, context, what-to-do, acceptance, related]
  failed:
    - open_question: "unresolved Open question caps readiness at 4 until the operator confirms variant vs new archetype"
  graded_at: 2026-12-09T00:00:00Z
---

# Archetype gap: phone search-as-you-type lookup list

## Context

Consumer brickshop-manager has two phone screens with one shape: `src/pages/MobileLotFind.tsx` (`/mobile/lots/find`) and `src/pages/MobileItemSearch.tsx` (`/mobile/items`). Shape: back header, a sticky search input (plus an optional type filter), a stack of tappable card rows that each navigate to a detail screen, loading / empty / no-match states, and a secondary "also found" / external-fallback panel below the results. No `kind: page` archetype in `docs/archetypes/MANIFEST.json` covers it, so the consumer's ticket `archetype-page-shape-migrate-mobile` is blocked on this gap (the consumer never hand-rolls the shape).

Nearest archetypes, and why each falls short:

- `list-with-detail` (`docs/archetypes/list-with-detail.md`): already ships a sticky toolbar search slot (`ListWithDetailShell.tsx`), `presentation="action-row"` (the "mobile / pick-an-item shape", one data column), a `filtered-empty` copy mode and shell loading/empty/error slots. What it does not cover: a multi-field card row on a phone (action-row is identifier + one field + chevron), a secondary results panel below the list, and a search that is a remote query driven by typing rather than a filter over loaded rows. Consumer tests assert card rows, so the card presentation must survive the migration.
- `feed-inbox`: chronological events with read state, not search results.
- `grouped-list`: sections by taxonomy, not a flat ranked result stack.

## What to do

- [ ] Read `list-with-detail`'s `action-row` presentation and sticky toolbar first, and name in the contract which of the five consumer needs they already meet, so the gap is only what is genuinely missing.
- [ ] Extend the `list-with-detail` contract `docs/archetypes/list-with-detail.md` (role-only, rules 2–3 of `docs/RULES.md`) with a phone lookup variant: sticky search slot with optional type filter, card-row presentation with several label/value fields and a navigate-on-tap chevron, remote-query states (idle, loading, empty, no-match) and a secondary "also found" / external-fallback panel slot below the results.
- [ ] Ship it in `src/components/archetypes/list-with-detail/` as typed props, a gallery demo in `src/examples/list-with-detail-demo.tsx` showing every state (idle, loading, results, no-match, fallback panel), a MANIFEST version bump and a package version bump (variant per [ADR-0011](/docs/adr/0011-analytics-dashboard-edit-mode.md)).
- [ ] Cover the variant in `npm run check:viewports` at the phone device of the triad, asserting the search stays pinned below the app header while results scroll and no tap target falls under the touch minimum.

## Acceptance

- The `list-with-detail` demo renders the phone lookup variant with a pinned search input that stays visible while the result stack scrolls.
- The demo shows loading, empty (no query yet), no-match and results states, each rendering through the shared state-view, never a full-page spinner.
- Each card row shows its label/value fields and navigates on tap; the secondary fallback panel renders below the results and is absent when the consumer passes none.
- The contract names no Tailwind classes or primitive names, and existing `table`, `card-grid` and `action-row` consumers are unchanged.
- `npm run check:viewports` passes at phone width with the new demo included.

## Related

- [[archetype-gap-list-with-detail-back-link]] — back-header precedent on the same archetype
- [[list-with-detail-toolbar-search-never-reaches-max-width]] — sticky toolbar search behaviour
- [[phone-tap-targets-touch-density-default]] — touch-target floor the card rows must meet
- [[archetype-gap-work-queue-list]] — precedent: consumer shape shipped as a variant, consumer blocked until it ships
- [ADR-0011](/docs/adr/0011-analytics-dashboard-edit-mode.md) — variant versus new archetype precedent
- [ADR-0001](/docs/adr/0001-grandfather-authored-report-calendar.md) — baseline ships archetypes from evidenced consumer shapes

## Open question

Variant of `list-with-detail` (recommended: it already owns the sticky search slot, `action-row`, and state slots, and ADR-0011 treats such shapes as variants) versus a new `kind: page` archetype (e.g. `lookup-list`) if the remote-query and fallback-panel contract proves to diverge from a filtered table. Asserted above as the variant; the operator confirms before `/feat`.
