---
key: Et
slug: editable-table
kind: page
version: 1.0
promoted_from: brickshop-manager
promoted_at: 2026-12-26
source_spec_version: n/a (no source spec — distilled from brickshop-manager's listings page, ADR-0021)
status: locked
---

# Archetype Et — Editable table

## Purpose

An **editable-table** page corrects **one to three key values on many rows of one kind**: prices, stock counts, minimums. The user types down a column, pastes a column from a spreadsheet, or ticks a range and changes it in one go, then saves everything together.

Pick it over its neighbours (see `docs/CHOOSING-A-SURFACE.md`):

- **list-with-detail (A)** / **settings-table (D2)** — a row is opened and edited as a whole. When users mostly read, or a row needs its full form, it is A or D2.
- **matrix-grid (M)** — the cell is the crossing of two entities and opens an overlay.
- **form-page (B)** — one record, many fields.

ADR-0021 records why this is its own page archetype.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/editable-table`; the prop surface is the API and the sandbox demo (`src/examples/editable-table-demo.tsx`) is the gallery reference.

---

**Body shape: one frame.** The page body is one frame, not a stack of section cards (ADR-0015): its body is one full-bleed table (ADR-0007).

## Structure

The page renders through the one page frame (ADR-0008), slot by slot:

**1 — Header.** The page `title` once, and actions that concern the whole page (import, refresh). **Save is never a header action**: it belongs to the save bar.

**2 — Toolbar band.** Search, filters and the result count. While rows are ticked, the bulk band replaces it: the number selected, the bulk actions, clear. The bulk band stays pinned below the app header while the rows scroll.

**3 — Summary band (optional).** One rule that applies to all rows, with its control. Never a row of metrics.

**4 — Body: the table.** A checkbox column when the page has bulk actions, the identifier column, read-only context columns, and one to three editable columns. An editable cell always looks like a field. A changed cell is marked until it is saved.

**5 — Save bar.** Pinned to the lower edge while at least one cell is changed: the number of changes, how many are invalid, undo, discard, save. Absent when nothing is changed.

**6 — Detail overlay (optional).** The identifier cell opens the row's full record, as in list-with-detail.

## Interaction

**Required:**

- **Keyboard.** Enter and Arrow Down go to the next editable cell of the column, Shift+Enter and Arrow Up to the previous one; read-only cells are skipped. Focus selects the cell's text. Escape restores the stored value. Ctrl/Cmd+Z undoes.
- **Paste.** Several lines or columns from a spreadsheet fill down and right from the focused cell. Rows stay aligned: a value meant for a read-only cell is dropped, never shifted to the next row. The user is told how many cells were filled and how many values had no cell.
- **Range selection.** Shift-click on a checkbox applies to every shown row in between.
- **One undo** covers typing, pasting and bulk actions. Keystrokes in one cell are one step; every paste and every bulk action is its own.
- **Drafts survive filtering.** A change on a hidden row stays counted and is saved.
- **Bulk actions change drafts**, not stored data, when they change a value of an editable column.

**Forbidden:**

- Saving on blur or per keystroke.
- More than three editable columns.
- Saving while a cell is invalid, or silently skipping the invalid ones.
- Dropping a draft whose write failed.

## States

Loading, error (with retry), empty and filtered-empty are the shared list planes. While saving, the cells, the bulk band and the save bar are disabled, and a draft that changed after the save began stays open. The page reports success or failure; after a partial failure only the saved cells lose their drafts.

## Data

The page passes the stored values as text and gets text back. It owns parsing, the locale and the validation message, which names the expected form ("Enter a price like 4.50"). A refetch never overwrites a draft.

## Leaving

With open changes, leaving the site asks first (the shell does this). Navigation inside the app is the page's guard.

## Narrow widths

The identifier and the editable columns never hide; context columns follow the shared `hideBelow` rule. The table scrolls sideways inside its frame. A phone page that changes one value at a time is a `phone-task-form`.

## Accessibility

On a touch device every editable cell is at least 44px high. Every editable cell has a name that includes the row ("Price of Lavender"). An invalid cell is marked as invalid, not by colour alone: the save bar names the count and the cell carries its message. The paste result is announced.

## Changelog

- **1.0** (2026-12-26) — First version (ADR-0021).
