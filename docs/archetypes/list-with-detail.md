---
key: A
slug: list-with-detail
kind: page
version: 4.10
promoted_from: brickshop-manager
promoted_at: 2026-05-22
source_spec_version: 1.9
status: locked
---

# Archetype A — List-with-detail

> **v4.10 (2026-11-30) — column subset keys on the table's width.** The
> `hideBelow` tiers query the table's own container, not the viewport
> (Layer 6): inside the app sidebar the table is far narrower than the window.
> `md` hides below 896px of table, `2xl` below 1152px. No prop change.
>
> **v4.9 (2026-11-26) — `detailActions` is the typed form only.**
> `PageFrame` `actions` is typed-only as of v0.79.0 (the rendered-node form is
> removed), and Layer 11's overlay header takes the same contract: `detailActions`
> takes the typed `{ primary, secondary, menu }` form only (v4.6's rendered-node
> form is retired). Breaking for a consumer that passed rendered nodes as
> `detailActions`: pass `{ primary, secondary, menu }` — the cap and
> destructive-only-in-`⋯` rule already applied to it (v4.6).
>
> **v4.8 (2026-11-22) — close guard.** One optional, default-off seam
> (Layer 11): the consumer may veto the detail overlay leaving its current
> row — dismissal and stepping alike — e.g. to ask before discarding an
> unsaved draft. Absent, every close proceeds as before. Additive; no
> breaking change.
>
> **v4.7 (2026-11-20) — bulk selection, detail stepping, summary band.**
> Three optional, default-off additions (Layers 4, 5, 6, 11): a checkbox
> column whose bulk band replaces the toolbar band while a shown row is
> ticked, with ids a filter hides pruned from the selection; previous/next
> stepping in the detail overlay through the displayed row order; and a
> summary band pinned above the body while the rows scroll. A page that
> passes none of them renders unchanged. Additive; no breaking change.
>
> **v4.6 (2026-11-18) — detail actions follow the header hierarchy.**
> `detailActions` also accepts the page header's typed actions
> (`{ primary, secondary, menu }`): at most one primary and two secondary
> actions inline, the rest behind one `⋯` menu, a destructive action only in
> that menu. From the small breakpoint up that capped row stays on one line
> and widens the overlay (ADR-0010); on the full-screen phone sheet the
> secondaries fold into the `⋯` menu as well whenever that menu renders anyway. Rendered nodes still work
> unchanged and are not capped. Additive; no breaking change.
>
> **v4.5 (2026-11-18) — detail actions wrap beneath the title.** The
> overlay header's title keeps a usable width next to `detailActions`: when
> the actions do not fit beside it they wrap onto a row beneath the title
> instead of squeezing it (three actions beside a patient name hid the name
> entirely). The title still never widens the overlay (ADR-0010 rule 3,
> amended). No prop changes. Additive; no breaking change.
>
> **v4.4 (2026-11-05) — back link to the parent page (Layer 3).** A list page
> can sit under a parent (a workspace's suchprofile list, a Trefferliste):
> the page header now takes the shared back-link props — `backHref` / `backLabel`,
> with `renderBackLink` injecting the router link — so a consumer that was
> rendering `PageFrame` alone for such a page can move onto the shell and keep
> its back link. Same three props, same names as `detail-overview` and
> `form-page`. Additive; no breaking change.
>
> **v4.3 (2026-10-15) — free-text table cells wrap (ADR-0010 amendment).**
> A table cell in the detail that holds free text (a description, a long
> value) is marked as free text and wraps inside a readable band, so a
> line-item table with one description column stays an overlay instead of
> reaching the ceiling. Every unmarked cell still stays on one line. The
> overflow warning on a table now says to mark free-text columns before
> escalating to a route. Additive; no breaking change.

> **v4.2 (2026-10-15) — the detail overlay sizes to its content (ADR-0010).**
> The overlay is no longer one fixed width: from the small breakpoint up it is
> as wide as its content needs, between a floor (28rem, the old width) and a
> ceiling (the viewport minus a gutter that keeps the list's edge visible).
> Prose wraps at the floor; table rows stay on one line, so a wide table widens
> the overlay instead of scrolling sideways. A detail that still overflows at
> the ceiling belongs on its own route (Layer 11, forbidden pattern 11). No
> prop changes: the width is derived from the content, never chosen per page.
> Additive; no breaking change.

> **v4.0 (2026-10-03) — one page frame (ADR-0008).** Breaking. `title` is
> required and renders once, as the page title; `kicker` / `headerActions` and
> the on-surface header are gone (`headerActions` → `actions`). The result
> count is the shell's `count` slot, no longer a caption inside the search box
> (the toolbar's `resultCount` / `resultCountLabel` are removed — format the
> string at the call site). The toolbar's `pageActions` slot is removed — the
> create action is `actions`. The chrome-suppression context and the root
> `ref` are removed. `hideBelowMd` is removed — use `hideBelow: "md"`.
>
> **v3.0 (2026-10-02) — the desktop rail is forbidden.** `detail` no longer
> renders as an in-flow right rail beside the list on desktop; it opens as the
> overlay surface (Sheet) on every width. The rail sat at the top of the list,
> so selecting a row far down a long list rendered its detail off-screen and
> the user had to scroll back up to read it. A selection set from outside
> (`selectedRowId` on mount — a deep link) now opens the overlay too. No prop
> changes; consumers who passed `detail` get the overlay without a code edit,
> but a desktop page that never wired `onDetailClose` must wire it now, or its
> `selectedRowId` stays set after the overlay is dismissed.
> Behavioral breaking change; see Layer 11 and forbidden pattern 10.
>
> **v2.8 (2026-09-30) — row-actions trigger name.** `labels.rowActions`
> overrides the accessible name of each row's `⋯` trigger (all three
> presentations). Additive; no breaking change.
>
> **v2.7 (2026-09-30) — overridable built-in copy.** The new `labels` prop
> overrides every string the shell renders itself — loading, error title,
> retry, empty, filtered-empty, and the detail overlay's close label (Layer 7).
> English defaults stay; a non-English consumer overrides per call site. The
> table's sortable header becomes a real button inside the `aria-sort` cell, so
> sorting is keyboard-operable. Additive; no breaking change.
>
> **v2.6 — second responsive tier.** The change the contract first labelled
> "v2.2" below (the `hideBelow` tiers); the contract's own numbering ran behind
> the manifest from v2.1 on, and the entries below keep their original labels.
>
> **v2.5 (2026-09-27) — house look, no API change.** The shell's surface tokens
> and spacing rhythm follow the donor's layered roles. Nothing for a consumer
> to change; it needs no Layer edit.
>
> **v2.4 — mistra promotion.** The change the contract first labelled "v2.1"
> below (`footer`, `emptyStateAction`, role-keyed `hideBelowMd`, derived
> row-action `label`/`disabled`).
>
> **v2.3 — internal only.** Shared column descriptor and identifier-cell recipe
> extracted (shared with settings-table); no prop or behavior change, so it
> needs no Layer edit.
>
> **v2.2 (2026-09-28) — second responsive tier.** `hideBelow` generalizes
> `hideBelowMd` to two tiers, keyed by column role (Layer 6). Record provenance
> takes `2xl` so the identifier doesn't wrap on a 1440px desktop; other context
> keeps `md`. `hideBelowMd` stays as the alias for `md`. Additive; no breaking
> change.
>
> **v2.1 (2026-09-24) — promoted from mistra's fork.** New keyed column rule:
> `hideBelowMd` (the narrow-viewport column subset) is keyed to the column's
> role — see Layer 6. Two composition slots join the shell: `footer` (a band
> below the body, e.g. "Load more") and `emptyStateAction` (the empty-state
> CTA) — they compose content, never the shell's look. Row-actions entries may
> derive `label` / `disabled` from the row. Additive; no breaking change.
>
> **v2.0 (2026-08-18) — the shell API closes (archetype-convergence Phase 1).**
> The per-call-site appearance props are deleted or keyed; the shell's chrome is
> no longer a per-page choice. The `detailPresentation` prop
> (`"rail" | "drawer"`) is deleted — on desktop `detail` renders as the
> right rail beside the list, and the mobile overlay (Sheet) is always on
> (a responsive-structure decision, not a page choice); the discretionary
> "slide-in on every width" mode had no data-derived key. The `unstyled`
> prop is deleted — the shell's own card chrome is suppressed by the
> *composing* archetype when it owns the surrounding surface (grouped-list's
> section card), not by a per-page flag. The `className` escape hatch is
> deleted (it reconstitutes any look and is invisible to the lint). The
> per-shell `headerFill` override described here is gone — `headerFill` is a
> closed project context set once at the top-level app shell; the detail
> surface's header bar reads that context with no per-shell override.
> Kept and now keyed: the `presentation` axis
> (`"table" | "card-grid" | "action-row"`) is the archetype's variant axis,
> keyed to the row's data shape (a decision table — see Layer 6); the
> `align` axis on each column (`"left" | "right" | "center"`) is keyed to
> the column's value kind (see Layer 6).
> `detailTitle` / `detailActions` / `onDetailClose` are data, not appearance
> (since v4.6 `detailActions` also takes the typed primary/secondary/menu form).
> Deliberate breaking change; see Layer 6 (presentation + align
> decision tables) and Layer 8 (flush-surface composition).

## Purpose

A **list-with-detail** page shows a table of domain entities (items, users, orders, posts, records…) with row-level actions and — where a dedicated detail view exists — navigation to that view on click. Use this archetype whenever a page's primary job is to expose a filterable, searchable collection of rows that a user browses and acts upon individually. It is the most common page shape in a business application; any screen that is "a table with a toolbar" belongs here.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/list-with-detail`; the prop surface is the API and the sandbox demo (`src/examples/list-with-detail-demo.tsx`) is the gallery reference.

---

**Body shape: one frame.** The page body is one frame, not a stack of section cards (ADR-0015): a full-bleed, table-first page whose body is one bounded table.

## Layer 1 — Route config

**Required:**
- Path: single-segment route (e.g. `/items`, `/users`, `/posts`). No nesting except dedicated detail sub-routes (e.g. `/items/:id`).
- Wrap in the project's route-level auth guard. No role-requirement unless RBAC is explicitly in scope for this page.
- Code-split the page behind the framework's lazy-load boundary (lazy import + a suspense fallback that renders nothing).

**Forbidden:**
- Static (non-lazy) imports of list-with-detail pages (causes bundle-size regression; defeats code-splitting).

---

## Layer 2 — Page shell

**Required:**
- The page renders inside the project's **top-level app shell** — the outer layout frame that mounts the global providers (tooltip, sidebar, toast surfaces), the nav/sidebar, and the main content region. Those providers are always in the tree by the time a list-with-detail page renders; the page does not re-mount them.
- **No page inset** — the app shell's main region supplies the inset (re-insetting here double-insets).
- A **render-error boundary** wrapping page content at the page-component level.

**Allowed variation:**
- A page-level state-provider is optional. Introduce one only when the page's filter or selection state is consumed by more than one child component tree; do not add one for single-tree state.

**Forbidden:**
- Missing render-error boundary.

---

## Layer 3 — Page header

**Required:**
- **`title`** — the page title, passed once to the shell. Embed any ID/number figure in the title using the **canonical identifier style** at the call site.

**Allowed variation:**
- **`subtitle`** / **`badges`** — compact metadata and read-only status next to the title.
- **`actions`** — verbs on the whole page: the one primary creation action (e.g. "New show"), plus at most two secondary ones (Import, Export).
- **Back link (optional): back to the parent page** — only when the list route sits under a parent. `backHref` / `backLabel`, with `renderBackLink` injecting the router link. Never a bespoke leading control beside the title.

**Forbidden:**
- A hand-rolled page title or header — always the shell's props.

---

## Layer 4 — Toolbar and count

**Required:**
- **Search input** — in the `toolbar` slot on every page, via the shared **search-input molecule**; never hand-rolled. Placeholder text describes what is searched (e.g. "Search by name or ID…").
- **Result count** — the `count` slot, format `{n} results`, `n` being the filtered row count. The consumer formats the string (plural forms, locale).

**Allowed variation:**
- **Status filter** — optional. Default to the shared **one-of-N segmented control** (a pill row). A **dropdown select is permitted** when *either* of these holds, because a pill row stops being the better control:
  - the status enum exposes **more than 3 selectable values** — beyond three mutually-exclusive chips the pill row crowds the toolbar and scans worse than a labelled dropdown; or
  - the toolbar already carries **2 or more other filter dimensions** (owner, category, source, step…) — a lone pill row beside several selects fragments the control band, so a select keeps the row visually coherent.

  When neither holds — a small status enum that is the toolbar's primary filter axis — use the segmented control. Rationale: the pill row's advantage is legibility for a *small, primary* set of states; a large enum or a multi-dimension toolbar inverts that, and both cases were proven by real consumers (rule-of-2).
- **Quick-filter chips** — a richer compound-filter pattern (e.g. "Needs attention", "Unassigned", "Overdue") is allowed when a page has compound filter dimensions that exceed a single status axis. Each chip may display a count badge.
- **Refresh button** — a page `actions` icon button, when the page has long-running async work that warrants manual refresh.
- **Bulk band** — with bulk selection on (Layer 6), while at least one shown row is ticked the **bulk band replaces the toolbar band**: the selected count ("{n} selected"), the page's bulk write actions, and a clear-selection action. Clearing the selection brings the toolbar band back. Bulk write actions live only in this band, never in the toolbar or the page `actions`.

**Forbidden:**
- Status filters rendered as dropdown selects *when the segmented control applies* — i.e. a small status enum (≤3 values) that is the toolbar's primary filter axis. (A select is allowed for a large enum or a multi-dimension toolbar — see Allowed variation above.)
- Hand-rolled search inputs — always compose via the shared search-input molecule (which owns the left-aligned icon).
- Create, import, export or other write actions in the `toolbar` — they are page `actions`.

---

## Layer 5 — Content wrapper

**Required:**
- The **list-with-detail shell** — the single primitive that owns this archetype's page frame. The shell provides:
  - The page's one surface, with the toolbar band above the body
  - A body with horizontal scroll on overflow
  - Loading, empty, and error slots (the shared state-view)
  - Row-level hover highlight

**Allowed variation:**
- **Footer band** — the `footer` slot, for list-level controls that follow the rows — canonically a "Load more" row for paged lists. It varies content only.
- **Summary band** — the `summary` slot, for a figure over the listed rows (the sum the rows add up to). It sits above the body and stays pinned below the app header while the rows scroll the page, on every width; it does not scroll sideways with a wide table. It varies content only; absent, there is no band.

**Forbidden:**
- Hand-rolled card wrappers. One shell, one style.
- Page-level `max-width` on the list table. Full-width. List tables scale to available width so the column set adapts to the user's viewport; capping width at a fixed breakpoint loses horizontal space the table could use.

---

## Layer 6 — Table / grid

**Required:**
- The project's **base table primitive**.
- **Number formatting** — monetary values routed through a consumer-provided formatter (e.g. `formatCurrency(value)`). No raw currency symbols or `.toFixed(2)` in table cells.
- **Date formatting** — every date cell renders through a consumer-provided formatter (e.g. `formatDate(value)` or `formatDateTime(value)` when the time component is meaningful). No raw ISO strings in the UI. The primitive does not format; the consumer passes a formatter or pre-formatted string.
- **Identifier columns** (record #, internal ID, reference code, etc.) — in the **canonical identifier style** — the house sans for numeric codes and human-readable names alike (ADR-0009); there is no monospace variant.
- **Primary identifier cell** is clickable, in the **canonical identifier style** rendered in the **brand/primary color with a hover underline** so it reads as interactive before hover. If a dedicated detail route exists, clicking navigates to it; if no detail route exists, clicking opens an edit modal or the detail overlay.

**Allowed variation:**
- **Presentation variant** — `presentation="table | card-grid | action-row"`. Same `rows`/`columns`/row-interaction; only the rendering differs. This is the archetype's variant axis (see `docs/CHOOSING-A-SURFACE.md`): a card grid is **not** drift from "the table archetype" — it's a conformant variant. **Choose by the row's data shape** (count of non-identifier data columns the row exposes in `columns` / `rows`):

  | Row data shape | Presentation |
  |---|---|
  | **4+ data columns** | **`presentation="table"`** — the sortable data table; sortable headers are table-only. |
  | **2–3 data columns** | **`presentation="card-grid"`** — rows as cards (identifier as title, other columns as label/value pairs) in a responsive grid; for browse-y, summary-led, image-led lists. |
  | **1 data column** | **`presentation="action-row"`** — full-width stacked rows (identifier + the one field + chevron); the mobile / pick-an-item shape. |

  Rule of thumb: one identifier plus at most three data fields reads better as a card than a table; just one identifier plus a summary line is a stacked action row; four or more data fields is dense enough for the sortable table. Two engineers holding the same `columns` config derive the same presentation. **`detail-target`** (route vs dialog vs none) is a consumer choice expressed via `onRowSelect` (navigate, open a dialog, or omit), not a separate prop.
- **Bulk selection** — optional, `presentation="table"` only. A leading checkbox column (a select-all in the header, one per row, each named after the row's identifier); the ticked ids are consumer-owned. Only shown rows are ever selected or acted on: when a filter or search hides a ticked row, its id is pruned from the consumer's selection (not while the list is loading or erroring). The bulk band (Layer 4) carries the actions.
- **Multi-line cells** — a primary line plus a muted extra-small supporting line is allowed when information density genuinely helps (e.g. an ID row that also shows a short reference). Use sparingly.
- **Sortable headers** — optional. Sort is a consumer-owned feature. To opt in, declare `sortable?: boolean` and an optional `sortFn` per column in the `columns` config. The primitive renders a sort affordance (arrow icon + click handler) in the header cell when `sortable: true`. Sort state — which column and direction — is owned by the consumer via `sortBy?: string`, `sortDirection?: "asc" | "desc"`, and `onSortChange?: (sortBy: string, sortDirection: "asc" | "desc") => void`. The primitive does NOT sort the `rows` array; the consumer pre-sorts before passing.
- **Column alignment** — `align="left | right | center"` on a column. **Choose by the column's value kind** (what `columns[i].cell` renders):

  | Column value kind | Alignment |
  |---|---|
  | **Numerical / monetary / date / count figure** | **`align="right"`** (tabular figures align on units; right-aligns in the table; label/value pairs right-align in the card grid by default). |
  | **Status / category / toggle / identifier / categorical badge** (short token) | **`align="center"`**. |
  | **Everything else** (names, descriptions, free text) | **`align="left"`** (default). |

  Two engineers holding the same `columns` config derive the same alignment. It is a per-column *data* prop (it describes the value the column holds), not a choice of the shell's own appearance, and it does not change the shell's surface.
- **Responsive column subset** — `hideBelow` on a column hides it while the table's own container (never the viewport) is narrower than a tier, `md` (896px) or `2xl` (1152px) (table presentation only). **Choose by the column's role** (what the row's reader needs to pick a row at that width):

  | Column role | `hideBelow` |
  |---|---|
  | **Identifier** | never — the shell ignores the tier on the identifier column; it carries the click contract. |
  | **Row-state token** (status / priority / stage — what the reader triages by) | never. |
  | **The one figure the list is ranked or scanned by** (due date, amount, score — at most one per table) | never. |
  | **Record provenance** — when and how the record came to be (created / updated / recorded timestamps, the pipeline or model that produced it) | **`2xl`**: it drops out of a table narrower than 1152px so the identifier keeps its width beside the app sidebar. |
  | **Other context** — relational (company, project, owner), descriptive (comment, topics, email), or measures (size, duration) | **`md`**. |

  Two engineers holding the same `columns` config derive the same subset. Like `align`, it is a per-column *data* prop (it describes the column's role), not a choice of the shell's own appearance.
- **Status indicators:**
  - **Categorical status** (draft / active / archived / paid / …) — use a shared **status-badge** variant. Color map lives in a shared file, not duplicated per page.
  - **Binary toggle** (enabled/disabled, monitored/paused, …) — a **brand-primary dot** (on) / **muted dot** (off) plus label text. Token-pure — never a literal palette color at the call site; semantic raw-color mappings live only inside the owning primitives (status-badge, calendar tones).

**Forbidden:**
- Inline status color maps duplicated per page. Categorical statuses go through a shared variant component.
- Raw number formatting (`$${v}`, `v.toFixed(2)`).
- Raw ISO date strings in table cells. Always route through a formatter.
- Clickable identifier cells not rendered in the brand/primary color (dark-at-rest identifiers fail the "looks interactive" test).
- Omitting the brand/primary color + hover underline from any identifier cell, including human-readable name identifiers.

---

## Layer 7 — Empty / loading / error states

**Required:**
- **Loading** — handled by the shell's loading slot, a thin adapter over the shared **state-view primitive** (loading variant) — the single owner of the loading/empty/error visual planes across list-with-detail, settings-table, and grouped-list. Text loader is the default; a **skeleton** (the `skeleton-loader` archetype) may be passed through the loading slot's skeleton override when this page's row shape is known ahead of the fetch. Never a full-page spinner.
- **Empty state** — handled by the shell's empty slot (state-view, empty variant). Text is query-dependent:
  - Search or filter active: `"No {things} match your search."`
  - No items at all: `"No {things} yet. {CTA hint if applicable}"`
- **Error state (required)** — handled by the shell's error slot (state-view, error variant). When the list query fails, pass `error` to the empty-state slot; the state-view owns the canonical load-error visual (a **destructive alert** with title, icon, message). When `onRetry` is also provided, the state-view renders a "Try again" button; when omitted, it renders without the button (error message only). The `isEmpty` condition **must** be gated with `&& !isError` so a failed query never renders as "empty".
- **Mutation errors** — surface through the app-wide toast. Render-crash errors are caught by the page's render-error boundary (Layer 2).

**Allowed variation:**
- **Empty-state icon** — optional decoration (e.g. a domain-relevant icon, centered above the empty text).
- **`labels`** — overrides for the shell's own copy: `loading`, `errorTitle`, `retry`, `empty`, `filteredEmpty`, `close` (the detail overlay's close button), `rowActions` (each row's `⋯` trigger name). English defaults; a non-English consumer overrides per call site. `emptyStateMessage` overrides the empty text for one page.
- **Empty-state CTA** — `emptyStateAction` renders a primary action inside the empty panel (e.g. "Add {entity}"), the same shape as settings-table's empty-state CTA.
- **`filtered-empty` mode** — an optional fourth mode for the empty slot when a consumer wants distinct copy for "search produced no results" vs "table is genuinely empty". Identical visual treatment; only the message differs.

---

## Layer 8 — Data fetching (contract)

The primitive does not wire data. It expects consumer-provided props. No assumptions about fetch library, server protocol, or backend.

**Required props the consumer must provide:**
- `rows: Row[]` — the current page's or filtered view's rows.
- `columns` — the column descriptors (Layer 6).
- `getRowId: (row: Row) => string` — the stable identity of a row; keys rendering and selection.
- `isLoading: boolean` — true while the initial fetch is in flight.
- `error: unknown | null` — any fetch error; `null` when healthy.
- `onRetry?: () => void` — called by the error panel's "Try again" button.

**Composition.** The shell is a page. An archetype that renders lists inside its own page (grouped-list's sections) composes the list body, never the page shell; a list on a sub-route under a page that owns the frame joins that frame as a nested page (ADR-0008 §1).

**Contract for the consumer's query hook:**
- Use a dedicated query hook; avoid manual `useState` + `useEffect` + imperative refetch combinations.
- Apply a freshness window of at least 30 seconds for list queries (React Query: `staleTime`; SWR: `dedupingInterval`; RTK Query: `keepUnusedDataFor`). Override only when the page has real-time requirements, and document why.
- When server-side filtering is used, include the active filter state in the consumer's chosen cache key so different filter combos do not share a cache entry. Example key shape: `[resource, 'list', filters?]`.
- After any mutation affecting the collection, signal the data layer to re-fetch the list (React Query: `invalidateQueries`; SWR: `mutate(key)`; RTK Query: tag invalidation).

---

## Layer 9 — Type shapes (contract)

**Required:**
- The list-with-detail shell is generic in its row type: `Shell<Row extends object>`.
- Consumers pass a discriminated row type. The primitive does not assume any domain fields beyond what the column configuration references.
- Row types should derive from or be generated by the project's authoritative source (e.g. auto-generated database types, OpenAPI response types). Hand-written row types that duplicate a schema drift.
- Joined or aggregate types (e.g. a row that joins a parent entity for display) are built by extending the base row type: `type ItemWithCategory = Item & { category: Category }`.
- Aggregate or grouped types specific to one page live next to that page or component, not in the project's shared types directory.

**Forbidden:**
- Hand-written row types that duplicate a machine-generated schema (they drift silently).

---

## Layer 10 — Mutations & invalidation (contract)

Mutations are out of the primitive's scope. The consumer's row-click handler or row-action menu owns all write operations.

**Required primitive surface:**
- `selectedRowId?: string | null` — the id (from `getRowId`) of the row whose detail is open; marks that row selected.
- `onRowSelect(row: Row): void` — called when a row's primary identifier cell is clicked. Consumer decides whether to navigate, open the detail overlay (by passing `detail`), or open a modal.
- `rowActions?: RowAction<Row>[]` — optional array of per-row action descriptors, rendered via the shared **row-actions overflow menu** — the single owner of the row-level `⋯` overflow trigger, shared byte-for-byte with settings-table. Each `RowAction` carries a `label`, optional `icon`, an `onSelect(row: Row): void` callback, and an optional `destructive?: boolean` flag.

**Consumer contracts:**
- All mutations use the project's async state library (React Query, SWR, RTK Query, or equivalent). No manual imperative refetch via refs on the list component.
- On success, invalidate the list cache key for the affected resource. If a detail view is open, also invalidate the detail key.
- Cross-resource invalidation — when a mutation's effect spans multiple resources, invalidate every affected resource's list key. Document the cross-resource dependency in a comment adjacent to the mutation hook.

**Allowed variation:**
- Optimistic updates — defer unless a specific UX warrants them and the consumer documents why.

**Forbidden:**
- Imperative refetch from a parent component via ref.

---

## Layer 11 — Mobile variant

**Required:**
- No dedicated `/mobile/...` route for list-with-detail pages. The same route serves all viewports.
- **Table body** — stays the base table primitive on all viewport widths. The primitive's content wrapper provides horizontal scroll so the table scrolls on narrow viewports rather than overflowing. Consumers do not add their own scroll wrapper. Context columns drop out of a narrow table per the Layer 6 narrow-viewport column subset rule.
- **Detail panel slot** — whatever element the consumer passes as the `detail` prop renders inside an **overlay surface** (sheet) anchored to the viewport's trailing edge, on every width — full-screen on mobile, a side sheet on desktop. Selecting a row opens it; a `selectedRowId` set from outside (a deep link) opens it on mount. There is no in-flow presentation: the detail never renders inside the list's own column (see forbidden pattern 10), and there is no prop to choose one.
- **Overlay dismissal** — dismissing the overlay (Esc, backdrop click, close button) is reported back to the consumer via a dismissal callback. Required whenever a consumer relies on the overlay to reflect a cleared selection — otherwise the consumer's own selection state can go stale after the surface closes.
- **Overlay header** — the overlay is not a page: `detailTitle` titles it and `detailActions` sit beside the title, in the overlay's own header bar. When the actions do not fit beside a readable title they wrap onto a row beneath it; they never squeeze the title.
- **Close guard** — optional. Before the overlay leaves its current row — every dismissal (Esc, backdrop click, close button) and every previous / next step — the shell asks the consumer's guard. A yes (immediate or eventual) lets it proceed, and the dismissal callback fires after the close; a no, or a failed answer, keeps the overlay open on the same row with its content intact and fires nothing. While an eventual answer is pending, further close or step attempts are ignored, so the consumer's confirm prompt never stacks. No trigger in the shell closes the overlay or changes its row without asking. A selection the consumer clears itself is not a shell trigger and is not guarded. Without a guard every close proceeds. Mirrors `crud-dialog`'s dirty-close check; here the shell owns the open state, so the seam lives on the shell.
- **Detail stepping** — optional. Previous / next controls in the overlay header step the detail to the adjacent row in the **displayed order** (the consumer's sorted, filtered rows), disabled at the first and last row and when the selected row is not shown. They sit after the header actions, beside the close control; the header bar renders for them even without a title.
- **Overlay header actions follow the page-header hierarchy** — passed as typed actions (primary, secondary, menu), the overlay header shows at most one primary and two secondary actions inline and puts the rest behind one overflow (`⋯`) menu, the last element of the actions row; a destructive action renders only inside that menu. From the small breakpoint up this capped row stays on one line and widens the overlay; on mobile, where the overlay is full-screen and cannot widen, the secondary actions move into the overflow menu too whenever that menu is shown anyway, leaving the primary and the menu; when no menu is needed (a primary with up to two secondary actions, none destructive) they stay inline. `detailActions` is typed-only (v4.9; v4.6's rendered-node form is retired with the `PageFrame` `actions` narrowing in v0.79.0).
- **Overlay width is the content's** (ADR-0010) — on mobile the overlay is full-screen. From the small breakpoint up it is exactly as wide as its content needs, clamped between a **floor** (28rem) and a **ceiling** (the viewport minus a 4rem gutter, so the list's edge stays visible behind it). Content that can wrap (prose, label/value pairs laid out outside a table) wraps at the floor, so a summary detail opens at the floor width. Table rows inside the detail do not wrap from the small breakpoint up, so a table's columns set the width — except cells marked as **free text** (a description, a long key/value value): those wrap inside a readable band (about 24ch to 48ch), so the overlay grows only by the single-line columns plus one readable text column. Codes, numbers, dates and status badges are never marked and never wrap. The marker names the kind of content, not a width. On mobile, cells wrap as before. A long title truncates; it never widens the overlay. There is no width prop: two consumers passing the same detail get the same width.
- **No sideways scroll inside the overlay** — neither the overlay body nor a nested table scrolls horizontally from the small breakpoint up. A detail whose content outgrows the ceiling escalates to its own `detail-overview` route (see `CHOOSING-A-SURFACE.md`, the read/detail spectrum). For free text the rule is met by wrapping (mark the column), not by width. The shell warns in development builds when an open detail scrolls sideways at the ceiling, naming the detail; when the detail holds a table, the warning first says to mark free-text columns. On mobile a wide table scrolls inside its own container, and that is accepted.

**Extension points (not shipped in baseline; consumer may add):**
- **Card-collapse for the table body** — replacing the table with a stacked card layout on narrow viewports. Would be consumer-owned; the primitive does not provide this.
- **Swipe-to-action gestures** — swipe-to-reveal row actions on touch devices.
- **Bottom-nav layout** — a dedicated mobile-first navigation shell for apps where bottom tabs are the primary nav pattern.

---

## Layer 12 — Permissions

Permissions are out of the primitive's scope. The consumer controls who can reach the page.

**Required:**
- Route-level auth guard with no role requirement for standard list pages. If a page is role-gated, apply the role requirement at the route, not inside the page component.
- No feature flags or read-only mode baked into the primitive.
- Row-level action visibility is driven by entity state (e.g. "Mark as complete" hidden when already complete), not by user role, unless RBAC is explicitly in scope for this page.

**Extension point:**
- Role-based UI gating — when a project needs it, add a `permissions?: PagePermissions` prop to the consumer's page wrapper. Do not add it to the primitive.

---

## Forbidden patterns

The following patterns are never permitted in a list-with-detail page, regardless of the domain:

1. **Inline edit.** Editing a row's fields in-place within the table cell. Use the detail panel, a modal, or a dedicated edit route instead.
2. **Row drag-reorder.** Drag-to-reorder is not part of this archetype's contract. If a consumer genuinely needs ordering, opt in via an explicit `allowRowReorder` prop and a documented extension — it does not ship by default.
3. **Embedded settings tables.** A settings-table (archetype D2) inside a list-with-detail conflicts with the list semantics. Use a separate page or a modal.
4. **Hand-rolled card wrappers.** Always use the list-with-detail shell; nothing inside it is a card of its own.
5. **Write actions in the toolbar.** Create / import / export are page `actions`; the toolbar only scopes.
6. **Status dropdowns as the default.** Prefer the segmented control (pill row) for a small status enum (≤3 values) that is the page's primary filter axis. A dropdown select is permitted only for a large status enum (>3 values) or a toolbar with 2+ other filter dimensions (see Layer 4, Allowed variation).
7. **Raw ISO date or number strings in cells.** Always route through consumer-provided formatters.
8. **Static (non-lazy) page imports.** Always lazy-import list-with-detail pages.
9. **Missing render-error boundary.** Every list-with-detail page must have one at the page-component level.
10. **In-flow detail rail.** A detail panel rendered beside the list inside the page flow (a right column next to the table). It sits at the top of the list, so a row selected far down a long list shows its detail off-screen and the user scrolls back up to read it. Detail opens in the overlay (the `detail` slot) or on its own route — never in-flow, and never as a hand-built side column next to the shell.
11. **Sideways-scrolling detail.** Content in the detail overlay that scrolls horizontally, or nested tables the user must scroll to read, from the small breakpoint up. The overlay already widens to its content up to the ceiling, and free-text table cells marked as such wrap; content still wider than that is a workspace, not a summary, and opens on its own route. Squeezing cell padding, or forcing a width, to cram it into the overlay is the same defect.

---

## Migration notes (project-extension contract)

When a target project applies this archetype, it wires the generic primitives to its own data layer and may extend them with project-specific behavior as described below. Extensions that do not alter the layer rules do not constitute drift.

**Allowed project extensions:**
- **Project-specific cell renderers.** A consumer may provide custom column render functions (e.g. an image thumbnail cell, a compound status badge) without modifying the primitive. Pass them as part of the column configuration prop.
- **Project-specific row-action types.** Extend `RowAction` with additional `variant` values or payload fields that make sense for the domain (e.g. a "Run now" action that carries an async handler). The primitive's `rowActions` surface accepts any `RowAction<Row>[]`.
- **Server-side pagination.** The primitive accepts an optional `pagination` prop (`{ page, pageSize, totalCount, onPageChange }`). Consumers wire it to their paginated query hook.
- **Column sorting.** Declare `sortable: true` on the relevant columns in the column config. Pass `sortBy`, `sortDirection`, and `onSortChange` props; pre-sort the `rows` array before passing. The primitive renders the sort affordance in the header cell.
- **Project-specific empty-state copy.** Pass `emptyMessage` and `filteredEmptyMessage` props to the empty slot to override the default generic text.

**What stays in the project (does not propagate to baseline):**
- Domain-specific query hooks (e.g. `useItems()`, `usePosts()`).
- Domain-specific row types derived from the project's DB or API schema.
- Project-local status color maps and badge variants.
- Business rules governing which row actions appear for a given entity state.
- Cross-resource invalidation topology (which keys to invalidate on which mutations).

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

- [ ] **Create + write actions are page `actions`**; search and filters are the
      `toolbar`; the result count is `count`. No second home for any of them.
      *Wrapper tell:* a create button in the toolbar, or a hand-placed button row.
- [ ] **One shell owns the page frame.** The table/card-grid/action-row renders
      via the list-with-detail shell (`presentation=…`) — a card grid is a conformant
      variant, **not** an excuse for a hand-rolled grid of cards.
- [ ] **Identifier cell is the click target** (brand/primary color + hover underline),
      driving `onRowSelect`; row interaction isn't a stray per-row button column.
- [ ] **Detail surface uses the `detail` slot** (the overlay, on every width) or a
      route — not a parallel hand-built right panel beside the list.
      *Wrapper tell:* a side column next to the table that scrolls with the page.
- [ ] **The detail overlay never scrolls sideways** on desktop (forbidden pattern 11):
      the open detail raises no overflow warning in a development build. A detail
      too wide for the ceiling is on its own route.
      *Wrapper tell:* a table in the overlay with squeezed cell padding, or a
      horizontal scrollbar inside the overlay.
- [ ] **[spine] S1–S6.**

**SHOULD** (yellow, not red)

- [ ] Toolbar search is the shared search-input molecule, not a raw input.
- [ ] Sort lives on table headers (table variant) or the toolbar (other variants).

---
