---
area: layout
opened: '2026-12-10'
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
model: sonnet
model_reason: "scoped doc-plus-test change with the cause established; the design call (stay density-keyed) is grounded in ADR-0017"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: '2026-12-10T14:00:00Z'
---

# Transaction-document touch targets regress on phones outside a density provider

## Context

v0.99.0 (PR #980, [[tablet-touch-fails-44pt-tap-targets]]) re-keyed the `transaction-document` 44pt targets from `max-md:` to app density: the `LedgerTable` figure input (`src/components/archetypes/transaction-document/LedgerTable.tsx:338`, `touch && "min-h-11"`) and the lock popover trigger (`src/components/archetypes/transaction-document/parts.tsx:73`, `touch && "size-11"`) now grow only when `useAppDensity() === "lg"` (`src/components/ui/toolbar-band.tsx:96`). A consumer that renders `transaction-document` on a phone without `AppShell`/`ControlDensityProvider`, or with `density="default"`, now gets a 24px lock trigger and 30px figure inputs; before v0.99.0 those reached 44pt below `md` regardless. `useAppDensity()` returns `undefined` both for "no provider" and for `density="default"`, so a `max-md:` fallback cannot tell them apart and would override an explicit `default`.

Decision: stay density-keyed. Every other control primitive (`Button`, `Tabs`, `SearchInput`, sidebar, per `useAppDensity` callers in `src/components/ui/`) already renders its default step with no provider, and [ADR-0017](/docs/adr/0017-compact-density-step.md) keys the surface step to density, not breakpoint; reinstating `max-md:` in two archetypes would make them the only exception. The fix is to state the provider requirement where phone consumers read, and pin it with a test.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Grep every `transaction-document` and other archetype primitive that reads `useAppDensity()` for a 44pt target that used to be `max-md:`-keyed (known: `LedgerTable.tsx:338`, `parts.tsx:73`; check `matrix-grid/MatrixCell.tsx` too) and list each in the CHANGELOG note.
- [ ] Add a consumer note to the `CHANGELOG.md` v0.99.0 entry: phone consumers outside `AppShell` must mount `ControlDensityProvider` (or `density="touch"`) for the 44pt `transaction-document` lock trigger and figure input; `density="default"` opts out of them on purpose.
- [ ] Add the same sentence to the `transaction-document` section of `docs/STYLE.md` "App touch density" (or the archetype contract's consumer notes) so it is not only in the changelog.
- [ ] Add one vitest render test: `<LedgerTable>` without a provider keeps the default step, and inside `ControlDensityProvider density="touch"` the lock trigger and figure input carry `size-11` / `min-h-11`.

## Acceptance

- The v0.99.0 CHANGELOG entry and `docs/STYLE.md` tell phone consumers to mount the density provider for `transaction-document` 44pt targets.
- The new test shows a standalone `LedgerTable` renders the unlifted lock trigger and figure input, and under `density="touch"` both lift to 44pt.
- No other archetype primitive that lost its `max-md:` 44pt rule in v0.99.0 is missing from the consumer note.

## Related

- [[tablet-touch-fails-44pt-tap-targets]] — introduced the density keying
- [[ledgertable-compact-row-lock]]
- [[app-touch-density-control-size]]
- [ADR-0017](/docs/adr/0017-compact-density-step.md) — compact density step; touch keyed to density
