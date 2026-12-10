---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 6
conventional_hours_by: agent
model: opus
model_reason: "new phone archetype: the card and fact prop contract is the design deliverable"
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T10:00:00Z
---

# Phone archetype detail stack: read-only card stack

## Context

The phone-surface family (roadmap `phone-surface-archetype-family`, spec `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`, section "The family") ships `phone-detail-stack`: a read-only stack of cards (title, label/value facts, status badge) with an optional `PhoneFrame` action bar for one primary action. It is a `kind: "phone-page"` archetype and renders through `PhoneFrame`, never `PageFrame`.

Evidence for `promoted_from` (Rule of 2 met): brickshop-manager `/mobile/items/:id`, `/mobile/lots/:lotId`, `/mobile/storage/:boxCode`; behandlungskompass `/portal/plan`, `/portal/plan/[strecke]/[step]`; controlling-app phase-D asset status. It replaces the behandlungskompass portal's hand-patched rounded-2xl card override.

## What to do

- [ ] Add the role-only contract `docs/archetypes/phone-detail-stack.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, no primitive names, no consumer names).
- [ ] Ship typed primitives in `src/components/archetypes/phone-detail-stack/`, exported as `design-baseline/archetypes/phone-detail-stack`, rendering through `PhoneFrame`: card list with title, label/value facts and status badge, plus the optional single primary action in the action bar.
- [ ] Add the gallery demo `src/examples/phone-detail-stack-demo.tsx` showing every documented state (multiple cards, status badges, with and without the action bar, loading, empty, error) with loading/empty/error through the shared state view.
- [ ] Add the MANIFEST entry with kind `"phone-page"` and `promoted_from` naming the consumer evidence above, and bump the package minor version, taking the next free minor at rebase time.
- [ ] Keep every tap target at least 44px, cover the archetype in `npm run check:viewports` at the phone device (strict), and record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- The demo renders cards showing title, label/value facts and a status badge at phone width without horizontal overflow.
- The action bar is absent when no action is passed, and shows exactly one primary action above the bottom navigation inside the safe area when passed.
- Loading, empty and error render through the shared state view, never a full-page spinner.
- Every tap target measures at least 44px in `npm run check:viewports` at phone.
- `npm test` and `npx tsc --noEmit` pass; the contract names no Tailwind classes, primitive names or consumer names.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — parent roadmap
- [ADR-0001](/docs/adr/0001-grandfather-authored-report-calendar.md) — baseline ships archetypes from evidenced consumer shapes
