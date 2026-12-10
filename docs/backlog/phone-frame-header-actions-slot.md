---
area: archetypes
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
model: sonnet
model_reason: "scoped additive slot on one shared component, cause established, follows the existing PhoneFrame header pattern"
depends_on: [phone-surface-launcher]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:00:00Z
---

# PhoneFrame header actions slot for phone-launcher

## Context

`PhoneFrame` (`src/components/layout/PhoneFrame.tsx`) has no header-actions slot: its sticky `<header data-slot="phone-frame-header">` holds only the optional back button and the `<h1>` title. The `phone-launcher` archetype (`src/components/archetypes/phone-launcher/PhoneLauncher.tsx`, shipped by [[phone-surface-launcher]], not yet on the truth ref) therefore renders its bell/messages header actions as a band at the top of the `PhoneFrame` body. They scroll away with the body while the title stays pinned. Repro: `#/phone/phone-launcher` in the gallery, scroll with a long tile list, the header actions leave the screen. The slot was deliberately kept out of the launcher PR to avoid conflicting edits to the shared `PhoneFrame` while seven sibling phone archetype branches were in flight.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add an optional `headerActions` `ReactNode` prop to `PhoneFrame` and render it after the `<h1>` inside the sticky header; with the prop unset the header DOM stays unchanged.
- [ ] Move the `phone-launcher` actions band out of the `PhoneFrame` body and into `headerActions`, once the phase-A phone archetypes have landed.
- [ ] Check every other `kind: "phone-page"` archetype for a header-actions band rendered at the top of the body and move it into the slot too.

## Acceptance

- In the gallery at `#/phone/phone-launcher`, with a tile list long enough to scroll, the header actions stay visible beside the title after scrolling.
- With `headerActions` unset the `PhoneFrame` header DOM is unchanged, and the existing screenshot baselines for the other phone archetypes still match.
- No other phone archetype renders a header-actions band inside the `PhoneFrame` body any more; every similar band goes through `headerActions`.

## Related

- [[phone-surface-launcher]] — must ship first: the launcher archetype this fix edits does not exist on the truth ref until that ticket lands
- [[phone-surface-archetype-family]]
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — Two surfaces: PhoneShell + PhoneFrame
- [[phone-surface-phone-shell]]
