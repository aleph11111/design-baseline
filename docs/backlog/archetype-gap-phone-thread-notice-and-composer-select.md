---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 6
conventional_hours_by: agent
model: sonnet
model_reason: "additive optional slots on a shipped phone-page archetype, pattern follows the existing PhoneThread props; no open design choice"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T00:00:00Z
---

# Archetype gap: phone thread with practice notice and composer topic select

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/nachrichten/page.tsx` (patient-portal chat, phone surface). Shape: a notice banner above the thread (practice response time, emergency phone number), thread messages that each carry a topic line ("about step X"), and a composer with a topic select next to the text field plus a prefilled, editable draft. The nearest shipped archetype is `phone-thread` (`src/components/archetypes/phone-thread/PhoneThread.tsx`, contract `docs/archetypes/phone-thread.md`), which this consumer shape was one of the `promoted_from` sources for. The consumer's page ticket is blocked on this gap: it never hand-rolls the shape.

What `PhoneThread` does today, read from the source on `origin/main`:

- No top slot: `children` of `PhoneFrame` are only the message list or the shared state view, so a banner above the thread has nowhere to go.
- Per-message meta: a message has `author`, `body`, `sentAt`, `pending`, `failed`; `sentAt` is hidden while pending or failed, so it is not a stable place for a topic line.
- Composer: `composer` takes `value`, `onChange`, `onSend`, `pending`, `error`, `label`, `sendLabel`; the field in `actions.lead` is a fixed `Textarea`, with no slot for a second control such as a select.
- Initial draft: `composer.value` is already controlled by the consumer, so a prefilled editable draft may already work with no new prop. This ticket confirms it with a demo rather than adding a prop.

The gap is therefore three optional, additive slots: a banner above the thread, a per-message meta line, and a composer extra-field slot.

## What to do

- [ ] Update the role-only contract `docs/archetypes/phone-thread.md` (rules 2–3 of `docs/RULES.md`) with three optional roles: a notice banner above the message list, a per-message meta line (e.g. the message's topic), and a composer extra field shown with the text field in the action bar. No Tailwind classes, primitive names or consumer names.
- [ ] Add the three optional typed props to `PhoneThreadProps` in `src/components/archetypes/phone-thread/PhoneThread.tsx`: a `notice` node rendered above the thread (outside the scrolling-to-newest logic, shown in loading/empty/error phases too), `meta` on `PhoneThreadMessage` rendered on the message's status line independent of `pending`/`failed`, and `composer.extra` rendered beside the field in `actions.lead`. Omitting all three leaves the render byte-identical to today.
- [ ] Extend `src/examples/phone-thread-demo.tsx` with a living demo of each new slot (living-demos convention): banner, per-message topic, composer with a topic select, and a prefilled editable draft passed through the existing `composer.value`.
- [ ] Add tests in `src/components/archetypes/phone-thread/PhoneThread.test.tsx` for each slot present and absent, and for the draft being editable via `onChange`.
- [ ] Bump the MANIFEST entry `phone-thread` and the package version (additive minor, next free at rebase time); add `phone-thread` demo coverage in `npm run check:viewports` at the phone device and refresh the phone baseline via `npm run screenshots:update`.

## Acceptance

- The `phone-thread` demo renders a notice banner above the thread, and the banner stays visible in the loading, empty and error states.
- A message with `meta` shows its topic line, also while the message is pending or failed.
- The composer renders `composer.extra` (a select in the demo) beside the text field, both inside the action bar, and the send button stays enabled only when the draft has text.
- A prefilled `composer.value` shows in the field and is editable through `onChange`.
- Existing `phone-thread` consumers are unchanged: with none of the three props passed, the existing tests and screenshot baselines pass without edits.
- `npm run check:viewports` passes at phone width with no horizontal overflow and no tap target under the touch minimum, including the select.
- The contract names no Tailwind classes, primitive names or consumer names.

## Related

- [[phone-surface-thread]] — the shipped archetype this extends, with the same consumer as its source
- [[phone-surface-archetype-family]] — roadmap the phone family lives under
- [[phone-frame-header-actions-slot]] — sibling phone-frame slot gap
- [[phone-tap-targets-touch-density-default]] — touch-target floor the select must meet
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — phone surface model, composer in the action bar
