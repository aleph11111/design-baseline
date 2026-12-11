---
area: archetypes
opened: '2026-12-16'
status: ready
value: normal
conventional_hours: 1
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-16T00:00:00Z'
---

# kanban-board BoardColumn skips the h2 heading level

## Context

`BoardColumn` renders its column title as an `<h3>` (`src/components/archetypes/kanban-board/BoardColumn.tsx:59`, doc comment at line 33) directly under the page `<h1>`, with no `h2` in between. That breaks WCAG 1.3.1 heading structure: `impeccable detect` flagged `skipped-heading` on `#/a/kanban-board` at 1280 and 390 px (2026-12-16). Screen-reader heading navigation shows a broken outline in every consumer board. The existing tests pin the wrong level: `src/components/archetypes/kanban-board/BoardShell.test.tsx:24` and `:48` query `heading` with `level: 3`.

Decision: render `h2` with no `headingLevel` prop. A board nested under a section heading is speculative; no consumer does it today, and the prop can be added when one needs it.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Change the column title element in `BoardColumn.tsx` from `h3` to `h2` and update the `h3` mention in its doc comment.
- [ ] Update the `level: 3` heading queries in `BoardShell.test.tsx` to `level: 2`, and check `BoardColumn.test.tsx`, `src/examples/kanban-board-demo.tsx` and `docs/archetypes/kanban-board.md` for any other `h3`/level reference.
- [ ] Bump the package version and MANIFEST per the donor's usual archetype-change flow.

## Acceptance

- `BoardColumn` renders its title as an `h2`: the `BoardShell` test finds the column heading with `level: 2` and no `level: 3` heading remains in the board.
- No other kanban-board component (`BoardShell`, `BoardCard`, demo) emits a heading that skips a level under the page `h1`; the heading outline of the gallery demo is h1, then h2 only.
- `impeccable detect` shows no `skipped-heading` on `#/a/kanban-board` at 1280 and 390 px.
- Column visuals are unchanged: screenshot baselines show no diff (the label-rung class is unchanged).

## Related

- [[kanban-board-nested-cards-lose-separation]]
- [[page-body-section-card-stack-kanban-board]]
- [[archetype-convergence-nested-heading-primitive]]
