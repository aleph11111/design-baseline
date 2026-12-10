---
area: archetypes
opened: 2026-12-10
status: ready
value: high
conventional_hours: 10
conventional_hours_by: agent
model: opus
model_reason: "new phone-page archetype: the card-slot contract and its cut against phone-kpi-summary / phone-detail-stack is a design decision"
depends_on: [phone-frame-header-actions-slot]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:00:00Z
---

# Archetype gap: phone status overview with progress and action cards

## Context

Consumer behandlungskompass, page `src/app/(portal)/portal/page.tsx` (patient portal home, phone surface). Shape: a one-column, read-only status screen made of a progress bar with the current phase, a next-appointment card (clamped note, two actions: details and reschedule), an accented decision card that asks a real question and carries one CTA, and a compact tooth-chart card (dental arch). The portal header also needs two actions (switch person, sign out). No `kind: phone-page` archetype in `docs/archetypes/MANIFEST.json` covers it, so the consumer page is blocked on this gap and never hand-rolls the shape.

Nearest archetypes and why each falls short:

- `phone-kpi-summary` (`docs/archetypes/phone-kpi-summary.md`): tiles plus at most one chart card, and its contract states "Read-only. No action bar". It has no progress bar, no free card slots and no per-card actions.
- `phone-launcher`: tiles only.
- `phone-detail-stack` (`src/components/archetypes/phone-detail-stack/PhoneDetailStackShell.tsx`): label/value facts with one pinned action.

Extending `phone-kpi-summary` or `phone-detail-stack` would contradict their locked contracts, so the gap is a new phone archetype: an ordered stack of free cards, each with an optional title, body slot, optional accent and its own actions, plus an optional progress header.

The header-actions need is a separate shared-chrome gap already filed as [[phone-frame-header-actions-slot]] (`PhoneFrame` has no slot; `phone-launcher` renders its own band). This archetype consumes that slot, so it waits on it.

## What to do

- [ ] Write the role-only contract `docs/archetypes/phone-status-overview.md` (rules 2–3 of `docs/RULES.md`: no Tailwind classes or primitive names): optional progress header (value plus current-phase label), an ordered stack of cards, each with title, free body slot, optional accent emphasis, and zero to two actions (a decision card carries exactly one CTA), read-only, one column, back header and bottom nav like the other phone pages.
- [ ] Ship typed props in `src/components/archetypes/phone-status-overview/` (export `design-baseline/archetypes/phone-status-overview`), rendering through `PhoneShell` / `PhoneFrame` and the `headerActions` slot from [[phone-frame-header-actions-slot]], with a component test beside it as the sibling phone archetypes do.
- [ ] Add the gallery demo `src/examples/phone-status-overview-demo.tsx` showing progress, a clamped-note card with two actions, an accented decision card and a body-slot card (e.g. a compact chart), plus its MANIFEST entry and a package version bump.
- [ ] Cover it in `npm run check:viewports` at the phone device of the triad, and add a screenshot baseline via `npm run screenshots:update`.

## Acceptance

- The demo renders the progress header, a card with a clamped note and two actions, an accented decision card with one CTA and a free-body card, in one column without horizontal scroll.
- Each card action is a touch target at or above the phone touch minimum, and a long note clamps instead of pushing the actions out of view.
- The header actions render in the sticky `PhoneFrame` header and stay visible while the card stack scrolls.
- The contract names no Tailwind classes or primitive names, and `phone-kpi-summary`, `phone-launcher` and `phone-detail-stack` render unchanged.
- `npm run check:viewports` passes with the new demo included.

## Related

- [[phone-frame-header-actions-slot]] — must ship first: the archetype's header actions go through the slot that ticket adds to `PhoneFrame`
- [[phone-surface-kpi-summary]]
- [[phone-surface-detail-stack]]
- [[phone-surface-launcher]]
- [[phone-surface-archetype-family]]
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — Two surfaces: PhoneShell + PhoneFrame
