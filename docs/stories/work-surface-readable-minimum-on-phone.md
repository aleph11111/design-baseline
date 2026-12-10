---
persona: operator
status: draft
origin: operator
opened: '2026-12-10'
roadmaps:
  - phone-surface-archetype-family
---

# As an operator, I open a desktop work-surface page on my phone and can still read it and reach the navigation

## Situation
I open a controlling-app work-surface page (for example the P&L builder) on my phone between meetings. Today its visual checks fail on phone-only rules (phone toolbar, scroll cue, filter sheet), and fixing them costs a ticket per page.

## Outcome
- The page does not scroll sideways at 390px wide and the navigation stays reachable.
- `check:viewports` and the consumer's page-invariant run report no phoneToolbar, scrollCue or filter-sheet failure for a work-surface page.
- The same checks still fail a work-surface page that overflows sideways or hides its navigation at phone width.
- Work-surface pages are also checked at a tablet width of about 1180px, with the 44px touch tap targets kept.

## Not
- Does not promise a comfortable phone layout for work-surface pages; that is the phone surface's job.

## Open questions

## Related
- [[phone-surface-archetype-family]] — the roadmap
- [[phone-route-renders-one-phone-archetype]] — sibling story
