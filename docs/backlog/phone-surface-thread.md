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

# Phone archetype phone-thread: chronological message thread with composer

## Context

Phase A of the phone-surface-archetype-family roadmap (spec "The family") ships one `kind: "phone-page"` archetype per phone shape. This one is `phone-thread`: chronological messages with the newest at the bottom, and a composer pinned in `PhoneFrame`'s action bar; sending shows pending and error inline (spec "Error handling and states": the bar never disappears on error). Evidence: the behandlungskompass `/portal/nachrichten` patient-portal messages and the controlling-app plan comments (decided, later). The Rule of 2 is met with one live and one decided consumer, as the spec records. The archetype renders through `PhoneFrame`, never `PageFrame`.

## What to do

- [ ] Write the role-only contract `docs/archetypes/phone-thread.md` (rules 2–3 of `docs/RULES.md`): no Tailwind classes, no primitive names, no consumer names. It states the roles: message list oldest to newest, composer in the action bar, send pending and error inline.
- [ ] Ship typed primitives in `src/components/archetypes/phone-thread/`, exported as `design-baseline/archetypes/phone-thread`, rendering through `PhoneFrame`.
- [ ] Add the gallery demo `src/examples/phone-thread-demo.tsx` showing every documented state (living-demos convention): messages, empty thread, send pending, send error, and loading/empty/error through the shared state view.
- [ ] Add the `docs/archetypes/MANIFEST.json` entry with `kind: "phone-page"` and `promoted_from` naming the behandlungskompass `/portal/nachrichten` shape and the controlling-app plan comments (decided); bump the package minor, taking the next free minor at rebase time.
- [ ] Cover it in `npm run check:viewports` at phone, strict; record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- `design-baseline/archetypes/phone-thread` resolves and the MANIFEST lists it with `kind: "phone-page"`.
- The demo renders newest messages at the bottom, the composer stays visible in the action bar on send error, and loading, empty and error render through the shared state view.
- Every tap target measures at least 44px, and `npm run check:viewports` passes at phone strictly.
- The contract contains no Tailwind classes, no primitive names and no consumer names; `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[phone-surface-archetype-family]] — the roadmap this ticket belongs to
- [Design spec](/docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md) — "The family" row for this archetype
