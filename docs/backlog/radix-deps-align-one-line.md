---
area: ui
opened: 2026-12-07
status: ready
value: high
conventional_hours: 3
conventional_hours_by: agent
model: sonnet
model_reason: "cause established (loose caret ranges in package.json resolve to two radix lines); scoped bump plus consumer verification"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-07T00:00:00Z
---

# Align design-baseline @radix-ui dependencies onto one radix line

## Context

`package.json` pins the `@radix-ui/react-*` dependencies with mixed, loose caret ranges (e.g. `react-accordion ^1.2.0`, `react-checkbox ^1.3.3`, `react-radio-group ^1.3.7`). A consumer that installs design-baseline v0.85.0 without its stopgap `overrides` block gets two copies of shared radix internals: `react-context` (1.2.2 + 1.3.0), `react-popper` (1.3.7 + 1.4.0), `react-presence` (1.1.10 + 1.1.11), `react-slot` (1.3.3 + 1.5.0), `react-collapsible` (1.1.20 + 1.2.1), plus `primitive`, `react-primitive`, `collection`, `roving-focus`, `focus-scope`, `portal`, `dismissable-layer`. Duplicate `react-context` copies caused `RangeError: Maximum call stack size exceeded` in controlling-app's vitest (`FinancingContractsSection.test.tsx`) after a radix group bump. controlling-app's `docs/backlog/radix-overrides-drop-after-baseline-align.md` waits on this.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] Bump every `@radix-ui/react-*` entry in `package.json` (accordion, popover, tabs, checkbox, progress, and the rest) together to the current radix line, in one release, and refresh `package-lock.json`.
- [ ] Run `npm ls --all` in design-baseline and confirm each `@radix-ui/*` package resolves to one version.
- [ ] Verify in a consumer (controlling-app) with its `overrides` block removed that `npm ls @radix-ui/react-context` shows one version, then bump the version and tag.

## Acceptance

- `npm ls @radix-ui/react-context` in a consumer without `overrides` shows exactly one version.
- No `@radix-ui/*` package appears in two versions in `npm ls --all`, not only the ones named in the report.
- `npm test` and `npx tsc --noEmit` pass after the bump.

## Related

- [[hygiene-security-renovate-never-ran-advisories-unpatched]] — dependency-bump automation that never ran; explains the drift
- [STACK.md](/docs/STACK.md) — pinned package stack (`@radix-ui/*` row)
