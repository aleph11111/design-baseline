---
key: PhLa
slug: phone-launcher
kind: phone-page
version: 1.0
promoted_from: fleet synthesis (phone-surface family; the evidence is listed on the MANIFEST entry)
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec — fleet-synthesis promotion for the phone-surface family; ADR-0019)
status: locked
---

# Archetype PhLa — phone-launcher

The **phone home**: a two-column grid of
large tiles. Each tile names one task the operator does on the phone and either
goes to that task's phone route or opens a sheet in place. A launcher answers
"what can I do from here?"; it shows no records, no figures and no table.

A `kind: "phone-page"` archetype ([ADR-0019](../adr/0019-phone-surface-two-surface-model.md)):
it renders through the phone frame inside the phone route group's shell, never
through the work-surface page frame. Distinct from a dashboard (no KPI region;
a phone page of figures is the KPI-summary phone archetype) and from a lookup
list (no search, no rows).

> **Binding.** The baseline binding is the shipped, typed export — import
> `design-baseline/archetypes/phone-launcher`. The launcher shell's props are the
> API; the sandbox demo (`src/examples/phone-launcher-demo.tsx`) is the gallery
> reference.

## Layer 1 — Route config

The index route of a phone route group (the phone home). One launcher per route
group; a sub-area with its own task set may have its own launcher route.

## Layer 2 — Page shell

The page renders exactly one launcher shell and nothing else at the top level
except the sheets its sheet tiles open. The page never renders the phone frame
itself (RULES.md rule 12).

## Layer 3 — Page header

- **Title** — the area's name ("Home"). A home launcher has no back control; a
  sub-area launcher may take one.
- **Header actions** — optional, at most a few icon actions (notifications,
  messages), each opening a popover or sheet. They stay pinned beside the title
  while the grid scrolls, every one a full touch target, and never widen the page. Page
  navigation does not go here: the phone surface's navigation owns it.

## Layers 4–6 — The tile grid

- Two columns at phone width, equal tile widths, tiles of one row equal height.
- A tile carries an **icon**, a **title** (one short task name) and an optional
  **description** (one line of what it does, clamped to two lines).
- A tile's **action** is a closed choice, exactly one of:
  - **link** — a target route; the tile is a link, rendered through the page's
    router link adaptor, and tapping it navigates;
  - **open sheet** — a callback; the tile is a button that opens a sheet the page
    owns, and tapping it never navigates.
- The whole tile is the tap target. No nested controls inside a tile.
- Order tiles by frequency of use; no grouping headings, no badges in v1.0.
- No data table, no KPI region, no search field, no sticky action bar.

## Layer 7 — States

Loading, error and empty render through the shared list state view in place of
the grid, never a full-page spinner:

- **Loading** — while the tile set (for example, permission-filtered) loads.
- **Error** — the shared error plane with a retry.
- **Empty** — no tile is available to this operator; the copy says so.

Header actions stay visible in every state.

## Layers 8–12

- **Data** — a tile list, usually static per role; when it depends on
  permissions, the page filters it before passing it in.
- **Mutations** — none; the launcher only routes and opens sheets.
- **Mobile variant** — the launcher is phone-only; there is no work-surface form.
- **Permissions** — the page decides which tiles an operator sees.

## Acceptance gate

- Two-column tile grid at phone width; each tile shows icon, title and
  description.
- A link tile navigates; a sheet tile opens its sheet and does not navigate.
- Header actions render above the grid and do not widen the page at phone width.
- Every tap target is at least 44px (`check:viewports`, phone, strict).
- Loading, empty and error render through the shared state view.

## Version log

- **1.0 (2026-12-10)** — first version: header actions band, two-column tile
  grid, link-or-sheet tile action, shared state planes.
- **1.1 (2026-12-10)** — header actions pin in the frame's sticky header instead of a body band.
