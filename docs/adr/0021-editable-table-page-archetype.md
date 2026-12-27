# 0021 — Correcting values on many rows is its own `kind: page` archetype (editable-table, Et)

- **Status:** Accepted
- **Date:** 2026-12-26
- **Respects:** [ADR 0004](0004-appearance-locality-derived-vs-inherited.md) (no appearance props), [ADR 0008](0008-one-page-frame-slot-owned-placement.md) (one frame, slot-owned placement), [ADR 0015](0015-page-body-section-card-stack.md) (one frame, no card stack).

## Context

brickshop-manager's operator manages about 175 marketplace listings. The daily job is to correct prices on many of them at once. On `list-with-detail` each price is a click, a side sheet, a field and a save. Its contract forbids inline editing, and so does `settings-table`'s: both open a dialog, because one row is one record with a full form. `matrix-grid` edits cells, but its cell is the crossing of two entities and opens an overlay.

The operator asked on 2026-12-25 for pages where "viele Daten" can be edited fast. Listings are the first page; purchase lines and stock minimums have the same shape.

## Decision

1. **A new archetype, not an edit mode on `list-with-detail`.** An edit mode would bring drafts, undo, a save bar and paste handling into every list page's API, and would make the list contract's "no inline edit" rule conditional.
2. **Edits are drafts, saved together.** Nothing is written while typing. One save bar shows how many cells changed, blocks on invalid text, and offers undo and discard. Autosave per cell is rejected: a price goes live at the moment it is written, and a wrong paste would publish hundreds of them.
3. **Drafts live in a hook outside the shell** (`useCellDrafts`). Bulk actions write to the same drafts as typing and pasting, so one undo covers all three, and a change on a row that a filter hides is neither lost nor left out of the save.
4. **Text in, text out.** The shell never parses or formats. The page owns the locale, the validation message and the write, including what to do when some rows fail.
5. **Full-bleed**, like `list-with-detail` (ADR 0007, amendment 2026-12-26).
6. **One to three editable columns.** Beyond that the row is a form: `crud-dialog` or `form-page`.

## Consequences

- `list-with-detail` and `settings-table` keep their "no inline edit" rule; `docs/CHOOSING-A-SURFACE.md` points here.
- The rows are not virtualised. The first page has 175 rows; a page with thousands filters or pages first.
