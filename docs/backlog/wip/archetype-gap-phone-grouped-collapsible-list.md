---
area: archetypes
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 8
conventional_hours_by: agent
model: sonnet
model_reason: "decision settled (additive v1.1 of phone-detail-stack); scoped extension following the shipped archetype pattern"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T17:00:00Z'
---

# phone-detail-stack v1.1: link-row cards and collapsible cards for the portal plan

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/plan/page.tsx` (patient portal plan, phone surface). Shape: a stack of collapsible sections, one per treatment phase (finished phases collapsed by default), each holding a list of tappable step rows with a status icon that link to a step detail screen. Below the phases: a collapsible version-changes list and a separate reminder list. No `kind: "phone-page"` archetype in `docs/archetypes/MANIFEST.json` covers it, so the consumer's page cannot adopt the phone surface without hand-rolling the shape, which the baseline forbids.

Nearest archetypes, and why each falls short (all `kind: "phone-page"`, [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md)):

- `phone-detail-stack` (`docs/archetypes/phone-detail-stack.md`): read-only cards of label/value facts; no collapsing, no tappable link rows. Its promotion cited `/portal/plan` as evidence, but the shipped cards cover only the plan's facts, not the grouped step list.
- `phone-lookup-list` (`docs/archetypes/phone-lookup-list.md`): one flat, ranked, search-driven result stack; no groups, and its contract names grouped sections as the neighbour it is not.
- `phone-decision-queue`: one card at a time.
- `grouped-list` (`src/components/archetypes/grouped-list`): sectioned by taxonomy but a work-surface `kind: page` archetype, not a phone-surface one.

Missing: a grouped, collapsible, row-link list on the phone surface, with per-group default-open state, a status icon per row, and secondary collapsible/plain lists beneath the groups.

## What to do

- [ ] Extend the role-only contract `docs/archetypes/phone-detail-stack.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, primitive or consumer names) with two additive options: a card body of link rows as an alternative to label/value facts, and collapsible cards.
- [ ] In `src/components/archetypes/phone-detail-stack/`, add a card `rows` body: each row has a label, a status icon derived from the shared tone, an `href` and optional secondary text. Add optional `collapsible` and `defaultOpen` on a card; a collapsible card's header is a 44px toggle exposing `aria-expanded`.
- [ ] Add a demo state to the phone-detail-stack demo covering a collapsed finished card, an open active card of link rows, and a trailing collapsible card.
- [ ] Append the evidencing behandlungskompass pages to the MANIFEST `promoted_from` of phone-detail-stack: `src/app/(portal)/portal/plan/page.tsx`, `src/app/(portal)/portal/page.tsx` (link rows, lines 89 and 112), `src/app/(portal)/portal/plan/[strecke]/[step]/page.tsx:60` and `src/app/(portal)/portal/entscheidung/[strecke]/decision-form.tsx:163` (collapsible `<details>`). Bump the archetype minor version.
- [ ] Bump `package.json` and add the `CHANGELOG.md` row per `docs/RULES.md` rule 11.

## Acceptance

- The phone-detail-stack demo renders at the phone device with a collapsed finished card and an open active card, each row showing its status icon and navigating via its link.
- Toggling a collapsible card header expands and collapses its body and updates `aria-expanded`.
- Existing phone-detail-stack pages and demos render unchanged (the change is additive); no new MANIFEST slug is added.
- `npm test` and `npx tsc --noEmit` pass, and the phone lint accepts a page built on the extended export.

## Related

- [[archetype-gap-phone-search-lookup-list]] — sibling phone gap, same variant-vs-new question
- [[phone-surface-detail-stack]] — nearest shipped archetype; cited `/portal/plan` as evidence
- [[phone-surface-lookup-list]] — flat-list neighbour
- [[phone-surface-decision-queue]] — one-card neighbour
- [[phone-surface-archetype-family]] — roadmap that owns the phone family
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — two-surface model

## Decision

Resolved 2026-12-10 by independent review (operator delegated the call): additive v1.1 of `phone-detail-stack`, no new `phone-grouped-list` slug. The Rule of 2 fails for a new archetype: no second consumer has a grouped, collapsible list of link rows (brickshop's Mobile*/Box* pages collapse nothing; `BoxContents` rows open action menus; controlling-app's phone plan puts its asset list on the flat `phone-lookup-list`). `/portal/plan` is one record seen as groups, which is what detail-stack covers, and each new piece (link rows in cards, collapsible blocks) is evidenced on two or more behandlungskompass pages. A variant of `phone-lookup-list` was rejected: its contract is one flat, ranked result stack.
