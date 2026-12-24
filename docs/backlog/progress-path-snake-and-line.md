---
area: archetypes
opened: 2026-12-24
status: ready
model: opus
model_reason: "new primitive with two derived forms, accessibility and right-to-left"
value: normal
conventional_hours: 14
conventional_hours_by: agent
depends_on: [brand-roles-today-as-fallback]
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-24T13:30:00Z
---

# Progress path primitive with a snake and a line form

## Context

ADR 0020 §3 shows progress as a path of real steps. This slice (package B3) adds `ProgressPath` to `src/components/layout/`. The baseline already ships `ProgressTracker`, a labelled stepper with done, current and pending; the path's line form replaces it over time. The detail-overview demo renders `ProgressTracker`, so it stays for now and is only marked deprecated.

## What to do

- [ ] Give every step its own state: done, current, open or choice pending. Done steps need not come first.
- [ ] Derive the form from the data: steps without labels render the snake (four per row, every second row reversed), labelled steps render the line, grouped by phase, scrolling sideways when narrow.
- [ ] Render the existing `Progress` bar from 13 unlabelled steps on.
- [ ] Mark states by shape as well as colour: check mark, filled dot (`--marker`), empty ring, question mark.
- [ ] Give the snake `role="progressbar"` with the accessible name the phone status bar has today; give the line a list with `aria-current="step"`.
- [ ] Keep it legible on the page background and on a `--primary` surface, mirror it right-to-left, and add no load animation.
- [ ] Mark `ProgressTracker` as deprecated in its JSDoc and in `docs/STYLE.md`.
- [ ] Add a gallery layout demo with 0, 1, 4, 10, 12 and 13 steps and one case with a gap in the done steps.

## Acceptance

- The demo shows 0, 1, 4, 10, 12 and 13 steps and the gap case at 390px with no horizontal page scroll.
- A test shows 12 steps render the snake and 13 steps render the bar.
- A test shows a done step after an open one keeps its own state.
- Under `dir="rtl"` the first step renders at the right edge.
- Every existing screenshot baseline is unchanged.

## Related

- [[brand-roles-today-as-fallback]] — must ship first: the current step's dot reads the new `--marker` role
- [ADR-0020](/docs/adr/0020-one-lead-per-page-character-per-app.md) — One lead per page, one character per app
- [[progress-tracker-long-label-overlap]]
- [[progress-stepper-aria-current]]
