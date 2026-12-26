---
area: archetypes
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 8
conventional_hours_by: agent
depends_on: [code-health-english-literals-through-labels]
model: opus
model_reason: "several near-identical copies with small intended differences that must survive the merge"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Table shells share one bulk-selection, header-action and stepper implementation

## Context

Batch C of the 2026-12-26 code-health session (operator approved). The table-like archetype shells carry copies of the same logic. Paths are under `src/components/archetypes/`:

- Bulk toggle and row-label logic: `settings-table/SettingsTableShell.tsx:392-445` and `list-with-detail/ListWithDetailShell.tsx:313-331`.
- Merging the primary slot into header actions: `settings-table/SettingsTableShell.tsx:691-709` and `structure-builder/StructureBuilderShell.tsx:133-144`.
- Previous / next stepper: `list-with-detail/ListWithDetailShell.tsx:364-384` and `matrix-grid/MatrixInspector.tsx:53-68`.
- The row preamble in `list-with-detail/presentations/CardGridBody.tsx` and `ActionRowBody.tsx`.
- `settings-table/SettingsTableShell.tsx:486` renders an empty actions header cell, while `list-with-detail/presentations/TableBody.tsx:164` gives it a screen-reader name.

Held by the operator, not part of this ticket: one shared table body for `settings-table` and `list-with-detail`.

## What to do

- [ ] Move the bulk toggle and row-label logic into `shared/bulkSelection.tsx` and use it in both shells.
- [ ] Move the primary-slot merge into `src/components/layout/HeaderActions.tsx` and use it in both shells; History stays first among the secondary actions.
- [ ] Extract one stepper for `ListWithDetailShell` and `MatrixInspector`, keeping the list's label override.
- [ ] Extract the shared preamble of `CardGridBody` and `ActionRowBody`.
- [ ] Give the actions header cell in `SettingsTableShell` the same screen-reader name as `TableBody.tsx:164`.
- [ ] Bump the package version, the affected MANIFEST entry versions and the CHANGELOG (rules 8 and 11 of `docs/RULES.md`).

## Acceptance

- Each listed piece of logic exists once, and both former owners import it.
- The actions column header in `settings-table` returns an accessible name in a test.
- The props of all touched shells are unchanged.
- The screenshot baselines are unchanged.
- `npx tsc --noEmit` and `npm test` exit 0.

## Related

- [[code-health-english-literals-through-labels]] — must ship first: it edits the label presets that the merged row-label and stepper code reads
- [[code-health-settings-table-shell-prop-reforwarding]]
- [[code-health-list-state-view-triplicated]]
- [[refactor-identifier-cell-column-config-duplication]]
