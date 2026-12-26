---
key: PLk
slug: phone-lookup-list
kind: phone-page
version: 1.2
promoted_from: see MANIFEST.json (fleet synthesis, two consumers)
promoted_at: 2026-12-10
source_spec_version: n/a (fleet synthesis; design spec docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md)
status: locked
---

# Archetype PLk — Phone lookup list

## Purpose

A **phone lookup list** is a phone-surface page that finds one record by
typing and opens it: the operator types a few characters, the app asks a
remote source, and a stack of result cards comes back; one tap opens a
result's detail. It is a `kind: "phone-page"` archetype
([ADR-0019](../adr/0019-phone-surface-two-surface-model.md)): it renders
through the phone surface's per-page frame inside the phone shell, never
through the work surface's page frame.

Pick it over its neighbours:

- **list-with-detail** — a work-surface list that filters rows it has already
  loaded. A lookup list loads nothing until the operator types; the query *is*
  the fetch.
- **grouped-list** — rows sectioned by a taxonomy. A lookup list is one flat,
  ranked result stack.
- **a phone detail stack** — once a result is opened, its detail is a
  different phone page.

> **Binding.** The binding is the shipped typed export
> `design-baseline/archetypes/phone-lookup-list`; its props are the contract
> and the sandbox demo (`src/examples/phone-lookup-list-demo.tsx`) is the
> gallery reference.

## Structure

Top to bottom, inside the phone frame:

1. **Frame header** — the phone frame's own: optional back control, the page
   title.
2. **Pinned search band** — the search input and,
   optionally, a **type filter**: a closed set of result types shown as one
   segmented choice. The band stays pinned under the frame header while the
   results scroll beneath it; it never scrolls away.
3. **Results region** — exactly one of the query states below.
4. **Fallback panel** (optional) — a titled secondary panel below the
   results: an "also found" list or an external lookup the operator can run
   when the primary source falls short. Absent when the consumer passes none.
5. **Action bar** (optional) — the phone frame's sticky bar, one primary and
   at most one secondary action.

### Result card

Each result is one card and one tap target as a whole: a title, then a short
list of label/value fields (the facts that tell two similar results apart),
then a trailing chevron that marks it as navigating. A tap calls the
consumer's select handler, which routes to the detail. The chevron is
decorative; there are no other controls inside a card.

## Query states

The archetype owns the state plane; the consumer owns the fetch (and any
debounce). The page passes the query text, whether the query is in flight,
the error if any, and the results. The state is derived, never passed:

| State | When | Results region shows |
| --- | --- | --- |
| **idle** | the query is blank (after trimming) | the shared empty plane with an idle line ("Type to search"); no request has run, so no "no match" |
| **loading** | a query exists and is in flight | the shared loading plane, in the results region only; the search band stays live |
| **error** | a query exists and failed | the shared error plane, with a retry when the consumer passes one |
| **no-match** | a query exists, settled, zero results | the shared empty plane with the no-match line |
| **results** | a query exists, settled, one or more results | the result cards |

Precedence once a query exists is the shared list precedence: loading, then
error, then no-match, then results. Every plane renders through the shared
state view; there is never a full-page spinner and the search never leaves the
screen.

The **fallback panel** renders in every state except idle: the external
lookup matters most exactly when the primary query found nothing or failed.

## Locks

- One search band, pinned under the title row at every width; the type filter, when present, lives in it.
- Cards are the only result presentation. No table, no grid.
- Every tap target (search input, each type-filter option,
  each card, every fallback-panel control) is at least 44px tall.
- Every string the archetype renders on its own (search name, idle line,
  no-match line, loading, error title, retry) has default copy in the project's
  language preset (English or German), each overridable per call site.

## Forbidden patterns

- A page that filters an already-loaded list client-side with this archetype:
  that is a work-surface list.
- A spinner that replaces the whole page, or a search band that scrolls away.
- A "no match" before the operator has typed anything.
- A second action inside a result card.

## Acceptance gate

- At the phone device the search band stays visible below the frame header
  after the results scroll to their end (`check:viewports`).
- Each of idle, loading, error, no-match and results renders through the
  shared state view (unit tests).
- The fallback panel renders below the results and is absent when not passed.
- Every tap target measures at least 44px at phone (`check:viewports`, strict).

## Version log

- **1.1** (2026-12-25) — from tablet width up the search band pins under the
  title row there too, below the navigation at the top.
- **1.0** (2026-12-10) — initial promotion: pinned search with optional type
  filter, multi-field result cards, the five query states, optional fallback
  panel.
