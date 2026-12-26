---
area: a11y
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "cause established and reproduced, one guard at the shared point plus one type member"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Row menu keyboard activation opens the row, and InvariantCode lacks figureOverflow

## Context

Batch A of the 2026-12-26 code-health session (operator approved). Two shipped defects.

1. `getInteractiveRowProps` in `src/components/archetypes/shared/interactiveRow.ts:29-34` handles Enter and Space for keydown events that bubble from a child. In `list-with-detail`, the action wrappers in `presentations/CardGridBody.tsx` and `presentations/ActionRowBody.tsx` stop `click` only. Reproduced in jsdom: `keyDown` Enter on the `[aria-haspopup=menu]` trigger calls `onRowSelect` once in the card-grid and action-row presentations, and never in the table presentation. Portalled menu items bubble through the React tree too.
2. The `InvariantCode` union in `src/testing/invariants.d.mts` lacks `"figureOverflow"`, although `src/testing/invariants.mjs` emits it. A TypeScript consumer cannot list that code in `knownGaps`.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `getInteractiveRowProps`, ignore a keydown whose `event.target` is not `event.currentTarget` (matches the guard in `StructureTree.tsx`). Check the callers: `FeedItem`, `ActionRowBody`, `CardGridBody`, `MatrixCell`, `tableColumn.identifierCell`.
- [ ] Add `"figureOverflow"` to `InvariantCode`, and a test that compares the codes `invariants.mjs` emits with the union in `invariants.d.mts`.
- [ ] Bump the patch version and add the CHANGELOG entry (rule 11 of `docs/RULES.md`).

## Acceptance

- Enter and Space on a row's menu trigger no longer call `onRowSelect`, in all presentations of `list-with-detail`; a test covers card-grid and action-row.
- Enter and Space on the focused row itself still activate it, unchanged for every caller of `getInteractiveRowProps`.
- The new test fails when `invariants.mjs` emits any other code that the union lacks.
- `npx tsc --noEmit` and `npm test` exit 0.

## Related

- [[archetype-rollout-form-page-demo-row-not-keyboard-reachable]]
- [docs/RULES.md](/docs/RULES.md) — rule 11, version bump
