---
area: archetypes
opened: 2026-12-11
status: needs-enrichment
value: normal
conventional_hours: 2
conventional_hours_by: agent
gate:
  score: 4
  passed: [title, context, what_to_do, acceptance, related]
  failed:
    - open_question: "unresolved fork (warn vs standalone fallback) caps the score at 4"
  graded_at: 2026-12-11T00:00:00Z
---

# statementGridClass subgrid row stacks silently outside FigureTable

## Context

Since v0.121.0 `statementGridClass(count)` (`src/components/archetypes/shared/FigureTable.tsx`, exported via `design-baseline/archetypes/shared`) returns a `grid-cols-subgrid` row class (`STMT_ROW`). A direct caller that renders rows outside a `FigureTable` given `template={statementTemplateClass(count)}` gets a subgrid with no grid parent: subgrid falls back to `none` and every cell stacks into one column, with no warning. No known external caller today (`StatementTable` is the only one), but a missed migration would ship a broken page silently. Repro: render `<div className={statementGridClass(3)}><div>a</div><div>1</div></div>` outside `FigureTable`. Raised by the PR #1034 review gate.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Make a row built from `statementGridClass(count)` outside a `FigureTable` fail loudly or lay out correctly (see Open question for the chosen mechanism), at the shared export in `FigureTable.tsx`.
- [ ] Add a test in `src/components/archetypes/shared/FigureTable.test.tsx` that renders the repro outside `FigureTable`.
- [ ] Update the JSDoc on `statementGridClass` and bump the version in `MANIFEST.json` and `package.json` with a changelog entry if the exported behaviour changes.

## Acceptance

- Rendering `<div className={statementGridClass(3)}>` outside a `FigureTable` no longer stacks cells silently: it either warns in dev or lays out in columns, per the chosen mechanism.
- Every export of the statement row class path (`statementGridClass` and any helper that returns `STMT_ROW`) behaves the same outside a `FigureTable`, not only the 3-column repro.
- Rows inside `FigureTable` with `template` are unchanged.

## Related

- [[statement-with-filters-figures-overflow-track]] — introduced the shared `STMT_GRID` tracks
- [[refactor-figure-table-grid-report-statement]] — the FigureTable grid/template refactor this builds on
- [[statement-with-filters-phone-label-column-squashed]]

## Open question

Mechanism, undecided: (A) dev-mode `console.warn` — a class-string function cannot see its parent, so the warn would have to live in a runtime wrapper callers must adopt, which defeats catching raw callers; (B) (Recommended) keep a standalone-grid fallback so the row still lays out in columns when it has no grid parent, with the subgrid applied only under a `FigureTable`; (C) accept the risk and only strengthen the JSDoc, since `StatementTable` is the sole caller. Operator to confirm before `/feat`.
