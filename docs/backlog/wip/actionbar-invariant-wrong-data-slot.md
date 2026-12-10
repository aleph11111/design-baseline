---
area: tooling
opened: 2026-12-10
status: ready
value: normal
conventional_hours: 1.5
conventional_hours_by: agent
model: sonnet
model_reason: "cause established (selector names a slot no component emits); one-name fix in the invariant, its fixture and the STYLE.md mention"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-10T12:00:00Z
---

# actionBar invariant queries a data-slot no component emits

## Context

The device-policy `actionBar` invariant in `src/testing/invariants.mjs:613` queries `[data-slot="phone-action-bar"]`, but the shipped `PhoneFrame` (`src/components/layout/PhoneFrame.tsx:106`) emits `data-slot="phone-frame-action-bar"` (`src/components/layout/PhoneShell.test.tsx:67` asserts that name). The loop therefore matches zero elements on every real phone page and never reports `actionBar: action bar leaves the viewport` or `actionBar: action bar overlaps the BottomNav`. `src/testing/invariants.test.ts:1164` builds its fixture with the same wrong name (`phone-action-bar`), so the unit test stays green while real phone pages go unchecked. `docs/STYLE.md:732` repeats the wrong name in the device-policy prose. `scripts/check-viewports.mjs:658` already uses the correct `phone-frame-action-bar`. A scan of every `data-slot` selector in `src/testing/` found `phone-action-bar` as the only one with no emitting component (`auth-card`, `figure-table-header`, `heading-row-title`, `phone-shell`, `scroll-cue` all exist).

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Change the selector at `src/testing/invariants.mjs:613` to `[data-slot="phone-frame-action-bar"]`.
- [ ] Change the fixture at `src/testing/invariants.test.ts:1164` to emit `phone-frame-action-bar`, and add a case that builds a real `PhoneShell`/`PhoneFrame` markup (not a hand-typed slot name) whose action bar is covered by a fixed `BottomNav`, so a future rename fails the test.
- [ ] Change the name in `docs/STYLE.md:732` to `phone-frame-action-bar`.
- [ ] Run the invariants over the shipped phone archetype demos and fix any real `actionBar` problem the now-live check surfaces, or file it as its own ticket.

## Acceptance

- The `actionBar` invariant fails on a `PhoneShell` demo whose action bar is covered by the `BottomNav`.
- The `actionBar` invariant passes on every shipped phone archetype demo.
- No other selector in `src/testing/` references a `data-slot` that no component emits, and no `phone-action-bar` string remains in `src/`, `docs/` or `scripts/`.

## Related

- [[phone-surface-device-policy]] — introduced the strict phone-surface invariant set
- [[phone-surface-phone-shell]] — shipped `PhoneShell`/`PhoneFrame` with the `phone-frame-action-bar` slot
- [[invariants-phonenav-skip-authcard]]
