---
area: archetypes
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "scoped change to one gallery component plus a check-script loop, cause established, follows the existing PhoneDevice and PHONE_PAGES patterns"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:00:00Z
---

# Gallery phone-page archetype page shows every phone state

## Context

`ArchetypePage` in `gallery/Gallery.tsx` (line 140) renders a `kind: "phone-page"` archetype as a single `<PhoneDevice slug={a.slug} />` (`gallery/phone-demos.tsx`), i.e. only the default `#/phone/<slug>` route. The loading, empty, error and no-action states are hash variants of that route (e.g. `#/phone/phone-detail-stack?state=error`, parsed by `stateFromHash` in `src/examples/phone-detail-stack-demo.tsx`) and are reachable only by typing the URL, so they are invisible on the archetype's gallery page. That breaks the living-demos rule in `docs/RULES.md` ("every documented variant axis gets a living demo"), and it applies to all 8 `phone-*` archetypes of the phone family (only `phone-detail-stack` is on the truth ref today; the siblings are in flight under [[phone-surface-archetype-family]]). `PhoneFrameLayoutDemo` in `gallery/phone-demos.tsx` already shows the multi-`PhoneDevice` pattern for the two `PhoneFrame` viewport modes.

## What to do

- [ ] Change `ArchetypePage` so a `kind: "phone-page"` entry renders one labelled `PhoneDevice` per standard state: default, `?state=loading`, `?state=empty`, `?state=error`; give `PhoneDevice` an optional `state` prop that appends the hash query to its `src`.
- [ ] Have `check:viewports` (`PHONE_PAGES` in `scripts/check-viewports.mjs`) also sweep the `?state=loading|empty|error` hash variants of every phone-page archetype at the phone device, strict like the default route.
- [ ] Document `?state=loading|empty|error` as the standard phone-demo state vocabulary in `docs/archetypes/README.md` (an archetype-specific extra such as `no-action` stays additive); a demo that ignores `?state=` renders its default, so a sibling that lacks a state demo shows up in review instead of crashing the gallery.

## Acceptance

- `#/a/phone-detail-stack` shows four phone devices (default, loading, empty, error), each rendering its own state.
- `check:viewports` fails when any phone-page archetype's `?state=loading|empty|error` route overflows or breaks a layout invariant at phone, and exits clean on the current gallery.
- Every `kind: "phone-page"` entry in MANIFEST gets the state devices with no per-archetype wiring in `ArchetypePage`; a phone-page archetype added later is covered unchanged.
- Non-phone archetype pages render unchanged.

## Related

- [[phone-surface-archetype-family]]
- [[phone-frame-header-actions-slot]]
- [ADR-0019](/docs/adr/0019-phone-surface-two-surface-model.md) — two surfaces: work and phone
- [docs/RULES.md](/docs/RULES.md) — living demo per variant axis

