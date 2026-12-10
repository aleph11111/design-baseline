---
area: archetypes
opened: '2026-12-10'
status: ready
roadmap: phone-surface-archetype-family
spec: docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md
depends_on: [phone-surface-phone-shell]
value: high
conventional_hours: 16
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Phone archetype phone-decision-queue: full-viewport swipe and tap decisions

## Context

Phase A of the phone-surface-archetype-family roadmap (spec "The family") ships one `kind: "phone-page"` archetype per phone shape. This one is `phone-decision-queue`: one card fills the viewport, and the operator decides it by swipe or by tap. It supersedes the gap ticket `archetype-gap-swipe-triage-queue`, whose shape detail carries over: consumer-defined decisions, progress count, undo of the last decision, empty-queue state, async handler. Evidence: brickshop-manager `/mobile/sourcing/triage` (`MobileSourcingTriage`, `TriageQueueView`, `MobileTriageLayout`). Single consumer, kept under the baseline-first rule: the brickshop pilot (roadmap phase B) is blocked on it and the consumer must not hand-roll it; the spec records this. It renders through `PhoneFrame` in its closed viewport-owning mode (no page-level scroll, all four safe-area insets honoured), chosen by the archetype and never by a page (spec "Two layers"), so the old open question about `AppShell` / `PageFrame` is settled: no shell mode, `PhoneFrame` owns it.

## What to do

- [ ] Write the role-only contract `docs/archetypes/phone-decision-queue.md` (rules 2–3 of `docs/RULES.md`): no Tailwind classes, no primitive names, no consumer names. Roles: one active card filling the viewport, consumer-defined decisions each invocable by swipe and by tap, progress/remaining count, undo of the last decision, empty-queue state, async decision with pending and error.
- [ ] Ship typed primitives in `src/components/archetypes/phone-decision-queue/`, exported as `design-baseline/archetypes/phone-decision-queue`: generic over the item type, decisions passed as typed props (id, label, tone, swipe direction), card body as a render slot, async decision handler with pending/error state; use pointer events and add no new gesture dependency unless proven necessary.
- [ ] Render through `PhoneFrame` in its viewport-owning mode (never `PageFrame`).
- [ ] Add the gallery demo `src/examples/phone-decision-queue-demo.tsx` showing every documented state (living-demos convention): card, last card, empty queue, pending decision, decision error, undo, and loading/empty/error through the shared state view.
- [ ] Add the `docs/archetypes/MANIFEST.json` entry with `kind: "phone-page"` and `promoted_from` naming the brickshop-manager `MobileSourcingTriage` / `TriageQueueView` / `MobileTriageLayout` shape; bump the package minor, taking the next free minor at rebase time.
- [ ] Cover it in `npm run check:viewports` at phone, strict, asserting no page-level vertical scroll and that every decision target stays inside the safe area; record the phone pixel baseline via `npm run screenshots:update`.

## Acceptance

- `design-baseline/archetypes/phone-decision-queue` resolves and the MANIFEST lists it with `kind: "phone-page"`.
- The demo renders a full-viewport card where each decision works by swipe and by tap, and shows the empty-queue state once the last card is decided.
- `npm run check:viewports` fails when the page scrolls vertically or a decision target leaves the safe area, and passes at phone otherwise; every tap target measures at least 44px.
- The contract contains no Tailwind classes, no primitive names and no consumer names; `npm test` and `npx tsc --noEmit` pass.

## Related

- [[phone-surface-phone-shell]] — must ship first: the phone archetype renders through PhoneFrame and needs the phone-page MANIFEST kind
- [[archetype-gap-swipe-triage-queue]] — superseded by this ticket; discard it separately
- [[phone-surface-archetype-family]] — the roadmap this ticket belongs to
- [Design spec](/docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md) — "The family" row for this archetype
