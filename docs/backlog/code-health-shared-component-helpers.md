---
area: layout
opened: 2026-12-26
status: ready
value: normal
conventional_hours: 8
conventional_hours_by: agent
depends_on: [code-health-dead-public-surface]
model: opus
model_reason: "merges copies that differ slightly; prop types must not leak internals into the public API"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-26T00:00:00Z
---

# Small component helpers exist once instead of in several copies

## Context

Batch E of the 2026-12-26 code-health session (operator approved). Paths are under `src/components/` unless noted.

- Default link renderer, 5 copies: `archetypes/phone-detail-stack/PhoneDetailStackShell.tsx:137`, `archetypes/phone-status-overview/PhoneStatusOverviewShell.tsx:85`, `archetypes/shared/RowActionsMenu.tsx:76`, `layout/HeaderActions.tsx:88`, `archetypes/transaction-document/parts.tsx:14`
- `matchMedia` subscription, 3 copies: `src/hooks/use-mobile.ts`, `ui/toolbar-band.tsx:81`, `archetypes/list-with-detail/DetailOverlay.tsx:15`
- Workflow tone to badge variant, 2 copies: `PhoneDetailStackShell.tsx:117`, `archetypes/grouped-list/WorkQueue.tsx:70`
- Required marker, 3 copies: `archetypes/raw-select/select-field.tsx:133`, `archetypes/shared/fieldFrame.tsx:78`, `ui/form.tsx:116`
- Error to text, 2 copies: `archetypes/phone-decision-queue/PhoneDecisionQueueShell.tsx:71`, `ui/state-view.tsx:61`
- Nav list rendering, 3 copies inside `layout/Sidebar.tsx`; the link class retyped in `layout/BottomNav.tsx`
- Toolbar band condition, 3 copies: `layout/PageFrame.tsx:225`, `archetypes/analytics-dashboard/DashboardShell.tsx:35`, `archetypes/kanban-board/BoardShell.tsx:40`
- Props retyped by hand: `CrudDialogFooter` and `FormPageActions` over `ActionFooterBar`, `WizardShell` over `WizardPanel`

Held by the operator, not part of this ticket: the three copies of the phone action button.

## What to do

- [ ] Extract one helper per listed group and import it from every listed site; reuse `src/hooks/use-mobile.ts` for the media-query group.
- [ ] Compare the copies first and keep an intended difference as it is; name a group that is not a real duplicate in the PR description and leave it alone.
- [ ] Derive the retyped props with `Pick`, without exposing `showDestructive`, `disableActionsWhileDeleting`, `firstBackLabel`, `onFirstBack` or `className` where they are not public today.
- [ ] Bump the package version, the affected MANIFEST entry versions and the CHANGELOG (rules 8 and 11 of `docs/RULES.md`).

## Acceptance

- Each listed group is defined once, or the PR description shows why its copies differ on purpose.
- The public props of all touched components are unchanged, checked with `npm run verify:exports` and `npx tsc --noEmit`.
- Rendering without `window.matchMedia` returns the same result as before.
- The screenshot baselines are unchanged.
- `npm test` exits 0.

## Related

- [[code-health-dead-public-surface]] — must ship first: it removes props in `PageFrame.tsx` and `BottomNav.tsx`, two files this ticket refactors
- [[refactor-nav-active-route-matcher-triplication]]
- [[refactor-labeled-field-frame-triplication]]
- [[refactor-mode-aware-footer-core-duplication]]
