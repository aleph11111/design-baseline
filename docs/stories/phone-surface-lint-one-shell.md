---
persona: operator
status: draft
origin: operator
opened: '2026-12-10'
roadmaps:
  - phone-surface-archetype-family
---

# As an operator, I get a lint-design error when a phone-surface page renders anything but exactly one phone archetype shell

## Situation
An agent builds a new page under brickshop-manager's phone route group `/mobile/*` and runs `npm run lint:design` (the `pageShell` rule of `scripts/lint-design.mjs`) before shipping.

## Outcome
- A phone-surface page that imports no phone archetype fails lint-design with an error naming the phone archetypes to pick from.
- A phone-surface page that imports a desktop page archetype, or two phone archetypes, fails lint-design.
- A phone-surface page that imports exactly one phone archetype passes.
- A desktop page that imports a phone archetype fails lint-design.

## Not
- Does not decide which routes are phone surface; the consumer declares that once in its lint-design config.

## Open questions

## Related
- [[phone-surface-archetype-family]] — the roadmap
- [[phone-route-renders-one-phone-archetype]] — sibling story
