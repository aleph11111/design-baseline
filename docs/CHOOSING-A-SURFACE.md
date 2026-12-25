---
slug: choosing-a-surface
kind: methodology
version: 2.7
status: locked
governs: [A, B, C, J, K, D3, F2, M]
---

# Choosing a surface

The single decision this document owns: **when an entity needs to be created, read, or
edited, which surface does it get?** A token, a row, a dialog, a section, or a page.

This is the doc that `list-with-detail`, `crud-dialog`, `form-page`, `detail-overview`,
and `tabbed-settings` all defer to when they say "see `docs/CHOOSING-A-SURFACE.md`". It
is deliberately upstream of every archetype spec: an archetype tells you *how* to build a
shape correctly; this tells you *which shape* the situation calls for. Get this wrong and
the app fragments into a set of individually-correct pages that don't feel like one
product — every page passes its own spec, and the whole still feels stitched together.

> **The one rule.** Default to the *lowest* rung that holds the interaction. Escalate only
> when the current rung provably overflows — never by habit, never "to be safe", never
> because a sibling entity happens to have a page. An unjustified escalation is drift
> (red), not variation (yellow).

### The two questions this doc answers

1. **Part 1 — Entity surfaces.** For a single domain entity that is created, read, or
   edited, which surface does it get? (the CRUD ladder: token → row → dialog → overlay → page)
2. **Part 2 — Collection & overview surfaces.** For a page whose job is *not* one entity's
   CRUD lifecycle — presenting a collection, a set of numbers, a process, a configuration —
   which page archetype does it get?

A third law — *where elements go **inside** a chosen surface* (title, actions, search,
filters, counts, per-row menus) — is not a selection question at all. It is placement, and
it lives in its own doc: [`docs/PLACEMENT.md`](./PLACEMENT.md). Selection picks the
container; placement governs the container's insides. Both must hold for an app to feel
whole.

---

## Why this exists (the scar)

An entity's surface is not a styling choice — it is a **navigation-model** choice, and the
navigation model is felt long before the pixels are. Two surfaces can share every token
(type, color, spacing, components) and still feel like different applications, because one
keeps you in place and the other tears the screen down and rebuilds it somewhere else.

When each entity's author picks a surface independently, an app ends up running **two
navigation conventions at once**: some entities create/edit in an in-place dialog, others
navigate to a dedicated route. The user's muscle memory, built on one, breaks on the
other. That mismatch — not the visual layer — is the "this screen is from a different map"
feeling. This document removes the per-author choice so the whole app resolves the same
job to the same surface every time.

---

## Step zero — work surface or phone surface

Before either part, settle which **surface** the route group belongs to
([ADR-0019](adr/0019-phone-surface-two-surface-model.md)). It is decided per route group,
not per page, by the group's primary device:

| Surface | Primary device | Route-group layout | Per-page frame | Page archetypes |
|---------|----------------|--------------------|----------------|-----------------|
| **Work surface** | desktop / laptop (a phone only has to stay readable and navigable) | `AppShell` | `PageFrame` | `kind: "page"` — every archetype in Parts 1 and 2 |
| **Phone surface** | phone (one column, bottom nav, back header, pinned action bar); from `md` up a centred column under a top nav | `PhoneShell` | `PhoneFrame` | `kind: "phone-page"` — the `phone-*` family |

A phone surface is for jobs done standing up or on the move: scan or look up an item, run a
short task form, triage a queue, read a status or a document. A job that needs tables, side
panels or many columns stays on the work surface even when someone opens it on a phone. The
phone family maps a job to a shape the same way Part 2 does — `phone-launcher` (home tiles),
`phone-lookup-list` (search by typing), `phone-detail-stack` (read one record),
`phone-task-form` (one short form), `phone-kpi-summary` (numbers at a glance),
`phone-thread` (messages), `phone-decision-queue` (one card at a time),
`phone-document-view` (documents and PDFs), `phone-status-overview` (where a case stands, with next steps). Each phone page renders exactly one of them
(`docs/RULES.md` rule 12); no page imports `PhoneFrame`.

---

## Part 1 — Entity surfaces: create, read, edit

For a single domain entity, its surface is chosen on the ladder and the two spectrums that
follow.

### The surface ladder

A single entity climbs this ladder as it gains depth. Each rung is a real archetype (or a
primitive within one). Start at the bottom; stop at the first rung that holds.

| Rung | Surface | Archetype | Use when the entity… | Navigation cost |
|------|---------|-----------|----------------------|-----------------|
| 1 | **Token** | Badge / cell | is a single value or status | none |
| 2 | **Row** | list row (A / K) | is one line among peers, no own screen | none |
| 3 | **Dialog** | crud-dialog (J) | is created/edited from a parent that owns the context | overlay — origin stays mounted |
| 4 | **Detail overlay** | list-with-detail (A) | is read as a summary from its list (master-detail) | overlay — list stays mounted underneath |
| 5 | **Detail page** | detail-overview (C) | owns collections, tabs, or sub-entities of its own | full route — page swap |

**Escalation triggers — the only reasons to climb a rung:**

- **2 → 3 (row → dialog):** the row needs a full create/edit lifecycle (validated form,
  save, delete) that doesn't fit inline.
- **3 → 5 (dialog → page):** the entity's form or view outgrows a side-sheet — it owns
  child collections, needs 3+ logical tabs, or the read view is a dashboard in its own
  right. (A J dialog caps at 2 tabs by spec; needing a third is the signal.)
- **4 → 5 (detail overlay → page):** the detail is no longer a summary — it's a workspace the
  user parks in and navigates within (its own sub-tabs, its own child lists) — or its
  content does not fit the overlay's ceiling without scrolling sideways.

Never skip from rung 2 straight to rung 5 because "it'll probably grow." Build the rung the
entity needs today; the archetypes are designed so climbing later is a bounded change. A
row that already carries the summary may link straight to a page the entity needs *today*
(see the read/detail spectrum below).

---

## The create/edit spectrum — dialog (J) vs. page (B)

This is the decision that drifts most often, so it gets an explicit rule.

**Default: create and edit happen in a `crud-dialog` (J) — a right-side sheet over the
surface you triggered it from.** The list, the detail, the board you were on stays mounted
behind it. This is the correct answer for the large majority of business entities.

**Escalate to a `form-page` (B) — a dedicated `/<resource>/new` and `/<resource>/[id]/edit`
route — only when at least one of these is true** (the triggers named in the B spec):

- the form must be **deep-linkable / bookmarkable** (shared in a link, reopened by URL,
  survives back/forward as a distinct history entry);
- the creation context is **not owned by a parent page** (there is no list or detail the
  create was launched *from* — e.g. a top-level "New invoice" from global nav with no
  parent scope);
- the form is **genuinely large** — multiple sections that would make a sheet a scroll
  marathon, or a multi-entity composition.

If none of those hold, it's a dialog. "It has a lot of fields" is not by itself a page
trigger — a J dialog supports flat, two-column, and two-tab bodies precisely so that
field-heavy entities stay in place.

```
                        ┌─ deep-linkable / bookmarkable? ─┐
  create or edit  ──►   ├─ no owning parent context?      ├─ any YES ─►  form-page (B)
                        └─ genuinely large / multi-part?  ─┘
                                     │
                                  all NO
                                     ▼
                             crud-dialog (J)   ← default
```

**One dialog per entity, invoked from anywhere.** When an entity is created/edited in a
dialog, there is exactly one dialog component for it, opened from every call site (list row,
detail panel, another entity's page) with `open` + `entityId` + `onClose` and optional
`defaultValues`. Do not build per-context create routes or per-context copies. This is
crud-dialog Layer 15 — it's what lets "add a contact to this company" open over the company
with the company pre-filled, instead of navigating away to a foreign namespace.

---

## The read/detail spectrum — overlay (A) vs. page (C)

**Default: a shallow entity's detail opens in-shell, over its list** — the
`list-with-detail` (A) detail overlay, a side sheet anchored to the trailing edge (since A
v3.0 it never renders in the page flow beside the list). Selecting a row opens it; the list
stays mounted underneath, its edge visible, and closing the overlay returns to the same
scroll position. The overlay is as wide as its content needs, between a floor and a ceiling
(A v4.2, ADR-0010), and never scrolls sideways.

**Escalate to a `detail-overview` (C) page — a `/<resource>/[id]` route — when the entity
owns depth of its own:** child collections (contacts, deals, devices, activity), its own
sub-navigation/tabs, actions that operate on those children — **or when its detail does not
fit the overlay's ceiling** (a table the user would have to scroll sideways to read).
Companies are a page; a lightweight contact usually is not.

**Two ways to reach a C page from a list, chosen by what the row already shows:**

- **Row → overlay → page** when the overlay adds a summary the row does not carry. The
  overlay is the summary and the jump-off ("Open full page →"); the page is the workspace.
- **Row → page directly** when the row already shows the entity's summary and the detail
  *is* a child collection or workspace. An overlay in between would only repeat the row
  and add a click. This is sanctioned, not drift.

The drift is a row that navigates away when there is a summary to show and no workspace
behind it, or an overlay that crams a workspace into a sheet.

`detail-target` (route vs. dialog vs. overlay vs. none) is expressed through the consumer's
`onRowSelect` handler — it is a composition choice governed by this document, not a prop and
not per-page license to improvise.

---

## Part 2 — Collection & overview surfaces

Part 1 chooses the surface for *one entity*. But most pages exist to present a **set** of
things, a set of **numbers**, a **process**, or a **configuration** — and those page shapes
are themselves archetypes. Choosing among them is the second half of surface selection, and
it drifts just as easily: a collection gets built as a bespoke table on one page and a
card grid on another, or numbers land in a hand-rolled panel instead of the dashboard shape.

**Choose by the page's primary *job*, not by the entity on it.** A single entity legitimately
appears in several of these — a Company is a *row* in the companies list (A), a *card* on a
pipeline (P), and a *page* of its own (C). That is expected, not drift: the surface follows
the job of the page, and the placement grammar (`PLACEMENT.md`) keeps the entity recognizable
across all of them.

> **Default collection surface: `list-with-detail` (A).** Reach for another archetype only
> when the job specifically matches its shape. Numbers existing is not a reason to build a
> dashboard; a status field existing is not a reason to build a board.

### The chooser

| The page's job | Archetype | Reach for it when | Use a different one if |
|----------------|-----------|-------------------|------------------------|
| Scan / act on a flat set of records | **list-with-detail (A)** | rows are peers in one table or grid; select → overlay or page | rows fall into named groups → **K**; data is one measure across two axes → **M** |
| Present records already split into named groups | **grouped-list (K)** | items belong to sections (by owner, stage, category), each a bounded group | the groups are a pipeline you drag items between → **P** |
| Move items through a workflow | **kanban-board (P)** | status *is* the process and changing it is the primary action | status is only read, not changed → **A** with a status badge |
| Present one measure across two dimensions | **matrix-grid (M)** | data is inherently row × column (resource × period, plan × month) | it's just a list that happens to have columns → **A** |
| Show a domain's state at a glance | **analytics-dashboard (G)** | KPIs + mixed read-only widgets, drill-down leads out | it's one itemized document with totals → **R** |
| Present a formal, itemized, printable document | **report (R)** | line items + totals, meant to be read / exported / printed | it's an interactive, editable set → **A** / **M**; it's a wide multi-page statement for print-to-PDF → **Pr** |
| Print a wide financial statement to PDF | **print-statement (Pr)** | a print-only route with no app chrome; multi-column tables over several A4 pages, scope fixed by the route | it's one bounded invoice-shaped document → **R**; the user still re-scopes it with filters → **F** |
| Build or edit a hierarchical structure from a pool of items | **structure-builder (Sb)** | an editable line tree (reorder, re-parent) beside a palette of items to place, a coverage check, versions and a template list with New / clone | the structure is only read → **F** / **R**; the rows are flat and edited one by one → **D2** / **A** |
| Correct the same one to three values on many rows | **editable-table (Et)** | prices, stock counts, minimums: typed or pasted down a column, changed in bulk, saved together | a row needs its whole form → **A** / **D2** with **J**; the cell is the crossing of two entities → **M** |
| Show one sales order, offer or purchase order and its next step | **transaction-document (Td)** | a document with a money table, a state machine and one next action; related documents form a chain (lead › offer › purchase order) | it's a record with free sections and no money table → **C**; it's a finished document to read or print → **R** / **Pr** |
| Triage a time-ordered stream of events | **feed-inbox (H)** | scannable events / notifications, read-or-act | entries are anchored to dates you navigate → **calendar** |
| Place time-anchored entries on a grid | **calendar** | day / week / month position carries meaning | order matters but the date does not → **H** |
| Administer many records of one config kind | **settings-table (D2)** | CRUD over a lookup / config table (create/edit via **J**) | it's a handful of grouped options → **D3** / **F2** |
| Configure one area through a few independent groups | **settings-sections (D3)** | a short stack of titled sections on one scroll, each saving itself; page verbs (Refresh, New …) in the header | a group needs the whole surface → **F2**; it's many records of one kind → **D2**; it's one entity with one commit → **B** |
| Configure one thing across grouped options | **tabbed-settings (F2)** | settings divided into tabbed sections, each big enough to need the whole surface | the groups fit together on one scroll → **D3**; it's a flat table of records → **D2** |
| Walk a user through a staged operation | **import-wizard (W)** | multi-step input with a step indicator, no single owned entity | it's a single form → **B** / **J** |

**When nothing fits.** Do not invent a one-off page shape. If two or more pages independently
need the same shape that no archetype covers, that is a new-archetype proposal under the
Rule of 2 (`docs/archetypes/README.md`) — not license to hand-roll. A single outlier stays a
documented one-off, excluded from the archetype set.

---

## Quick reference

**Entity surfaces (Part 1)**

| The job | Surface | Archetype |
|---------|---------|-----------|
| Create an entity from a list / detail you're on | Sheet dialog | **J** |
| Edit an entity in place | Sheet dialog | **J** |
| Create with no owning parent, or deep-linkable, or very large | Dedicated route | **B** |
| Read a shallow entity's summary from its list | Detail overlay over the list, content-sized | **A** |
| Read an entity that owns collections + tabs | Dedicated route | **C** |
| Add a child to a parent (contact → company) | Child's J dialog, opened over the parent, pre-filled | **J** (Layer 15) |
| A settings / config record | Sheet dialog over the table | **J** + **D2** |

**Collection & overview surfaces (Part 2)**

| The job | Archetype |
|---------|-----------|
| Flat set of records | **A** |
| Records in named groups | **K** |
| Workflow / pipeline | **P** |
| One measure × two dimensions | **M** |
| Numbers at a glance | **G** |
| Itemized printable document | **R** |
| Stream of events | **H** |
| Time-anchored entries | **calendar** |
| Config table / stacked settings sections / tabbed settings | **D2** / **D3** / **F2** |
| Staged operation | **W** |

---

## Applying this to a project *(required at adoption)*

The rule above is generic. Every consuming project MUST resolve it into a local
`docs/SURFACES.md` at adoption time: one table row per domain entity (create/edit
surface, read surface, notes) and one row per top-level page (archetype, why). That
table is the project's binding resolution — reviews check against it, and changing a
row requires the same grounding as changing this doc.

Template:

| Entity | Create / Edit | Detail / Read | Notes |
|--------|---------------|---------------|-------|
| … | J dialog *(default)* | A overlay / C page | escalation trigger, if any |

| Page | Archetype | Why |
|------|-----------|-----|
| … | A / K / P / M / G / R / H / D2 / D3 / F2 / W | one line |

---

## Server page + client screen (Next.js App Router)

A server `page.tsx` cannot import an archetype itself (archetypes need client callbacks such
as `onBack` and `renderLink`). Keep the page a thin server component that renders a client
`*-screen.tsx`; the screen imports exactly one archetype shell. The `pageShell` lint follows
that one local import, so the page needs no exclusion or `grandfathered` entry:

```tsx
// app/portal/befund/page.tsx (server)
import { BefundScreen } from "./befund-screen";
export default async function Page() {
  return <BefundScreen data={await load()} />;
}

// app/portal/befund/befund-screen.tsx ("use client")
import { PhoneDetailStackShell } from "design-baseline/archetypes/phone-detail-stack";
```

Only one level is followed: a page importing a module that imports the screen still fails.

---

## What this document does *not* decide

- **Where things go inside a surface** — the placement grammar (title, actions, search,
  filters, counts, per-row menus, footers) is [`docs/PLACEMENT.md`](./PLACEMENT.md). This
  doc picks the container; that doc governs its insides.
- **Visual style** — tokens, type, spacing, color live in `docs/STYLE.md`. This doc never
  touches pixels.
- **Data fetching** — how a surface loads its data is the archetype's Layer 8 contract, not
  a surface-choice concern.
- **Whether a shape deserves a new archetype** — that's the Rule of 2 in
  `docs/archetypes/README.md`. This doc only selects among archetypes that already exist.

---

## Revision log

- **2.7** (2026-12-26) — Part 2 adds **editable-table (Et)**: many rows of one
  kind whose one to three key values are corrected in place and saved together.

- **2.6** (2026-12-10) — Step zero: the work surface / phone surface split
  (ADR-0019). A route group picks `AppShell` or `PhoneShell` by its primary
  device; a phone page picks one `phone-*` archetype.

- **2.5** (2026-11-09) — Part 2 adds **transaction-document (Td)**: a sales
  order, offer or purchase order — five typed slots, one home per fact, the
  primary action only in the next-step panel. Pick it over C when the record
  is a document with a money table and a next step.

- **2.4** (2026-11-05) — Part 2 adds **structure-builder (Sb)**: the editor
  for a hierarchical structure (a report's line tree) built from a palette of
  items, with a coverage check, version history and a template list. Pick it
  over F/R when the structure itself is edited, not read.

- **2.3** (2026-11-04) — Part 2 adds **print-statement (Pr)**: the print-only
  route for a wide, multi-page statement. Pick it over R when the document is
  unbounded and printed rather than read in the app, and over F when nothing on
  the page re-scopes it.

- **2.2** (2026-10-19) — Part 2 adds **settings-sections (D3)**: a short stack of
  independent, self-saving sections on one scroll. Pick it over F2 when the groups
  fit together without tabs, over D2 when the page edits options rather than many
  records, and over B when sections save independently instead of one commit.

- **2.1** (2026-10-15) — The read/detail spectrum matches list-with-detail v3.0+: the A
  detail is an overlay over the list, not a pane beside it, and it sizes to its content
  (ADR-0010). A detail that cannot fit the overlay's ceiling escalates to C. Row → C route
  directly is sanctioned when the row already shows the summary and the detail is a child
  collection or workspace; it was previously called drift.

- **2.0** — Promoted to the Design Baseline. Project-specific application tables replaced
  by the required per-project `docs/SURFACES.md` resolution.

- **1.1** — Added Part 2 (collection & overview surface chooser: A / K / P / M / G / R / H /
  calendar / D2 / F2 / W), the "two questions" framing, and the split of *placement* into
  `docs/PLACEMENT.md`. Expanded the quick reference and the hk-crm application table to cover
  collection pages.
- **1.0** — First draft. Reifies the surface ladder and the create/edit + read/detail
  spectrums that `list-with-detail`, `crud-dialog`, `form-page`, `detail-overview`, and
  `tabbed-settings` already referenced. Adds the hk-crm application table and the
  core-entity convergence note.
