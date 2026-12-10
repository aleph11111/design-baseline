---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 7
conventional_hours_by: agent
model: opus
model_reason: "new phone archetype: the submit/pending/error contract with the pinned action bar is the design deliverable"
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T10:00:00Z
---

# Phone archetype task form: pinned primary action

## Context

The phone-surface family (roadmap `phone-surface-archetype-family`, spec `docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md`, section "The family") ships `phone-task-form`: a single-column form whose primary action is pinned in `PhoneFrame`'s sticky action bar, with states submit, pending (shown on the button) and error (inline above the bar; the bar never disappears on error). It is a `kind: "phone-page"` archetype and renders through `PhoneFrame`, never `PageFrame`.

Evidence for `promoted_from` (Rule of 2 met): brickshop-manager `/mobile/lots/new`, `/mobile/lots/photos`, `/box-checker`; behandlungskompass `/portal/entscheidung/[strecke]`, whose hand-built sticky action bar (`decision-form.tsx:11`) this retires.

## What to do

- [ ] Add the role-only contract `docs/archetypes/phone-task-form.md` (rules 2-3 of `docs/RULES.md`: no Tailwind classes, no primitive names, no consumer names), including the submit, pending and error states.
- [ ] Ship typed primitives in `src/components/archetypes/phone-task-form/`, exported as `design-baseline/archetypes/phone-task-form`, rendering through `PhoneFrame`: single-column form body, primary action in the sticky action bar, pending state on the button, inline error slot above the bar.
- [ ] Add the gallery demo `src/examples/phone-task-form-demo.tsx` showing every documented state (idle, pending, inline error, loading, empty) with loading/empty/error through the shared state view.
- [ ] Add the MANIFEST entry with kind `"phone-page"` and `promoted_from` naming the consumer evidence above, and bump the package minor version, taking the next free minor at rebase time.
- [ ] Keep every tap target at least 44px, cover the archetype in `npm run check:viewports` at the phone device (strict), and record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- The demo renders a single-column form with the primary action pinned in the action bar, which stays visible while the form scrolls.
- While submitting, the button shows pending and the bar remains; on error the message renders inline above the bar and the bar does not disappear.
- The action bar sits inside the safe area above the bottom navigation, so content never scrolls under it.
- Every tap target measures at least 44px in `npm run check:viewports` at phone.
- `npm test` and `npx tsc --noEmit` pass; the contract names no Tailwind classes, primitive names or consumer names.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — parent roadmap
- [ADR-0001](/docs/adr/0001-grandfather-authored-report-calendar.md) — baseline ships archetypes from evidenced consumer shapes
