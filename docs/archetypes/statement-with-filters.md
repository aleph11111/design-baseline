---
key: F
slug: statement-with-filters
kind: page
version: 2.11
promoted_from: controlling-app
promoted_at: 2026-08-19
source_spec_version: 1.0
status: locked
---

# Archetype F — statement-with-filters

> **v2.11 (2026-12-11) — trailing markers on totals (Layer 6).** Total and
> grand-total rows carry trailing markers like any other row (e.g. a dot
> flagging a total that includes adjusted figures), legible on the dark
> grand-total fill. Additive.
>
> **v2.10 (2026-12-11) — up to fourteen figure columns (Layer 6).** A
> statement carries one to fourteen figure columns — a rolling thirteen months
> plus a total is the widest — with the same layout rules: figures never
> overflow their column, the label yields first, then the table scrolls.
>
> **v2.9 (2026-12-11) — figures never overflow their column (Layer 6).** A
> figure column is never narrower than its widest figure; when the figures
> need the room the label column yields first, down to its floor, and only
> then does the table scroll sideways. Layout is unchanged wherever the
> figures already fit.
>
> **v2.8 (2026-12-11) — highlighted period columns (Layer 6).** A period
> column whose figures come from a different source than the report's base
> period is highlighted — a tinted header cell with a dot marker and a tinted
> cell in every row — by the highlighted-column rule. Additive.
>
> **v2.7 (2026-12-11) — disclosure, trailing markers, row kinds (Layer 6).**
> A row with children can carry a disclosure control that collapses its
> subtree; a row can carry trailing markers (a badge, a dot, a link, an icon)
> that stay visible while the label truncates; and a row's **kind** —
> adjustment or KPI — is derived from its data role (the row kind rule).
> Additive; rows stay one line at the one fixed height.
>
> **v2.6 (2026-12-11) — one-line rows, hierarchy by tier (Layer 6).** Every
> statement row is exactly one line at one fixed row height; the label
> truncates, and its full text plus the position's internal code show only in
> a hover / focus tooltip. Hierarchy is no longer indentation: each row takes a
> **tier** (group, subgroup, leaf, total, grand total) from the tier keying
> rule, rendered as label weight plus a whole-row background. The label column
> is about a quarter of the table and stays pinned while the figure columns
> scroll, so a twelve-month statement fits a laptop-width table. The indent
> keying rule is retired; a row's indent step is accepted but ignored.
>
> **v2.5 (2026-11-05) — back link to the parent page (Layer 3).** A
> statement page can sit under a parent route: the shell now takes the
> shared back-link props — `backHref` / `backLabel`, with `renderBackLink`
> injecting the router link — so a consumer that was rendering `PageFrame`
> alone for such a page can move onto the shell and keep its back link.
> Same three props, same names as `list-with-detail`, `detail-overview`
> and `form-page`. Additive; no breaking change.
>

A **statement-with-filters** page presents one **read-only financial statement
or comparison table** under a **heavy filter/selector toolbar** that re-scopes
the whole statement. The toolbar is the page's primary interaction — a set of
scoping selectors (scenario / period / view-or-structure / unit) that together
decide which computed statement the table shows. The governed table is a
**read-only document of figures** (a statement, a comparison, a variance): the
page's job is to *present* a computed statement, not to browse individual
rows, edit cells, or navigate to a detail view.

Promoted from controlling-app, where this shape recurs across five independent
`workspace/*` pages (overview, reconciliation, variance, cashflow-builder,
liquidity) — well past the rule-of-2 bar the `import-wizard` (`W`) promotion
cleared from the same repo. It fills the "financial-statement-with-filters /
read-only ledger report" donor gap recorded in that fleet's archetype page-map
("Donor-gap-to-promote-upstream" item 1).

**What makes it distinct** (why the four closest contracts all reject it):

- Not **R (report)** — R is a single *bounded* document with **no toolbar**;
  this shape's whole point is the toolbar re-scoping a wide statement.
- Not **M (matrix-grid)** — M requires a genuine two-domain-entity axis (rows
  *and* columns are entities); here the columns are fixed statement figures and
  the "second axis" is a set of filter selectors, not a second entity.
- Not **A (list-with-detail)** — A is a row-collection browser with per-row
  navigation/inline-edit; the clean members of this shape have neither.
- Not **G (analytics-dashboard)** — G requires a stat-tile row + a widget grid;
  this shape is one governed statement.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/statement-with-filters`; the prop surface is the API and the sandbox demo (`src/examples/statement-with-filters-demo.tsx`) is the gallery reference.

**Body shape: one frame.** The page body is one frame, not a stack of section cards (ADR-0015): a full-bleed, table-first page whose body is one bounded statement table.

## Structure

One page, built through the one page frame (ADR-0008); the page supplies
content into named slots and the shell decides where each renders:

- **`title`** — the statement's name, passed once (the page's only title).
- **`toolbar`** — the statement's scoping selectors (scenario / period /
  view-or-structure / unit). Each re-scopes the **whole** statement (the
  fetch depends on the full selector tuple), not a subset of its sections.
- **`viewOptions`** — display-only toggles that change *how* the statement
  shows without re-scoping it (decimals, KPI rows, show-zero rows).
- **`actions`** — verbs on the whole document: export, print/PDF, and where
  the statement has one, a page-level action such as a freeze.
- **body** — the governed statement: a **read-only** table of computed
  figures with fixed column headers, row grouping by tier where useful,
  optional totals rows. The statement component owns its columns and cell
  rendering; the page owns the selectors + the fetch. There is no rail, no
  row-action menu, no inline cell editing.

There is no search input (the selectors are *view-scoping*, not row-filtering —
that is A's contract), no per-row navigation, and no inline editing (the
read-only rule is the archetype's defining boundary).

---

## Layer 1 — Route config

**Required:**
- Single-segment resource route (e.g. `/workspace/variance`), asset-scoped,
  wrapped in the project's asset/workspace guard.
- The page module may be a client component (the donor ships no
  server-fetching convention); loading lives in the page, not a route-level
  `loading.tsx`.

**Forbidden:**
- A route param selecting the *statement type* (the type is a toolbar selector,
  not a URL segment — switching statements keeps the page/route stable).

## Layer 2 — Page shell

**Required:**
- The project's top-level app shell (its main region supplies the page inset;
  the page adds none).
- The page is **full-bleed**: a period statement is a working surface, so it
  takes the whole content area instead of the centred reading column (fixed
  by the archetype, not a page choice).
- A render-error boundary wraps the page content; the toolbar and the
  statement load inside it.
- A thin page guard + inner-component split: the outer page narrows the
  selected asset, an inner component takes the asset id as a prop so the data
  logic never re-checks the guard.

**Forbidden:**
- Re-applying the workspace guard, the inset, or the error boundary at the
  inner-component level.

## Layer 3 — Page header

**Required:**
- The statement's name as the page `title`, passed once.
- Document verbs (export, print/PDF, a freeze) in `actions`.

**Allowed variation:**
- **Back link (optional): back to the parent page** — only when the statement
  route sits under a parent (a workspace page under the workspace route).
  `backHref` / `backLabel`, with `renderBackLink` injecting the router link.
  Never a bespoke leading control beside the title.

**Forbidden:**
- A second title for the same statement (e.g. the name repeated on the
  statement surface).
- Scoping selectors or display toggles in `actions` — they belong in
  `toolbar` / `viewOptions`.
- Native `alert()`/`prompt()` from a selector; errors surface through the
  app-wide toast.

## Layer 4 — Toolbar (the statement selectors)

The toolbar is the archetype's signature layer.

**Required:**
- One or more independent **scoping selectors** in `toolbar`, each an
  independent controlled control (a labeled **select**, a **segmented
  toggle**, a custom report-selector) that feeds the data fetch.
- The selectors are *view-scoping*: together they decide **which** computed
  statement is shown (scenario / period / view-or-structure / unit). Changing
  any selector invalidates the current selector tuple and re-fetches.
- The **selector tuple** is the page's single source of "which statement am I
  showing": one small object, passed both to the controls (controlled) and to
  the fetch.
- Display-only toggles (decimals, KPI rows, show-zero rows) go in
  `viewOptions`, not `toolbar`: they never enter the selector tuple or the
  fetch.
- Every selector and the View control sit at **one control height**, and each
  selector's label is **joined to its control** (a caption cell fused to the
  control's left edge), so the band reads as one row of equal boxes.

**Allowed variation:**
- The **set** of selectors is page-specific (a cashflow page may carry five;
  a variance page two).
- A headline-number row (stat tiles) directly above the statement is allowed
  when it is driven by the same selector tuple.

**Forbidden:**
- A second selector row anywhere outside `toolbar`.
- A selector that re-scopes only part of the body while other sections stay
  static (the fetch must depend on the full tuple).
- Row-filtering controls masquerading as scoping selectors (a search input /
  row filter is A's layer-4 contract, not this archetype).
- A free-standing selector caption between controls (`Scenario:` as loose
  text), a label stacked above a selector, or a second control height in the
  band.

## Layer 5 — Content wrapper

**Required:**
- The governed statement is the shell's body; the page adds nothing between
  the selectors and the statement.

**Forbidden:**
- A hand-rolled wrapper card around the statement.

## Layer 6 — Table / grid (the governed surface)

**Required:**
- **Read-only.** The statement presents computed figures; no inline `<input>`
  / `<select>` / `<textarea>` for editing a figure in a cell.
- Numeric cells right-aligned in the **canonical tabular figure style**; header labels in the canonical table-column-header
  overline style; row labels in the canonical sans text style.
- The statement component owns column headers, grouping (by tier), totals
  rows, and horizontal scrolling of the table body.
- **One line per row.** Every row — data, section heading, subtotal and grand total — is exactly
  one line at one fixed row height. A label that does not fit truncates with an
  ellipsis; it never wraps. On a touch device the row keeps that height; the
  disclosure control and any interactive marker get a full touch-target hit
  area that never reaches a neighbouring row's control.
- **Full label and code in a tooltip only.** The row shows no indentation and no
  account / position code. Hovering or keyboard-focusing a label shows its full
  text plus the position's code; the label is focusable so the tooltip is
  reachable without a pointer.
- **Pinned label column.** The label column is about a quarter of the table's
  width (never so wide on a phone that no figure shows beside it) and stays in
  place while the figure columns scroll sideways; it carries an opaque
  background matching its row, so scrolled figures never show through it. At a
  laptop-width table (the 14-inch laptop device) twelve month columns plus the
  label column fit without horizontal scrolling.
- **One to fourteen figure columns.** The widest statement is a rolling
  thirteen months plus a total column.
- **Figures never overflow their column.** A figure column is never narrower
  than the widest figure in it, header included, so a figure never paints over
  its neighbour. When the figures need more room than the quarter-wide label
  leaves, the label column yields first — narrowing and truncating down to a
  floor of about 180px (never wider than its quarter share, so a narrow
  table keeps its narrow label) — and only past that floor does the
  table scroll sideways.
- **Zero figures** render as the muted empty-figure dash, not as a literal 0.

- **Disclosure.** A row with children may carry an expand / collapse control
  before its label that announces its expanded state and shows or hides the
  row's subtree. It sits outside the focusable label, never inside it, and is
  not repeated in the label's tooltip.
- **Trailing markers.** Markers that qualify a row (an adjustment badge, a
  status dot, a link to the rule behind a figure, a deviation icon, a KPI icon)
  sit after the label in the label column. They never truncate — the label
  gives up width first — and are not repeated in the tooltip. An interactive
  marker is reachable by keyboard exactly once. The row's tab order is
  disclosure, label, markers; no interactive element nests in another
  focusable. Total and grand-total rows carry markers the same way (a total
  that includes adjusted figures is flagged on its own line); a marker takes
  the row's label colour, so it stays legible on the dark grand-total fill.

**Tier keying rule.** A row's tier is **derived from where the row sits in the
computed statement's `group → children` data** — never from the call site's
taste (ADR-0004). The mapping is exhaustive:

- **group** — a top-level node of a tree statement (a statement in which any
  row has children). Bold label on the darker neutral tint, with a top rule.
- **subgroup** — a nested node that has children. Semibold label on the light
  neutral tint.
- **leaf** — every other row: every row of a flat statement, and a nested node
  without children. Regular, slightly muted label on the raised surface; the
  only tier with a (subtle) hover tint.
- **total** — every other total: a subtotal inside a tree statement (e.g. the
  sum under a group), and the total of a flat statement. Semibold label on the
  light tint, every figure in the foreground colour.
- **grand total** — the one bottom line of a tree statement (e.g. total
  assets), at its foot. The dark row: foreground fill, background-coloured text.

The defaults (leaf for a row, total for a totals row) are exactly what this rule
derives for a flat statement, so a flat statement needs no tier at all.

**Row kind rule.** A row's kind is derived from its data role, on top of its
tier:

- **adjustment** — a correction or normalisation entry applied on top of the
  booked figures (e.g. a year-end valuation adjustment). The whole row takes the
  warning-mixed tint.
- **kpi** — a ratio or indicator computed from other rows rather than summed
  from postings. The label is set in italics.
- every other row carries no kind.

**Highlighted-column rule.** A period column is highlighted exactly when its
figures come from a different source than the report's base period (a
fallback, forecast or budget month of a coalesced report). The table declares
the highlighted columns once; its header cell and its cell in every row —
totals and the grand total included — take one fixed opaque tint that reads
the same on every tier background, and the header cell carries a dot marker
with an accessible name (the legend's wording). The label column is never
highlighted. No column is highlighted for looks.

Figures stay regular weight in every tier (ADR-0009); hierarchy is the label's
weight, the figure colour and the row background.

**Allowed variation:**
- A tree of statement rows (group → children) is permitted where the statement
  type is hierarchical (a balance sheet, a cashflow statement); the table stays
  read-only. Its rows take their tier from the tier keying rule above, not per
  row.

**Forbidden:**
- Inline cell editing of any figure.
- Indenting a row, or printing its code in the row, to show hierarchy.
- A row that wraps onto a second line.
- A second selector row rendered inside the statement component (selectors
  belong to `toolbar`).
- Multiple statements on one route; each statement view is its own page.

## Layer 7 — Empty / loading / error states

**Required:**
- **Loading** — the canonical text-only loader (or the `Sk skeleton-loader`
  when the row shape is known ahead of the fetch — a statement's column shape
  is known, so a skeleton is the sanctioned alternative).
- **Error** — the shell-level destructive alert treatment (the statement is a
  full-width data surface); `isEmpty` is gated so a failed fetch never renders
  as "empty".
- **Empty** — a computed statement that legitimately has no rows is a distinct,
  intentional empty state with the canonical empty-state styling.

**Forbidden:**
- Silently swallowing a failed statement fetch.

## Layer 8 — Data fetching (contract)

**Required:**
- Reads via the project's central data client, keyed on the asset id **plus
  the full selector tuple** from the toolbar.
- The response is the pre-computed statement shape (rows / columns of figures);
  the page holds no statement math — the server computes it (the donor ships
  no compute; this is a project data-layer contract).
- The fetch is re-issued exactly when the selector tuple changes.

**Forbidden:**
- Fetching with only a subset of the active selectors (stale re-scoping).
- Client-side re-derivation of statement line totals.

## Layer 9 — Type shapes (contract)

**Required:**
- A typed statement response per statement (columns + rows of figures); the
  page state holds that concrete type, not `any`.
- The **selector tuple** is a named object (`{ scenario, period, view, unit, …
  }`) — one type shared by the toolbar controls and the fetch call.

**Forbidden:**
- `any` on the statement response or the tuple.

## Layer 10 — Mutations & invalidation (contract)

**Required:**
- The statement rows mutate nothing. The only permitted mutation is the
  *allowed-variation* toolbar **action** (e.g. a freeze toggle), which
  invalidates the page's own statement refetch, not the table rows.

**Forbidden:**
- Per-row create/edit/delete inside the governed table (that is A/K).

## Layer 11 — Mobile variant

**Required:**
- Scoping must remain reachable — on a narrow viewport via the filter sheet:
  the toolbar band collapses to one row (Filter button with the count of set
  filters, a summary of the active values) and the selectors move into a bottom
  sheet, each still a joined-label row. A selector that switches the view rather
  than scoping it stays outside the sheet.
- The governed statement scrolls horizontally within its own wrapper.

**Forbidden:**
- Dropping a selector on a narrow viewport (every selector stays in the sheet).
- A narrow-viewport toolbar that wraps one control per row and pushes the
  statement below the first screen.

## Layer 12 — Permissions

**Required:**
- Same as the sibling workspace pages: role/asset gating via the project's
  asset guard and tenant context; no page-specific role requirement unless the
  statement is genuinely restricted.

---

## Acceptance gate

> A statement-with-filters page is **conformant** when every REQUIRED box
> passes; it is a 🔴 wrapper adoption when it fails any.

- [ ] **Slot-owned controls.** Scoping selectors in `toolbar`, display
      toggles in `viewOptions`, document verbs in `actions` — no hand-rolled
      control row, one title.
- [ ] **Full-tuple re-scoping.** Every selector re-scopes the **whole**
      governed statement; the fetch depends on the full selector tuple.
- [ ] **Read-only statement.** No inline editing of any figure in the table.
- [ ] **Canonical figure style.** Numbers right-aligned, tabular; column
      headers in the canonical overline style; labels sans.
- [ ] **One statement per route.** A single governed statement renders; no
      second statement stacked on the same route.
- [ ] **Canonical states.** Loading / error / empty use the canonical Layer 7
      treatments (a skeleton is allowed — the shape is known).
- [ ] **Single source of the tuple.** The selector tuple is one named object
      shared by the controls (controlled) and the fetch.

---

## Version log

- **2.5** — Layer 3: the page header takes the shared back-link props
  (`backHref` / `backLabel`, and `renderBackLink` injecting the router link)
  so a statement page under a parent keeps its back link. Additive; no
  breaking change.

- **2.4** — Layer 2: the page is full-bleed (ADR-0007 amendment 2026-10-12),
  so a twelve-period statement fits a laptop desk without horizontal scroll.

- **2.3** — Layer 11: scoping stays reachable on a narrow viewport via the
  filter sheet instead of a wrapping toolbar; hiding selectors behind the
  sheet is no longer forbidden, dropping one is.

- **2.2** — the toolbar band is one row of equal boxes: one control height
  for every selector and the View control, each selector's label joined to
  its control; free-standing or stacked selector captions are forbidden.

- **2.0** (ADR-0008) — one page frame. Selectors move from the header's
  actions region to `toolbar`; display toggles get `viewOptions`; `actions`
  holds document verbs only. Removed: `kicker`, `headerActions` (and its
  `headerActions ?? actions` alias), the on-surface title.
