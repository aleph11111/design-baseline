---
area: archetypes
opened: 2026-12-11
status: needs-enrichment
value: normal
conventional_hours: 2
conventional_hours_by: agent
model: opus
model_reason: "the reported aria-label is not in the baseline code, so the duplicating mechanism must be established before the fix"
gate:
  score: 4
  passed: [title, context, what-to-do, acceptance]
  failed:
    - open_question: "unresolved Open question caps the score at 4"
  graded_at: 2026-12-11T00:00:00Z
---

# phone-detail-stack link rows announce their status twice to screen readers

## Context

`PhoneDetailStackShell` (`src/components/archetypes/phone-detail-stack/PhoneDetailStackShell.tsx`, v1.1 link rows, shipped in v0.108.0) renders each row through `renderLink` with the row `label`, the optional visible `secondary` line and, when `r.status` is set, an always-appended `<span className="sr-only">{r.status.label}</span>` (the status icon is `aria-hidden`). Seen in the behandlungskompass portal plan page (phone-surface-portal, treatment phase rows): a screen reader reads the status twice, once from the visible secondary status line and once from the row's accessible name.

The baseline row itself sets no `aria-label`; the doubling therefore comes from the sr-only span repeating text the consumer already shows in `secondary`, or from an `aria-label` the consumer's `renderLink` adds. The report names the `aria-label`; the reading of the shipped code names the sr-only span. Reproduce against the portal's row props first.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Reproduce with the portal's row props (a `status` whose label also appears in `secondary`) and record which of the two sources produces the second reading.
- [ ] Fix in the link-row render of `PhoneDetailStackShell` so the status is part of the accessible name exactly once: render the sr-only status span only when the visible `secondary` text does not already carry the status label.
- [ ] Add a unit test in `PhoneDetailStackShell.test.tsx` asserting the row's accessible name contains the status label exactly once, for a row with the status in `secondary` and for a row without.
- [ ] Patch `package.json` bump plus a `CHANGELOG.md` entry (consumer note: none required, visual render unchanged).

## Acceptance

- The accessible name of a link row with a `status` contains the status label exactly once, whether or not `secondary` repeats it.
- A row with a `status` and no `secondary` still exposes the status label to assistive tech (the sr-only text remains).
- The gallery demo renders unchanged visually; screenshot baselines stay unchanged.
- No other row or card status render in `PhoneDetailStackShell` announces its status twice.
- `npm test` passes, including the version-bump check that requires a `CHANGELOG.md` entry for the new patch version.

## Related

- [[phone-surface-detail-stack]]
- [[archetype-gap-phone-detail-stack-prose-disclosure]]
- [[phone-status-overview-card-action-href]]

## Open question

The report says the row's own `aria-label` repeats the status; the shipped code has no such `aria-label`. Chosen default: de-duplicate against `secondary` (skip the sr-only span when `secondary` already carries the status label). Alternative if the portal's `renderLink` adds the `aria-label`: the fix belongs in the consumer, and the baseline only needs the exactly-once test.
