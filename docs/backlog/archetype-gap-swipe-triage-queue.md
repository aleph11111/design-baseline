---
area: archetypes
opened: 2026-12-09
status: ready
value: high
conventional_hours: 16
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-09T00:00:00Z
---

# Archetype gap: full-viewport swipe triage queue for phone decisions

## Context

No `kind: page` archetype in `docs/archetypes/MANIFEST.json` fits a single-card, full-viewport decision queue. Consumer brickshop-manager has `src/pages/MobileSourcingTriage.tsx` (route `/mobile/sourcing/triage`), body `components/sourcing/mobile/TriageQueueView`, inside `components/layout/MobileTriageLayout` (100dvh, `overflow: hidden`, safe-area padding). The shape: one card at a time fills the phone viewport; the operator decides each card by swipe or tap (Dismiss / Watch / Buy in brickshop); there is no scrolling page header.

Nearest archetypes, none fit:

- `kanban-board` (`docs/archetypes/kanban-board.md`): columns to drag cards between, not one card decided at a time.
- `feed-inbox` (`docs/archetypes/feed-inbox.md`): scrolling list with read state; the viewport scrolls and shows many rows.
- `form-page` (`docs/archetypes/form-page.md`): scrolling form.

Per the baseline rule (never invent, ship first from evidenced consumer shapes; `CLAUDE.md` Project-Specific Notes) the consumer must not hand-roll this. brickshop-manager's `archetype-page-shape-migrate-mobile` ticket is blocked on this gap shipping.

## What to do

- [ ] Write the role-only contract `docs/archetypes/<slug>.md` (rules 2–3 of `docs/RULES.md`; no Tailwind classes, no brickshop names): one active card filling the viewport, a consumer-defined set of decisions each invocable by swipe and by tap, queue progress/remaining count, empty-queue state, undo of the last decision, and the viewport-owning layout (no page-level scroll; safe-area insets honoured).
- [ ] Ship typed primitives in `src/components/archetypes/<slug>/` (export `design-baseline/archetypes/<slug>`): generic over the card item type, decisions passed as typed props (id, label, tone, swipe direction), card body as a render slot, async decision handler with pending/error state.
- [ ] Add a sandbox demo `src/examples/<slug>-demo.tsx` showing every documented state (card, last card, empty queue, pending decision, decision error), per the living-demos convention.
- [ ] Register the archetype in `docs/archetypes/MANIFEST.json` with `promoted_from` naming the brickshop-manager shape (`MobileSourcingTriage` / `TriageQueueView` / `MobileTriageLayout`), and bump the MANIFEST and package versions.
- [ ] Cover it in `npm run check:viewports` at phone (and desk27 / laptop14 for the non-phone fallback layout), asserting no page-level vertical scroll and that all decision targets stay inside the safe area.
- [ ] ? Decide how the archetype relates to `AppShell` / `PageFrame` (full-bleed route outside the sidebar shell vs a shell mode); the contract must name it explicitly.

## Acceptance

- `docs/archetypes/MANIFEST.json` lists the new `kind: page` archetype and its typed export resolves from `design-baseline/archetypes/<slug>`.
- The gallery demo renders a full-viewport card with swipe and tap decisions, and shows the empty-queue state once the last card is decided.
- `npm run check:viewports` passes at desk27, laptop14 and phone, and fails if the page scrolls vertically or a decision target leaves the safe area.
- The contract `<slug>.md` contains no Tailwind classes and no consumer names, and `npm test` plus `npx tsc --noEmit` pass.

## Related

- [[archetype-gap-work-queue-list]] — precedent for a consumer-driven archetype-gap ticket in this repo
- [ADR-0011](/docs/adr/0011-analytics-dashboard-edit-mode.md) — variant-vs-new-archetype precedent
- [kanban-board contract](/docs/archetypes/kanban-board.md) — nearest, rejected
- [feed-inbox contract](/docs/archetypes/feed-inbox.md) — nearest, rejected
- [form-page contract](/docs/archetypes/form-page.md) — nearest, rejected
