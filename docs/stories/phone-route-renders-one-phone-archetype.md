---
persona: operator
status: draft
origin: operator
opened: '2026-12-10'
roadmaps:
  - phone-surface-archetype-family
---

# As an operator, I open a phone route on my phone and it renders through one phone archetype with a back header, bottom nav and a sticky action bar

## Situation
I stand at the shelf with my phone and open brickshop-manager's `/mobile/lots/new` (or the behandlungskompass patient portal's `/portal/entscheidung/[strecke]`). Today each page is a desktop archetype squeezed to 390px with a hand-built sticky bar and card overrides.

## Outcome
- The page shows a header with a back control, the bottom nav, and the primary action pinned above the bottom nav, inside the safe area.
- The page renders exactly one phone archetype and no desktop page archetype.
- At 390px wide the page never scrolls sideways and every tap target measures at least 44px.
- The consumer page file carries no hand-built sticky action bar and no card class override.

## Not
- Does not make desktop work-surface pages phone-shaped.
- Does not ship a phone surface for a consumer that has none yet; each consumer moves in its own phase.

## Open questions

## Related
- [[phone-surface-archetype-family]] — the roadmap
- [[work-surface-readable-minimum-on-phone]] — sibling story
- [[phone-surface-lint-one-shell]] — sibling story
