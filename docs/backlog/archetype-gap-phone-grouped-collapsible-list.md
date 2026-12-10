---
area: archetypes
opened: 2026-12-10
status: needs-enrichment
value: normal
conventional_hours: 8
conventional_hours_by: agent
model: opus
model_reason: "variant-vs-new-archetype and the group/row prop contract are design decisions; a wrong cut forks the consumer shape"
gate:
  score: 4
  passed: [title, context, what-to-do, acceptance, related]
  failed:
    - open_question: "unresolved Open question caps readiness at 4 until the operator confirms new archetype vs variant"
  graded_at: 2026-12-10T00:00:00Z
---

# Archetype gap: phone plan list grouped by phase with collapsible groups

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/plan/page.tsx` (patient portal plan, phone surface). Shape: a stack of collapsible sections, one per treatment phase (finished phases collapsed by default), each holding a list of tappable step rows with a status icon that link to a step detail screen. Below the phases: a collapsible version-changes list and a separate reminder list. No `kind: "phone-page"` archetype in `docs/archetypes/MANIFEST.json` covers it, so the consumer's page cannot adopt the phone surface without hand-rolling the shape, which the baseline forbids.

Nearest archetypes, and why each falls short (all `kind: "phone-page"`, [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md)):

- `phone-detail-stack` (`docs/archetypes/phone-detail-stack.md`): read-only cards of label/value facts; no collapsing, no tappable link rows. Its promotion cited `/portal/plan` as evidence, but the shipped cards cover only the plan's facts, not the grouped step list.
- `phone-lookup-list` (`docs/archetypes/phone-lookup-list.md`): one flat, ranked, search-driven result stack; no groups, and its contract names grouped sections as the neighbour it is not.
- `phone-decision-queue`: one card at a time.
- `grouped-list` (`src/components/archetypes/grouped-list`): sectioned by taxonomy but a work-surface `kind: page` archetype, not a phone-surface one.

Missing: a grouped, collapsible, row-link list on the phone surface, with per-group default-open state, a status icon per row, and secondary collapsible/plain lists beneath the groups.

## What to do

- [ ] Add the role-only contract `docs/archetypes/phone-grouped-list.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, no primitive names, no consumer names), stating when to pick it over `phone-detail-stack`, `phone-lookup-list` and `grouped-list`.
- [ ] Ship the typed export `design-baseline/archetypes/phone-grouped-list` under `src/components/archetypes/phone-grouped-list/`: renders through `PhoneFrame`, props for groups (title, default-open flag, rows), rows (label, status icon, `href`, optional secondary text), and trailing secondary lists.
- [ ] Add the sandbox demo `src/examples/phone-grouped-list-demo.tsx` covering a collapsed finished group, an open active group and a trailing collapsible list, and the MANIFEST entry with `promoted_from` naming the consumer shapes that evidence it (per the baseline's evidence-first rule).
- [ ] Collapsible headers and link rows meet the touch-target default (per [[phone-tap-targets-touch-density-default]]) and expose expanded state to assistive tech.

## Acceptance

- The `phone-grouped-list` demo renders at the phone device with finished groups collapsed and the active group open, each row showing its status icon and navigating via its link.
- Toggling a group header expands and collapses its rows and updates the expanded state exposed to assistive tech.
- The archetype renders through `PhoneFrame`, and `npm test` plus `npx tsc --noEmit` pass with the new export listed in MANIFEST.
- The contract doc names no Tailwind classes, primitive names or consumer names, and the phone lint accepts a page built on the export.

## Related

- [[archetype-gap-phone-search-lookup-list]] — sibling phone gap, same variant-vs-new question
- [[phone-surface-detail-stack]] — nearest shipped archetype; cited `/portal/plan` as evidence
- [[phone-surface-lookup-list]] — flat-list neighbour
- [[phone-surface-decision-queue]] — one-card neighbour
- [[phone-surface-archetype-family]] — roadmap that owns the phone family
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — two-surface model

## Open question

New `phone-grouped-list` archetype (Recommended: group/row contract differs from every shipped phone archetype, and bolting groups onto `phone-lookup-list` would contradict its flat-ranked-stack contract) vs a `grouped` variant of `phone-lookup-list` or `phone-detail-stack`. Auto-resolved to the new-archetype default; confirm before `/feat`. Also confirm the second consumer shape for `promoted_from` (only behandlungskompass is evidenced here).
