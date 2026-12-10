---
area: archetypes
opened: 2026-12-10
status: ready
depends_on: [archetype-gap-phone-grouped-collapsible-list]
value: normal
conventional_hours: 8
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# Archetype gap: phone detail stack prose cards and disclosure

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/plan/[strecke]/[step]/page.tsx` (patient portal step explanation, phone surface). Shape: back header, a hint card, a short-form text block with headings, one expandable long-form disclosure (its open event must be observable by the consumer), and a cost card; no action. No `phone-page` archetype in `docs/archetypes/MANIFEST.json` covers it, so the consumer page is blocked on this gap (the consumer never hand-rolls the shape).

Nearest archetypes, and why each falls short:

- `phone-detail-stack` (`docs/archetypes/phone-detail-stack.md`): card stack under the phone back header with an optional single action bar, which matches the frame and the no-action case. But a card holds only titled label/value facts with an optional status chip: no prose or children content card, no headings inside a card, no disclosure.
- `phone-document-view`: a PDF only, not prose.

The user's framing is the cut: extend `phone-detail-stack` with prose/children content cards and a disclosure, not a new archetype. Both phone-surface pages stay in one family per ADR-0019.

## What to do

- [ ] Add a prose (children) card to `phone-detail-stack`: a titled card whose body is consumer-supplied content (short text with headings), alongside the existing facts card, in reading order within the one stack.
- [ ] Add a disclosure to `phone-detail-stack`: a card or card section that collapses long-form text, closed by default, with an `onOpenChange`-style callback so the consumer can observe the open event.
- [ ] Update the contract `docs/archetypes/phone-detail-stack.md` (role-only wording, no Tailwind classes), bump the MANIFEST version, and add a living demo in `src/examples/phone-detail-stack-demo.tsx` showing hint card, prose card, disclosure and cost card with no action bar.
- [ ] Keep the prose and disclosure content wrapping inside the card so it never widens the page, matching the facts-row rule.

## Acceptance

- The `phone-detail-stack` export renders a prose card and a disclosure in the same stack as facts cards, and the demo shows the behandlungskompass step shape with no action bar.
- Opening the disclosure calls the consumer's open callback with the new state, and the disclosure is closed on first render.
- Long prose and long disclosure text wrap inside the card and do not widen the page at the phone device (390px).
- Existing facts-only usages of `phone-detail-stack` are unchanged.

## Related

- [[archetype-gap-phone-grouped-collapsible-list]] — must ship first: it adds collapsible cards to the same `phone-detail-stack` export; build the disclosure on that collapsible card instead of a second collapse mechanism

- [[phone-surface-detail-stack]]
- [[phone-surface-document-view]]
- [[phone-surface-archetype-family]]
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface two-surface model
