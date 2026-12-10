---
area: archetypes
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 1.5
conventional_hours_by: agent
model: sonnet
model_reason: "one optional prop, one test, one doc line and the demo; follows the existing `action` seam on the state view"
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T00:00:00Z'
---

# Add optional emptyAction slot to PhoneDecisionQueueShell exhausted state

## Context

`PhoneDecisionQueueShell` (`src/components/archetypes/phone-decision-queue/PhoneDecisionQueueShell.tsx:198`) renders the exhausted-queue state as `<StateView variant="empty" title={L.done} />` ("All caught up") with no action. Consumer brickshop-manager's mobile triage (`src/pages/MobileSourcingTriage.tsx`) therefore cannot offer "Check for new leads" (its `useTriggerManualRefresh` hook) once the queue is empty: that button lives only in the card toolbar, which is gone when no card is shown.

`StateView` already takes an optional `action` node (`src/components/ui/state-view.tsx:57`, rendered at line 155, ADR-0007 §7's single next-step action), so the shell only has to pass one through. The consumer has the same pattern as precedent (`shared/ListStateView.tsx:39` `emptyAction`). Opt-in; the default stays unchanged.

## What to do

- [ ] Add `emptyAction?: React.ReactNode` to `PhoneDecisionQueueShellProps` (documented in its JSDoc as the exhausted-queue state's single next-step action) and pass it as `action` to the empty `StateView` at line 198.
- [ ] Add a case to `PhoneDecisionQueueShell.test.tsx`: empty `items` with `emptyAction` renders the node; `emptyAction` omitted renders none.
- [ ] Extend contract item 7 (load/empty states) in `docs/archetypes/phone-decision-queue.md` to name the optional `emptyAction`; the contract has no props table, so no table row.
- [ ] Show `emptyAction` in the empty variant of `src/examples/phone-decision-queue-demo.tsx`.
- [ ] After release, in brickshop-manager: bump the `design-baseline` tag and pass `emptyAction` (consumer follow-up, not part of this ticket's PR).

## Acceptance

- The empty state shows the `emptyAction` node inside the "All caught up" view when `items` is empty and `emptyAction` is passed.
- The empty state renders no action element when `emptyAction` is omitted, unchanged from today.
- `emptyAction` is ignored while `loading` or `error` is set, and the card view is unchanged when `items` is non-empty.
- The new test case passes and `npx tsc --noEmit` stays clean.

## Related

- [[phone-surface-decision-queue]] — archived origin of the archetype
- [[archetype-gap-swipe-triage-queue]] — open gap ticket for the same consumer page
- [ADR-0007](/docs/adr/0007-fleet-house-look-fixed-vs-brand-roles.md) — house look; §7 sets the single next-step action on empty states
