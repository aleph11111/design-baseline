# 0022 — Drop `vaul` from the pinned stack

- **Status:** Accepted
- **Date:** 2026-12-26

## Context

`docs/STACK.md` pinned `vaul` for drawers ("Mobile sheet behavior"), and `package.json` shipped it as a dependency. No component in the package imported it. The mobile sheets are built on `ui/sheet.tsx` (Radix dialog). A search of all seven known consumers on 2026-12-26 found no import of `vaul` either. The operator approved the removal the same day.

## Decision

`vaul` leaves `package.json`, the lockfile and `docs/STACK.md`. Nothing replaces it: a drawer or bottom sheet is `Sheet` from `design-baseline/ui/sheet`.

## Consequences

- Consumers install one package less. A project that imports `vaul` itself lists it in its own `package.json`.
- A drawer need that `Sheet` cannot meet, such as drag to dismiss or snap points, reopens this decision with a new ADR. It is not a reason to add `vaul` or a competitor silently.
