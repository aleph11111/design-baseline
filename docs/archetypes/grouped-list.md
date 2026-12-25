---
key: K
slug: grouped-list
kind: page
version: 4.8
promoted_from: hk-crm
promoted_at: 2026-05-22
source_spec_version: 1.6
status: locked
---

# Archetype K — Grouped list

> **v4.8 (2026-12-24) — page lead (ADR-0020).** The shell takes one optional
> `lead`: the one thing that counts now, on a surface filled with the brand
> accent, between the page header and the first section card (Layer 3).
> Additive; a page without `lead` renders unchanged.

> **v4.7 (2026-11-30) — page-level detail.** The shell takes one optional
> `detail` for the page: one selected row shared by every section, one detail
> overlay for it, opened from whichever section holds the row. Same props and
> the same overlay surface as `list-with-detail` (on every width — never an
> in-flow pane beside the stack). Forbidden #5 narrows to a detail *inside* a
> section. Additive; a page without `detail` renders unchanged.

> **v4.6 (2026-11-16) — work-queue variant.** Groups can be keyed by
> **workflow step** (what has to happen next) instead of a browsing taxonomy:
> a view switch with counts, one card per non-empty step with a toned count
> and one bulk action, empty steps collapsed into one pipeline line, a
> waiting-age cell with thresholds, and bounded single-line row density. See
> "Work-queue variant" below. Additive; taxonomy-grouped pages are unchanged.

> **v4.1 (2026-11-05) — back link to the parent page (Layer 3).** A
> grouped-list page can sit under a parent route: the page header now takes
> the shared back-link props — `backHref` / `backLabel`, with `renderBackLink`
> injecting the router link — so a consumer that was rendering `PageFrame`
> alone for such a page can move onto the grouped-list shell and keep its back
> link. Same three props, same names as `list-with-detail`, `detail-overview`
> and `form-page`. Additive; no breaking change.
>

## Purpose

A **grouped list** page is the variant of Archetype A used when a flat table would obscure a taxonomy the user wants to browse together. Instead of one table, the page renders **one section per group**, each headed by the group's name, with an optional trailing "ungrouped" section for rows whose taxonomy reference is missing or unmatched. Use this archetype whenever splitting the rows into separate pages would fragment a coherent browsing flow but a single flat table would lose the taxonomy structure (catalogues by category, employees by department, articles by topic, …).

K **inherits A's table contract**. Layers 6–10 (table, empty states, data, types, mutations) are delegated to the inner **list-with-detail shell** and follow A's rules unchanged. The layers below specify only what differs from A or what the outer grouping wrapper adds on top.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/grouped-list`; the prop surface is the API and the sandbox demo (`src/examples/grouped-list-demo.tsx`) is the gallery reference.

---

## Layer 1 — Route config

**Required:**
- Path: single-segment route (e.g. `/items`, `/articles`, `/products`). No nesting except dedicated detail or new sub-routes.
- Wrap in the project's **route-level auth guard**. No role requirement unless RBAC is in scope for the page.
- Lazy-load the page component behind the framework's **lazy-load boundary** when the framework supports it.

**Forbidden:**
- Static imports of grouped-list pages.

---

## Layer 2 — Page shell

**Required:**
- The page renders inside the project's **top-level app shell**. The shell mounts providers; consumers do not re-mount them at the page level.
- **No page inset** (the app shell's `<main>` region supplies it), same as A.
- **A render-error boundary** wrapping page content at the page component level.

**Allowed variation:**
- Page-level React context provider — optional. Use only when filter or selection state is consumed by more than one child component tree.

**Forbidden:**
- Missing render-error boundary.

---

## Layer 3 — Page header

**Required:**
- **`title`** — the page title, passed once to the shell. No second title on the grouped surface, no hand-rolled header.

**Allowed variation:**
- **`subtitle`** / **`badges`** — compact metadata and read-only status next to the title.
- **`actions`** — verbs on the whole page, most commonly the single Add action (primary). Independent of `toolbar`: omitting the toolbar never orphans the Add action.
- **Back link (optional): back to the parent page** — only when the grouped-list route sits under a parent. `backHref` / `backLabel`, with `renderBackLink` injecting the router link. Never a bespoke leading control beside the title.
- **Lead (optional): `lead`** — the **one thing that counts now** on this page (the next appointment, the order that waits longest), on a surface filled with the brand accent between the page header and the first section card. It holds a short `line`, a `title` (a name, a time or one number), free `content` and at most one `action`. The page title stays above it; the toolbar stays on the first card. With a lead `action`, the header's primary action renders as a secondary one, so the page keeps one filled button. Under a parent page there is no lead.

**Forbidden:**
- A lead that collects metrics, repeats the page title, or is always the same whatever the data says. If nothing counts more than the rest, omit it.
- A second filled surface beside the lead, or a lead built by hand.

---

## Layer 4 — Toolbar

The `toolbar` slot holds everything that **scopes** the rows across every section. It is **page-level**, not per-section.

**Allowed variation:**
- **Cross-section search** — the shared **search-input molecule** for filtering rows across every section by a shared substring. The primitive does not implement the filter; the consumer pre-filters each section's `rows` and `ungrouped` arrays before passing them to the grouped-list shell.
- **Status / category pill bar** — for filtering rows across sections by a shared categorical dimension, via the shared **one-of-N segmented control** — a pill row — not a dropdown select.

**Allowed shape — no toolbar:** a grouped-list page with no cross-section search and no filters omits `toolbar`.

**Forbidden:**
- Per-section toolbars. Page-level toolbar only.
- Create or write actions in the `toolbar` — they are page `actions`.
- Status filters rendered as dropdown selects (use the segmented control).
- Hand-rolled search inputs — always compose via the shared search-input molecule.

---

## Layer 5 — Content wrapper

**Required:**
- **The grouped-list shell** — the archetype's page shell. It owns the stack of section cards on the canvas, the gap between them, and the page-level empty / loading / error planes, which render inside one card, never bare on the canvas (rendered when `isEmpty` is true and not loading or erroring).
- One section per group, plus an optional trailing section for ungrouped rows. Sections are passed as children of the grouped-list shell.

**Required per section:**
- Each group is **its own card** on the canvas (ADR-0015): the group title is a section heading with a row-count badge, over the group's table. A canvas gap separates the cards, and the toolbar band rides on the first. The heading is bound to its content as one block. The section composes this automatically; consumers pass `title` + rows.
- Inner table — the list-with-detail body (A's table contract), without a page frame of its own.

**Allowed variation:**
- **Section description** — an optional `description` line under the title. Use when the group title benefits from a one-line clarifier.
- **Right-aligned heading treatment** — pass `actions` to put a status badge, a sync chip, or a count-annotated badge in the heading's right slot. It replaces the default row-count badge; one right-aligned treatment per heading. The heading is otherwise closed to `title` / `description` / `actions` — there is no arbitrary-header slot. A fully bespoke heading is a project-owned extension that **wraps** the section primitive (see Migration notes), not a prop on the primitive.

**Forbidden:**
- Hand-rolled section markup. Always go through the grouped-list shell and its section primitive.
- A per-section toggle for the row-count badge. The count is part of the section signature and is derived from the group's own row count.
- Section chrome styled per page.
- Page-level `max-width` on the grouped content region. Full-width.
- Wrapping the grouped-list shell, or a section, in an additional card (nested chrome).

---

## Layer 6 — Table / grid

**Delegated to the inner list-with-detail shell.** Layer 6 of Archetype A applies unchanged within each section: the project's base table primitive, identifier cells rendered in the **brand/primary color with a hover underline**, consumer-provided number and date formatters, shared status-badge variants for categorical status, identifier-cell click for row selection.

**Grouped-list-specific clarification:**
- All sections on a single page **share one column configuration**. Different columns per section is out of scope for K — that's a separate archetype.
- Sortable columns sort **within a section**, not across sections. The consumer pre-sorts each section's rows; sort state is per-section if needed (rare).

---

## Layer 7 — Empty / loading / error states

The grouped-list page has **two empty/loading planes**: page-level (the whole page has nothing to show) and section-level (delegated to A's empty state per section, but in practice unused — see below).

**Page-level — required:**
- **Loading** — handled by the shell's `isLoading` prop, via the shared **state-view primitive** (loading variant) — the single owner of the loading/empty/error visual planes across grouped-list, list-with-detail, and settings-table. Text loader is the default; a **skeleton** (the `skeleton-loader` archetype) may be passed through the loading plane's skeleton override when this page's row shape is known ahead of the fetch. Never a full-page spinner.
- **Empty state** — handled by the shell's `isEmpty`/`emptyMessage` props (state-view, empty variant). Rendered when there are zero sections **and** zero ungrouped rows. Query-dependent copy:
  - Search or filter active: `"No {things} match your search."`
  - No items at all: `"No {things} yet. {CTA hint if applicable}"`
- **Error state** — handled by the shell's `error`/`onRetry` props (state-view, error variant), which owns the canonical load-error visual (**destructive alert**, title, icon, message) with a "Try again" button when `onRetry` is provided. The `isEmpty` condition must be gated with `&& !error`.

**Section-level — discouraged:**
- A section should never be rendered with zero rows. The consumer is expected to drop empty groups before building the `sections` array. If a section does render empty, its inner **list-with-detail shell** will show A's empty state — visually a section with "No items yet" inside — which is correct but wasteful. Pre-filter on the data layer.

**Mutation errors** surface through the app-wide toast. Render-crash errors are caught by the page's render-error boundary (Layer 2).

---

## Layer 8 — Data fetching (contract)

The primitive does not wire data. It expects the consumer to deliver an already-partitioned shape:

```ts
type GroupedListData<Group, Row> = {
  sections: Array<{
    id: string;             // stable section key
    group: Group;           // the taxonomy entity (or just { title: string })
    rows: Row[];
  }>;
  ungrouped?: Row[];        // optional trailing bucket
};
```

**Required props the consumer must provide:**
- `isLoading: boolean` — true while the initial fetch is in flight.
- `error: unknown | null` — any fetch error; `null` when healthy.
- `onRetry?: () => void` — called by the error panel's "Try again" button.
- `isEmpty: boolean` — true when the page has nothing to show (consumer-computed: `sections.length === 0 && (ungrouped?.length ?? 0) === 0`).

**Contract for the consumer's query hook:**
- Partition rows by group **upstream** of the primitive — either on the server (preferred for SSR / Server Component pages) or in a wrapping client component. Do not partition inside the primitive.
- Preserve the taxonomy's display order. The primitive renders sections in the order they are passed; the consumer chooses that order.
- Drop empty groups before building `sections`. The primitive does not filter.
- Apply a freshness window of at least 30 seconds for grouped-list queries (same as A).
- After any mutation affecting a row, re-fetch the page-level query (one fetch hydrates all sections; do not re-fetch per section).

---

## Layer 9 — Type shapes (contract)

**Required:**
- **The section primitive** is generic in `Row`: `Section<Row>`. Multiple sections on a page share the same `Row` type.
- The "group" entity type is the consumer's concern; the primitive only uses a renderable `title` from each section (plus the optional `description` and `actions`).
- Row types should derive from or be generated by the project's authoritative source.
- The grouped shape (`{ sections, ungrouped }`) is built inline in the consumer page component — there is no shared generic helper type for it.

**Forbidden:**
- Hand-written row types that duplicate a machine-generated schema.

---

## Layer 10 — Mutations & invalidation (contract)

**Delegated to the inner list-with-detail shell per section.** A's Layer 10 applies unchanged: `onRowSelect` for primary identifier click, `rowActions` for per-row dropdown actions (rendered via the shared **row-actions overflow menu**), consumer-owned mutations and invalidation.

**Grouped-list-specific:**
- **Row selection is page-level.** One `selectedRowId` for the whole page, passed to the grouped-list shell together with the optional `detail`; row ids are unique across sections. Each section still takes its own `onRowSelect`.
- Mutations may move a row between groups (e.g. recategorising a service). The consumer invalidates the page-level query key on success; the next render places the row in the correct section.
- Cross-section bulk operations (e.g. "Archive selected from any section") are out of scope for v1.0.

---

## Layer 11 — Mobile variant

**Required:**
- No dedicated `/mobile/...` route. The same route serves all viewports.
- Sections stack vertically on all viewports (the only layout — there is no side-by-side variant).
- Each section's inner **list-with-detail shell** inherits A's mobile behaviour: the table scrolls horizontally.

**Allowed variation — page-level detail:**
- The grouped-list shell takes the same detail props as `list-with-detail` — `selectedRowId`, `detail`, `detailTitle`, `detailActions`, `onDetailClose`, `onBeforeDetailClose` — and renders **one** detail overlay for the selected row, whichever section holds it; selecting a row in another section moves it there. It is `list-with-detail`'s overlay surface with the same sizing, header and close guard: full-screen on mobile, a side overlay beside the stack from the small breakpoint up, never an in-flow column (`list-with-detail` Forbidden #10). The shell does not check which rows the sections show: the overlay stays open while `selectedRowId` and `detail` are set, so it survives a refetch or the row moving to another section. To close it when a search or view switch hides the row, the consumer passes `detail` only for a row the page shows.
- Detail stepping across sections is out of scope; a detail that outgrows the overlay goes to its own route, as in A.

**Extension points (not shipped in baseline v1.0 — consumer may add):**
- Sticky section headers on mobile — fixing the current section's `<h2>` to the top of the viewport while the user scrolls.
- Collapsible sections — toggle to hide a group's rows on tap.

---

## Layer 12 — Permissions

Permissions are out of the primitive's scope. The consumer controls who reaches the page.

**Required:**
- **Route-level auth guard** with no role requirement for standard grouped-list pages.
- No feature flags or read-only mode baked into the primitive.
- Row-level action visibility is driven by entity state, not by user role, unless RBAC is explicitly in scope.

**Extension point:**
- Role-based UI gating — add a `permissions?` prop to the consumer's page wrapper, not to the primitive.

---

## Forbidden patterns

1. **Tree / nested groups.** Single level of grouping only. Sub-grouping is a separate archetype.
2. **Per-section toolbars.** Page-level toolbar only.
3. **Different column sets per section.** Heterogeneous columns belong in a separate archetype.
4. **Side-by-side sections on desktop.** Sections stack vertically on every viewport.
5. **Detail panel inside a section.** A section takes no `detail` of its own and never renders a second detail surface. The sanctioned shape is the page-level detail on the grouped-list shell (Layer 11) — one overlay per page — or a dedicated detail route.
6. **Partitioning inside the primitive.** Consumers partition upstream; the primitive only renders.
7. **Re-fetching per section.** One page-level query hydrates every section.
8. **Hand-rolled section markup.** Always compose via the grouped-list shell and its section primitive.
9. **Raw ISO date or number strings in cells.** Delegated to A — always route through consumer-provided formatters.

---

## Migration notes (project-extension contract)

When a target project applies this archetype, it wires the generic primitives to its own data layer and may extend them with project-specific behaviour without constituting drift.

**Allowed project extensions:**
- **Custom section header rendering** — the section primitive carries no arbitrary-header slot (a per-call-site appearance slot is banned by its own lint rule). For a dense header, use the bar's `actions` channel (the right-aligned treatment); for a fully bespoke bar, wrap the section in a project-owned component that renders its own ruled bar over the same content region. The wrapping is consumer-owned, same channel as the collapsible-sections extension below.
- **Collapsible sections** — wrap each section in a project-owned disclosure component. The primitive accepts arbitrary children; collapse is consumer-owned.
- **Cross-section search** — implement the filter in a wrapping client component; pass already-filtered `sections` and `ungrouped` to the grouped-list shell. Wire the search input into the `toolbar` slot.
- **Sticky section headers on mobile** — consumer adds the sticky positioning by wrapping each section in a sticky container.
- **Project-specific empty-state copy** — pass `emptyMessage` to the grouped-list shell.

**What stays in the project (does not propagate to baseline):**
- Domain-specific query hooks (e.g. `useServices()` joined with `useServiceGroups()`).
- Domain-specific row types derived from the project's DB or API schema.
- The grouped-data partition logic (server-side filter loop, ungrouped fallback handling).
- Section ordering policy (alphabetical vs. taxonomy-defined vs. user-pinned).
- Business rules governing which row actions appear for a given entity state.
- Cross-resource invalidation topology.

---

## Work-queue variant

Use the work-queue variant when the rows are documents moving through a workflow (orders, invoices, offers, purchase orders) and the user's question is **what has to happen next**, not "browse by category". The groups are keyed by workflow step (To pay › To pick › To pack › Shipped › Delivered), not by taxonomy. Every layer above applies unless this section overrides it.

**One step model.** The steps are one typed list — key, label, attention tone, and phase (`open` = the work queue, `completed` = the archive) — declared once by the consumer and shared with the transaction-document page: the document's next step is keyed to the same step and reads its tone and default heading from it, so a step never reads differently on the list and on the document.

**Required:**
- **View switch** — exactly three views, **Open · Completed · All**, each showing its row count, in the page's view-switch slot. Open shows the `open`-phase steps; Completed the `completed`-phase steps; All every step.
- **No always-empty status tabs.** The view switch is the only tab row. Steps are groups, never tabs; a tab or chip for a status that cannot hold rows in the current view is forbidden.
- **Groups keyed by step**, in step order, each its own card whose heading carries the step label, the row count in the step's **attention tone**, and **at most one bulk action** acting on the group's rows.
- **Collapsed pipeline line.** When the view has more than one step, one quiet line lists every step in step order with its count; a non-empty step links to its group. An empty step appears **only** in that line, never as an empty section. The consumer passes every step of the view, empty ones included — the primitive collapses them (this replaces Layer 8's "drop empty groups" for this variant).
- **Waiting-age cell** — on Open, how long the row has waited in its step, toned by consumer-declared thresholds (at or past the warning threshold → warning; at or past the danger threshold → danger).
- **Bounded density** — single-line rows of a fixed height: **44px** in Open (the work), **38px** in the archive views (Completed, All). Cells do not wrap.

**Allowed variation:**
- A one-line group description ("Oldest 34 days").
- Different columns per view (Open carries the waiting age; the archive carries the completion date). Within one view, all groups share one column set (Layer 6).

**Forbidden:**
- Per-status tabs or zero-count status chips beside the view switch.
- More than one bulk action per group, or a bulk action in the page toolbar.
- Rendering an empty step as a section.
- Hand-rolled waiting-age tones; the thresholds are the cell's input.

---

## Acceptance gate

> **Axis-C (adoption-quality) checklist** — the canonical list a page adopting this
> archetype is scored against (see [`docs/ADOPTION-QUALITY.md`](../ADOPTION-QUALITY.md)).
> A page that composes this archetype's shell is **conformant** only when every
> REQUIRED box passes; one that fails any REQUIRED box is a 🔴 **wrapper adoption**,
> routed to the teardown ritual ([`DETAIL-PAGE-TEARDOWN-PLAYBOOK.md`](../DETAIL-PAGE-TEARDOWN-PLAYBOOK.md)).
> `adoptionQuality.score = REQUIRED passed ÷ REQUIRED applicable`; `wrapper = true`
> when score < 1.0. **[spine]** = the shared conformance spine **S1–S6** (single inset ·
> shell-not-hand-rolled · canonical states · atoms+tokens · aligned figures · brand
> primary), defined in [`docs/ADOPTION-QUALITY.md`](../ADOPTION-QUALITY.md).

**REQUIRED**

- [ ] **One section per group** (heading + count over the group's table) as
      its own card on the canvas — no hand-rolled section markup.
- [ ] **Page-level toolbar only** (the shell's `toolbar` slot), not per-section
      toolbars. The Add action is the shell's `actions` (Layer 3) regardless of
      whether a toolbar is rendered — never a hand-placed button.
- [ ] **No empty sections rendered** — groups pre-filtered on the data layer.
- [ ] **No detail panel inside a section** — detail is the shell's page-level
      `detail` (one overlay per page) or a route.
- [ ] **Work-queue variant only:** Open · Completed · All view switch with
      counts and no other status tabs; empty steps only in the pipeline line;
      one bulk action per group at most; 44px / 38px single-line rows.
- [ ] **[spine] S1–S6** (inherits A's table contract unchanged).

---

## Version log

- **4.8 (2026-12-24)** — optional page `lead` between the header and the section cards (ADR-0020 §2). Additive.
- **4.7** — Page-level detail: the shell takes `list-with-detail`'s detail props
  and renders one detail overlay for the selected row from whichever section
  holds it. Forbidden #5 narrows to a detail inside a section. Additive.
- **4.6** — Work-queue variant: step-keyed groups with a toned count and one
  bulk action, Open / Completed / All view switch with counts, empty steps
  collapsed into one pipeline line, waiting-age cell with thresholds, 44px /
  38px single-line rows; the step model is shared with transaction-document's
  next-step tone. Additive.
- **4.5** — ADR-0015 section-card stack: each group is its own raised card with
  a canvas gap between; the toolbar band rides on the first card; the page-level
  loading / empty / error planes render inside one card. Visual change only.
- **4.1** — Layer 3: the page header takes the shared back-link props
  (`backHref` / `backLabel`, and `renderBackLink` injecting the router link)
  so a grouped-list page under a parent keeps its back link. Additive; no
  breaking change.
- **4.0** — ADR-0008 page frame: `title` required and rendered once as the page
  title; `kicker` / `headerActions` / the on-surface header removed (Add →
  `actions`); groups are heading-separated sections inside the page's one
  surface, not cards.
