---
area: archetypes
opened: 2026-12-22
status: ready
value: normal
conventional_hours: 2.5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-22T12:00:00Z
---

# Import-wizard stepper may leave the current step off-screen on phone

## Context

`WizardStepper` (`src/components/archetypes/import-wizard/WizardStepper.tsx`, rendered by `WizardPanel`) wraps its step list in `ScrollCue` and has no scroll-to-current logic. When the steps outgrow a 390px viewport and `current` is a later step, the strip should stay at the start, leaving the current step off-screen. This was found by reading the code and has not been reproduced in a browser. The expected behaviour is that the current step is scrolled into view on mount and when `current` changes, without moving the page vertically. The tabbed-settings tab strip has the same gap and is tracked in [[tabbed-settings-active-tab-scroll-into-view]].

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Reproduce at 390px in a real browser with a later step current before changing code.
- [ ] Scroll the current step into the visible part of the `ScrollCue` scroller on mount and whenever `current` changes, moving only the strip horizontally. If the tabbed-settings ticket has already added a shared helper for this, reuse it.
- [ ] Keep the scroll safe in jsdom, which has no layout, so that consumer tests rendering `WizardPanel` do not throw (compare the optional `scrollIntoView?.()` call in `FeedShell.tsx` and the `ResizeObserver` guard in `ScrollCue.tsx`).
- [ ] Add tests to `WizardStepper.test.tsx` and bump the `package.json` version (`docs/RULES.md` rule 11), plus the `import-wizard` MANIFEST version (rule 8).

## Acceptance

- At 390px in a real browser, opening the wizard on a later step shows that step inside the visible part of the strip, not hidden under the right-edge fade.
- After `current` changes, forward or back, the strip shows the newly current step.
- The vertical scroll position of the page is unchanged by the strip scrolling.
- A test in `WizardStepper.test.tsx` fails if the scroll is missing on mount or on a change of `current`.
- Every step position shows its current step, not only the last one.

## Related

- [[tabbed-settings-active-tab-scroll-into-view]]
- [[import-wizard-sr-only-escapes-step-scroller]]
- [ADR-0008](/docs/adr/0008-one-page-frame-slot-owned-placement.md) — page frame and slot placement
