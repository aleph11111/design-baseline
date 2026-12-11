---
area: archetypes
opened: 2026-12-11
status: ready
value: high
conventional_hours: 1.5
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: 2026-12-11T00:00:00Z
---

# statement-with-filters StatementTable crashes on fourteen numeric columns

## Context

`statement-with-filters` (v0.121.0) `StatementTable` supports at most 13 numeric columns: `statementTemplateClass` / `statementGridClass` in `src/components/archetypes/shared/FigureTable.tsx` look the count up in the static `STMT_GRID` map and throw `FigureTable: no static grid template for 14 numeric columns (supported: 1–13)` past 13 (asserted by `FigureTable.test.tsx:182-183`). This crashes the controlling-app consolidation page, blocking its ticket `ledger-grid-one-line-rows`: `frontend/src/app/workspace/consolidation/[groupId]/page.tsx` renders the consolidated P&L with `matrixColumns(report.period_keys, 'Gesamt')`, and its "Rollierend 13 Monate" window (`?zeitraum=rolling13`, `page.tsx:103/286`) returns 13 `period_keys` plus the Gesamt total column, so 14 numeric columns. Repro: the page test "rolling mode requests window=rolling13 … renders the 13 period_keys plus Gesamt" fails with an error in `<StatementTable>`.

Each `STMT_GRID` entry is `grid gap-x-N grid-cols-[<label minmax>_repeat(N,minmax(max-content,1fr))]` where the label track's `calc(100%_-_X)` subtracts 8.5rem per numeric column (13 gives `110.5rem`, 12 gives `102rem`), so 14 gives `119rem`; the gap is `gap-x-2` from 7 columns up.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Add a `14` entry to `STMT_GRID` in `src/components/archetypes/shared/FigureTable.tsx`, following the 7–13 pattern (`gap-x-2`, `repeat(14,minmax(max-content,1fr))`, `calc(100%_-_119rem)`), keeping the v0.121.0 max-content figure tracks and label yield unchanged.
- [ ] Update the "1–13" wording in the `STMT_GRID` / `statementTemplateClass` / `statementGridClass` doc comments and the thrown message to "1–14", and the 13-column mentions in `docs/archetypes/statement-with-filters.md` (Layer 6 notes) plus a version-note entry there.
- [ ] Extend `FigureTable.test.tsx`: the "past the supported count throws" assertions move from 14 to 15; add a case that `statementTemplateClass(14)` and `statementGridClass(14)` return static classes.
- [ ] Add a living demo for the 14-column case (13 rolling months plus a total) to `src/examples/statement-with-filters-demo.tsx` (every documented variant gets a visible demo), and bump the package version per `docs/RULES.md`.

## Acceptance

- `<StatementTable>` with 14 numeric columns renders without throwing, and its figures never overflow their column at laptop14 (1512px), with the label column yielding first and the table scrolling horizontally only below the label floor (same behaviour as the 13-column table).
- `statementTemplateClass(n)` and `statementGridClass(n)` return a class for every n from 1 to 14, with no gap in the map; `statementGridClass(15)` still throws.
- Columns 1–13 emit byte-identical classes to before the change (unchanged).
- No other numeric-column count from 1 to 14 throws, and every similar `STMT_GRID` lookup (`statementTemplateClass`, `statementGridClass`) shares the one extended map, so no second call site keeps a 13-column ceiling.

## Related

- [[statement-with-filters-figures-overflow-track]] — shipped the v0.121.0 max-content tracks and label yield this extends
- [[statement-with-filters-one-line-rows]] — sibling statement-table fix the consumer ticket builds on
- [[statement-grid-class-standalone-subgrid-stacks]] — also edits `statementGridClass` in `FigureTable.tsx`
- [[archetype-gap-statement-period-column-highlight]] — prior statement archetype-gap filed from consumer evidence
