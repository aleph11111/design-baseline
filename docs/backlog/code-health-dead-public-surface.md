---
area: archetypes
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 7
conventional_hours_by: agent
depends_on: [code-health-table-shell-shared-logic]
model: sonnet
model_reason: "listed removals with consumer evidence already gathered; closed-API removal procedure is documented"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Dead props, exports and the vaul dependency leave the package surface

## Context

Batch D of the 2026-12-26 code-health session (operator approved, including the `vaul` removal). The package exports props, constants and one dependency that nothing uses. The session searched all seven consumers (brickshop-manager, controlling-app, mistra, hk-crm, company-finder, gebo-stock-kiosk, behandlungskompass) and found no use of the package's version of any item below; mistra and brickshop-manager define same-named copies of their own.

Items (paths under `src/components/` unless noted):

- `archetypes/crud-dialog/crudStrings.ts` `CRUD_ERRORS` and `useCrudErrors`; `useCrudDialogController.ts:56` `DEFAULT_CRUD_DIALOG_LABELS`; their exports at `crud-dialog/index.ts:28,37`; the wrong comments at `useCrudDialogController.ts:23,93`
- `archetypes/statement-with-filters/StatementTable.tsx:325-329` `StatementRow.indent`, deprecated and ignored
- `archetypes/matrix-grid/MatrixGridShell.tsx:56,116,130` `getRowId`
- `archetypes/raw-textarea/TextareaField.tsx:34,60,76-77` `helperText`, alias of `hint`
- `layout/BottomNav.tsx:19-20` and `layout/navMatch.ts` `end`, alias of `exact`
- `layout/SurfaceFrame.tsx` `overflow="auto"`, `ref` and the comment naming the missing `FRAME_CHROME`
- `vaul`: `package.json:110`, `docs/STACK.md:33,54`, lockfile
- Surplus exports: the `MAX_INLINE_FIELDS` re-export (`layout/PageFrame.tsx:348`), `PAGE_SHELL_FRAME_KEYS` (`PageFrame.tsx:149`), `LABEL_MIN` (`archetypes/transaction-document/ledger.ts:68`), `TableBulk` (`archetypes/list-with-detail/presentations/TableBody.tsx:64`)
- Misleading comments in `NestedPageHeading.tsx`, `StatTile.tsx` and `src/styles/tokens.layer.css`

## What to do

- [ ] Re-run the consumer search for each item before removing it, and drop from this batch any item a consumer uses.
- [ ] Remove the listed props, constants, exports and tests; keep the `BottomNavItem` type name, which consumers import.
- [ ] Remove `vaul` from `package.json`, the lockfile and `docs/STACK.md`, following the divergence rule in `docs/STACK.md`.
- [ ] Correct the three misleading comments.
- [ ] Update the contracts `docs/archetypes/statement-with-filters.md:49-50` and `docs/archetypes/matrix-grid.md:149,336`, the `MAX_INLINE_FIELDS` location in `docs/STYLE.md:207`, and the closed-API removal table in `docs/PACKAGE.md`.
- [ ] Bump the package minor version, the affected MANIFEST entry versions and the CHANGELOG (rules 8 and 11 of `docs/RULES.md`).

## Acceptance

- A repo-wide grep for each removed name returns no hits outside the CHANGELOG, `docs/PACKAGE.md` removal rows, dated audits and archived tickets.
- `docs/PACKAGE.md` shows one removal row per removed prop or export, naming its replacement.
- `npm ci` exits 0 without `vaul` in the lockfile's direct dependencies.
- `npx tsc --noEmit`, `npm test` and `npm run verify:exports` exit 0.
- The screenshot baselines are unchanged.

## Related

- [[code-health-table-shell-shared-logic]] — must ship first: it rewrites the bulk types in `TableBody.tsx` that this ticket unexports
- [[hygiene-week-dead-and-orphaned-exports]]
- [[radix-deps-align-one-line]]
- [[story-coverage-crud-dialog-primitives-serve-no-story]]
- [docs/STACK.md](/docs/STACK.md) — pinned package stack
