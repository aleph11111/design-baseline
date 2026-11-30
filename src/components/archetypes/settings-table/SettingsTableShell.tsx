"use client";
import * as React from "react";
import { Plus } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import {
  FIRST_COLUMN_CLASS,
  ListStateView,
  RowActionsMenu,
  alignClass,
  computeBulkSelection,
  hideBelowClass,
  identifierCell,
  resolveBulkActions,
  resolveCountLabel,
  resolveListState,
  type RowAction,
  type TableColumn,
} from "../shared";
import { PageFrame, splitShellFrameProps, type PageShellFrameProps } from "../../layout/PageFrame";
import type { HeaderAction, HeaderActions } from "../../layout/HeaderActions";
import { BandChrome, ToolbarBand } from "../../layout/ToolbarBand";
import { cn } from "../../../lib/utils";
import { useLabels } from "../../../lib/labels";
import { logger } from "../../../utils/logger";
import { isDevBuild } from "../../../lib/env";

// The row overflow menu + its action shape are shared with list-with-detail.
export type { RowAction };

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

// The shared column-descriptor fields (incl. the identifier-cell recipe and
// the Layer-6 align keying rule) are owned by `TableColumn` under
// `archetypes/shared`; D2 adds no extensions on top of the base.
export type SettingsColumn<Row> = TableColumn<Row>;

/**
 * The shell's built-in copy — every string it renders on its own. English
 * defaults; a non-English app overrides per call site (the fleet's i18n rule:
 * English defaults, overridable, never a baked-in language).
 */
export type SettingsTableLabels<Row = unknown> = {
  /** Loading-plane text. Default "Loading…". */
  loading?: string;
  /** Error-plane title. Default "Something went wrong". */
  errorTitle?: string;
  /** Error-plane retry button. Default "Try again". */
  retry?: string;
  /** Bulk-select header checkbox. Default "Select all rows". */
  selectAll?: string;
  /**
   * Bulk-select row checkbox. Either a fixed string applied to every row
   * (the localisable default stays overridable), or a function receiving the
   * row. When omitted, the default is `"Select row: {name}"` where `{name}`
   * is the identifier column's cell value — but only when that cell renders a
   * plain string/number; a JSX identifier cell falls back to the flat
   * `"Select row"` rather than an "[object Object]" label. Pass a function
   * to customise.
   */
  selectRow?: string | ((row: Row) => string);
  /** Bulk-mode selection caption. Default `${n} selected`. */
  selectedCount?: (count: number) => string;
  /** Bulk-delete button. Default `Delete ${n} selected`. */
  deleteSelected?: (count: number) => string;
  /** `sr-only` label of each row's `⋯` trigger when `rowActions` is set. Default "Row actions". */
  rowActions?: string;
};

/**
 * The frameless settings table — everything a D2 page renders below its own
 * heading: the flush control band (toolbar / count caption / create + bulk
 * write actions), the loading / empty / error planes, the table (with its
 * leading checkbox column when `bulkSelectable`), the per-row actions menu,
 * and the identifier-cell click-to-edit gate.
 *
 * No page header of its own. This is the form for tab content whose own tab
 * trigger owns the heading (the `SettingsPageShell` F2 archetype): the
 * frameless counterpart to `ListWithDetailBody`, so a settings table placed
 * inside a `SettingsPageShell` tab renders no second nested heading that
 * repeats the tab label.
 *
 * A `SettingsPageShell` tab has no page header to hold actions (`SettingsPageShell` has no
 * per-tab actions slot), so the `toolbar`, the `onAddNew` create action, and the bulk-write
 * actions (`bulkActions` / `onBulkDelete`) — the controls that a standalone page routes to its
 * `PageFrame` slots — render in this body's own flush band instead: the toolbar on the left,
 * the create + bulk actions and the count caption on the right, above the table. The count
 * caption reads "{n} selected" while a visible row is selected and the body has a bulk action,
 * otherwise "{n} {rowLabel}". `SettingsTableShell` routes the same props to the `PageFrame`
 * slots of its page frame rather than to the body, so a standalone page renders exactly one
 * band.
 */
export type SettingsTableBodyProps<Row> = {
  /** The current (possibly filtered) rows to display. */
  rows: Row[];
  /** Column definitions. Mark exactly one column `isIdentifier` per table. */
  columns: SettingsColumn<Row>[];
  /** Stable, unique string key for each row. */
  getRowId: (row: Row) => string;
  /**
   * Plain-text name of a row, used for the default row-checkbox label
   * (`"Select row: {name}"`) when the identifier column's cell is not a
   * string/number (e.g. JSX). Skip it and such rows share the flat
   * `"Select row"` label (dev warning).
   */
  getRowLabel?: (row: Row) => string;

  // Scoping + result count (the frame's toolbar band, ADR-0008 slot map)
  /**
   * The scoping controls — search, filters — for the body's flush band (left). `SettingsTableShell`
   * routes this to its page frame's `toolbar` slot and suppresses the body's band instead.
   */
  toolbar?: React.ReactNode;
  /**
   * The noun of the result count: renders `{rows.length} {rowLabel}` in the band's count caption (or
   * the page frame's `count` slot in `SettingsTableShell`), unless a selection with a bulk action
   * switches it to "{n} selected". The function form receives the count, for singular/plural nouns.
   * Omitted = no count.
   */
  rowLabel?: string | ((count: number) => string);

  // Callbacks
  /** Called when the identifier cell is clicked — consumer opens the edit dialog. */
  onRowEdit?: (row: Row) => void;
  /**
   * The create action: the owning form renders an "Add" button — the page header `actions` in
   * `SettingsTableShell`, the body's own flush band standalone — and the body renders the same
   * button as its empty-state CTA. One pair of props (`onAddNew` + `addNewLabel`) drives all three,
   * so they cannot drift.
   */
  onAddNew?: () => void;
  /** Label for the Add-new button. Default: "Add new". */
  addNewLabel?: string;
  /**
   * Write actions on the selection, rendered while a visible row is selected — in the page
   * frame's band (the band's trailing cluster, after the count) in `SettingsTableShell`, in the
   * body's flush band standalone (the count caption then reads "{n} selected"). Free-form by
   * design: bulk-write controls are richer than one verb (a segmented control + inputs in the
   * fleet) and carry no header hierarchy, so they are not typed `HeaderAction`s.
   */
  bulkActions?: React.ReactNode;
  /**
   * Convenience prop for when bulk delete is the only bulk action.
   * When provided and a visible row is selected, renders a "Delete N selected" destructive
   * button alongside whatever `bulkActions` supplies. After calling this callback the primitive
   * clears the selection automatically.
   */
  onBulkDelete?: (rows: Row[]) => void;
  /**
   * Render the body's own flush control band (default `true` — the tab-level home for the
   * `toolbar` / count / create / bulk-write controls). `SettingsTableShell` passes `false`,
   * routing those props to the page frame's slots instead, so a standalone page keeps exactly
   * one band.
   */
  band?: boolean;
  /**
   * Run the body's chrome at the container's edge (default `true` — direct
   * tab-content placement): the body's flush band and the table row wrapper
   * (the flex row holding the table and, with `editPane`, the pane) negate the
   * surrounding container's horizontal inset (`-mx-5` against the
   * `SettingsPageShell` F2 tab panel's `p-5`), and the body's outer wrapper
   * negates its top inset (`-mt-5`), so the band's ruled line, the
   * table's edges, and the pane's outer edge sit at the surface edge exactly
   * where a standalone page's do — the panel keeps its pad for every other
   * body, and only this body bleeds out of it. The bleed never goes on the
   * table scroll region itself: that is a `flex-1` sibling of the `editPane`,
   * and a negative margin on a flex item adds free space the item absorbs (the
   * table would grow 40px and paint over the pane's hairline). Pass `false`
   * when the body sits inside a frame that owns the page's edges without
   * horizontal padding (a `PageFrame` surface / `SurfaceFrame` never pads its
   * body, so there is no inset to bleed from and the no-op is explicit) or
   * inside an outer element carrying a different horizontal inset.
   */
  flush?: boolean;
  /**
   * Split-pane editing (Layer 5, ADR-0008 §3): the consumer's persistent edit
   * form joins the page frame's right pane, hairline-divided from the table
   * (never a second raised surface). The row-click contract (Layer 6) drives
   * the selection the pane edits. While the body's own container is narrower
   * than `@4xl` (896px) the pane is out of the frame and `editDialog` takes
   * over (Layer 11) — pass both. The slot is owned by `SettingsTableShell` (rendered through
   * the shared body) and also applies to the frameless body.
   */
  editPane?: React.ReactNode;
  /**
   * The edit dialog (a portalled overlay, e.g. `CrudDialogSheet`), rendered
   * exactly while no `editPane` is visible: always without an `editPane`, only
   * in a too-narrow container with one. Drive its `open` from the same selection
   * the pane edits; hold no width logic of your own — the shell decides which
   * of the two surfaces is live.
   */
  editDialog?: React.ReactNode;

  // Per-row secondary actions (dropdown menu)
  /**
   * Per-row secondary actions. Either a static list, or a factory the body calls with each row
   * — the factory form lets an entry's `disabled` (or the entry set itself) be derived from
   * that row's data, the same per-row capability rule `TableColumn.isClickable` follows.
   */
  rowActions?: RowAction<Row>[] | ((row: Row) => RowAction<Row>[]);

  // States
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Shown in the empty state when rows is empty and not loading/erroring. */
  emptyMessage?: string;
  /**
   * True when a search/filter produced the empty rows. The empty state then
   * shows only `emptyMessage` — the "Add" CTA is for the no-items-at-all case.
   */
  isFiltered?: boolean;
  /** Overrides for the shell's built-in copy (see `SettingsTableLabels`). */
  labels?: SettingsTableLabels<Row>;

  // Bulk select
  /** When true, renders a leading checkbox column. */
  bulkSelectable?: boolean;
  /** Currently selected row ids. Consumer-owned. */
  selectedIds?: string[];
  /** Called when the selection changes. Consumer updates `selectedIds`. */
  onBulkSelectChange?: (selectedIds: string[]) => void;
};

/**
 * The page-shell form: the `PageFrame` slots (title / subtitle / badges / actions) plus the body
 * (which owns the toolbar, count, create, and bulk-write controls — routed to the frame's `toolbar`
 * / `count` slots, the header `actions` (create, as the typed `primary`), and the frame's internal
 * `trailing` band slot (bulk-write node) here, not to the body's own band). Composes
 * `SettingsTableBody` as its frame body, so the frame owns the heading and the one raised surface
 * while the body owns the table, its rows, and the selection planes.
 *
 * The frame's `count` slot is derived internally from the same inputs the body uses to derive its
 * band caption and checkboxes (`computeBulkSelection`), so the two cannot disagree.
 *
 * `band` and `flush` are excluded — the shell fixes both (`band={false}` by
 * routing to the frame, `flush={false}` because the frame's surface never pads
 * its body), so there is nothing to configure. `editPane` is the one
 * body-scoped prop the shell does forward.
 *
 * Use `SettingsTableBody` directly for tab content inside a `SettingsPageShell` (the
 * tab trigger label owns the heading, so the body renders no second nested heading). The default
 * `flush` assumes that tab placement — in any other frame that already owns the heading, pass
 * `flush={false}` (the frame surface never pads its body, so the default bleed would push the
 * chrome past the edge). `SettingsTableShell` renders a page frame with a `title`, so in a
 * nested frame it is a second nested heading repeating the tab label.
 */
export type SettingsTableShellProps<Row> = Omit<PageShellFrameProps, "count"> &
  Omit<SettingsTableBodyProps<Row>, "band" | "flush">;

// A key in both the frame and body props would be routed to the frame only; `toolbar` is the one
// intentional overlap (the body's own band, off on a standalone page). Any other overlap fails here.
type _FrameBodyOverlap = Extract<keyof PageShellFrameProps, keyof SettingsTableBodyProps<unknown>>;
const _noUnroutedOverlap: [_FrameBodyOverlap] extends ["toolbar"] ? true : never = true;
void _noUnroutedOverlap;

// ---------------------------------------------------------------------------
// Create action
// ---------------------------------------------------------------------------

/**
 * The create-action button — one component so the page header `actions` (via
 * `SettingsTableShell`), the body's flush band, and the empty-state CTA render it identically
 * from the same `onAddNew` / `addNewLabel` pair. Returns `null` when no `onAddNew` is set.
 */
function SettingsTableAddButton({
  onAddNew,
  label,
}: {
  onAddNew?: () => void;
  label?: string;
}): React.ReactElement | null {
  const L = useLabels();
  if (!onAddNew) return null;
  return (
    <Button variant="default" onClick={onAddNew}>
      <Plus className="mr-1 h-4 w-4" />
      {label ?? L.addNew}
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Body component (frameless)
// ---------------------------------------------------------------------------

/**
 * Whether the `editPane` shows. CSS decides (the pane's `@4xl` container query)
 * and this reads the result back on every body resize, so pane and `editDialog`
 * can never disagree about the width. A body with no box (a hidden tab) keeps
 * the last answer: its pane is not missing for lack of width.
 */
function useEditPaneVisible(
  bodyRef: React.RefObject<HTMLElement | null>,
  paneRef: React.RefObject<HTMLElement | null>,
  hasPane: boolean,
): boolean {
  const [visible, setVisible] = React.useState(true);
  React.useEffect(() => {
    const body = bodyRef.current;
    const pane = paneRef.current;
    if (!hasPane || !body || !pane || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (body.offsetWidth > 0) setVisible(getComputedStyle(pane).display !== "none");
    });
    observer.observe(body);
    return () => observer.disconnect();
  }, [bodyRef, paneRef, hasPane]);
  return hasPane && visible;
}

/**
 * The frameless settings table — D2's table content, no page header, no second raised surface.
 * Exported for tab content inside a `SettingsPageShell` (F2 archetype), mirroring the
 * `ListWithDetailBody` precedent: there the tab trigger label is the only heading, so the body
 * renders no second nested heading that repeats the tab label.
 *
 * The default `flush` assumes that one placement — the body is the direct content of a
 * `SettingsPageShell` tab. It bleeds the body's chrome out of the tab panel's `p-5` pad so the
 * band and table sit at the surface edge, exactly as on a standalone D2 page. Any other frame
 * that already owns the heading (a `PageFrame` body, a detail pane, …) does not pad that inset
 * the same way — pass `flush={false}` there so the chrome holds. `SettingsTableShell` (the
 * standalone page) fixes `flush={false}` itself.
 *
 * Renders a flush control band (toolbar left; create + bulk-write actions and the count caption
 * right) when any of those controls are present — the tab-level home for the scoping/write
 * controls a `SettingsPageShell` tab cannot route to a page header. `SettingsTableShell` routes
 * those props to its `PageFrame` slots and suppresses the body's band (`band={false}` — only the
 * frame owns the page's single band), so a standalone page renders exactly one band; it still
 * forwards `onAddNew` (plus `addNewLabel`) so the body's empty state offers the same CTA the
 * header action does.
 */
export function SettingsTableBody<Row>({
  rows,
  columns,
  getRowId,
  getRowLabel,
  onRowEdit,
  onAddNew,
  addNewLabel: addNewLabelProp,
  toolbar,
  rowLabel,
  bulkActions,
  onBulkDelete,
  band: bandEnabled = true,
  flush: flushEnabled = true,
  editPane,
  editDialog,
  rowActions,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  isFiltered,
  labels,
  bulkSelectable,
  selectedIds = [],
  onBulkSelectChange,
}: SettingsTableBodyProps<Row>): React.ReactElement {
  const hasActions =
    typeof rowActions === "function" ||
    (rowActions !== undefined && rowActions.length > 0);
  const L = useLabels();
  const addNewLabel = addNewLabelProp ?? L.addNew;
  const hasBulk = bulkSelectable === true;
  const hasPane = editPane != null && editPane !== false;
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const paneRef = React.useRef<HTMLDivElement>(null);
  const paneVisible = useEditPaneVisible(bodyRef, paneRef, hasPane);

  const selection = computeBulkSelection(rows, getRowId, selectedIds, hasBulk);
  const { selectedSet, allIds, visibleSelected, allSelected, someSelected } = selection;

  // The body's built-in select-all checkbox label — the consumer's `labels` merged over the
  // default with `??` (a spread would let an explicit `undefined` replace a default).
  // `ListStateView` handles its own loading/error/retry defaults from the raw `labels`.
  const selectAllLabel = labels?.selectAll ?? L.selectAll;

  // Identifier column — the default row-checkbox aria-label source.
  const identifierCol = columns.find((c) => c.isIdentifier);

  function resolveRowSelectLabel(row: Row): string {
    const sel = labels?.selectRow;
    if (sel === undefined) {
      if (identifierCol) {
        const cellVal = identifierCol.cell(row);
        if (typeof cellVal === "string" || typeof cellVal === "number") {
          return L.selectRowNamed(cellVal);
        }
      }
      const name = getRowLabel?.(row);
      if (name) return L.selectRowNamed(name);
      return L.selectRow;
    }
    return typeof sel === "function" ? sel(row) : sel;
  }

  // Dev-only: a JSX identifier cell with no getRowLabel / labels.selectRow leaves every row
  // checkbox with the identical flat "Select row" name.
  const firstCell = rows[0] && identifierCol ? identifierCol.cell(rows[0]) : undefined;
  const flatLabelFallback =
    hasBulk &&
    labels?.selectRow === undefined &&
    !getRowLabel &&
    rows.length > 1 &&
    !!identifierCol &&
    typeof firstCell !== "string" &&
    typeof firstCell !== "number";
  React.useEffect(() => {
    if (flatLabelFallback && isDevBuild()) {
      logger.warn(
        "SettingsTableBody: identifier cell is not text, so every row checkbox is named \"Select row\". Pass `getRowLabel` or `labels.selectRow`.",
      );
    }
  }, [flatLabelFallback]);

  function toggleAll() {
    if (!onBulkSelectChange) return;
    if (allSelected) {
      onBulkSelectChange([]);
    } else {
      onBulkSelectChange(allIds);
    }
  }

  function toggleRow(rowId: string) {
    if (!onBulkSelectChange) return;
    const base = visibleSelected;
    if (selectedSet.has(rowId)) {
      onBulkSelectChange(base.filter((id) => id !== rowId));
    } else {
      onBulkSelectChange([...base, rowId]);
    }
  }

  // Body content resolution
  const listState = resolveListState({ isLoading, error, isEmpty: rows.length === 0 });
  const showTable = listState === "content";

  // The create action doubles as the empty-state CTA (hidden when the empty rows are
  // filter-caused — that has no "add" to offer). `null` when no `onAddNew` — an always-present
  // element would flip the StateView's `{action && …}` gate and render an empty CTA wrapper.
  const addButton = onAddNew ? <SettingsTableAddButton onAddNew={onAddNew} label={addNewLabel} /> : null;

  // Loading / empty / error planes are owned by the shared <ListStateView>.
  const listStatePlane = (
    <ListStateView
      phase={listState}
      error={error}
      onRetry={onRetry}
      labels={labels}
      emptyMessage={emptyMessage}
      emptyAction={!isFiltered && addButton}
    />
  );

  // Table
  const tableContent = showTable ? (
    <Table>
      <TableHeader>
        <TableRow>
          {hasBulk && (
            <TableHead className="w-10">
              <Checkbox
                checked={allSelected ? true : someSelected ? "indeterminate" : false}
                onCheckedChange={toggleAll}
                aria-label={selectAllLabel}
              />
            </TableHead>
          )}
          {columns.map((col) => (
            <TableHead key={col.key} className={cn("whitespace-nowrap", alignClass(col.align), hideBelowClass(col))}>
              {col.header}
            </TableHead>
          ))}
          {hasActions && <TableHead className="w-10" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const rowId = getRowId(row);
          const isSelected = hasBulk && selectedSet.has(rowId);
          return (
            <TableRow
              key={rowId}
              data-state={isSelected ? "selected" : undefined}
              className="hover:bg-muted/50"
            >
              {hasBulk && (
                <TableCell className="w-10">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleRow(rowId)}
                    aria-label={resolveRowSelectLabel(row)}
                  />
                </TableCell>
              )}
              {columns.map((col) => {
                const isIdentifier = col.isIdentifier === true;
                const cellProps =
                  isIdentifier && onRowEdit
                    ? identifierCell(col, () => onRowEdit(row), row)
                    : null;
                return (
                  <TableCell
                    key={col.key}
                    className={cn(
                      alignClass(col.align),
                      hideBelowClass(col),
                      cellProps?.className,
                    )}
                    {...cellProps}
                  >
                    {/* A name truncates on one line at phone width, never wraps. */}
                    {isIdentifier ? <span className={FIRST_COLUMN_CLASS}>{col.cell(row)}</span> : col.cell(row)}
                  </TableCell>
                );
              })}
              {hasActions && (
                <TableCell className="w-10">
                  <RowActionsMenu
                    row={row}
                    triggerLabel={labels?.rowActions}
                    actions={
                      typeof rowActions === "function" ? rowActions(row) : rowActions!
                    }
                  />
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  ) : null;

  // Flush control band (the frame's band, minus the frame). Rendered with the same
  // `ToolbarBand` the page frame uses (one chrome owner, filter sheet below `md`) because a
  // tab has no page header to hold these controls. The table's scroll region sits BELOW the band so the band
  // stays in view while the table scrolls.
  // Skipped when the band is off: the frame (shell) owns those, the body would discard them.
  const countLabel = bandEnabled
    ? resolveCountLabel({ L, rows, selection, rowLabel, labels, bulkActions, onBulkDelete })
    : undefined;
  const bulkNode = bandEnabled
    ? resolveBulkActions({
        L,
        selection,
        rows,
        getRowId,
        labels,
        bulkActions,
        onBulkDelete,
        onBulkSelectChange,
      })
    : { show: false, node: null };
  const hasBandControls =
    Boolean(toolbar) ||
    onAddNew != null ||
    bulkNode.show ||
    countLabel != null;
  // The explicit `-mx-5` literal is the bleed: it negates the `SettingsPageShell`
  // tab panel's `p-5` so the body's chrome runs at the surface edge. A dynamic
  // `${flush ? "-mx-5" : ""}` would not be greppable (lint requires the class to
  // exist in source), so the literal stays and the prop only switches whether
  // a container carries it. It goes on the band and on the flex wrapper —
  // never on the table region, which is a `flex-1` SIBLING of the `editPane`:
  // a negative margin on a flex item adds free space that item absorbs, so
  // the table would grow 40px wide and paint over the pane's hairline — the
  // wrapper has no siblings, so the bleed lands exactly on the surface edge.
  const bleed = flushEnabled ? "-mx-5" : "";
  const band = bandEnabled && hasBandControls ? (
    <BandChrome slot="settings-table-band" className={bleed}>
      <ToolbarBand
        toolbar={toolbar}
        count={countLabel}
        trailing={
          (bulkNode.show || onAddNew != null) && (
            <>
              {bulkNode.show && bulkNode.node}
              {onAddNew != null && <SettingsTableAddButton onAddNew={onAddNew} label={addNewLabel} />}
            </>
          )
        }
      />
    </BandChrome>
  ) : null;

  return (
    // `-mt-5` pulls the body's first child (the band, or the table when there
    // is no band) up through the panel's top `p-5`, so the tab body starts at
    // the tab strip's ruled line — the vertical half of the same bleed.
    <div ref={bodyRef} data-slot="settings-table-body" className={cn("@container", flushEnabled && "-mt-5")}>
      {band}
      {/* One surface, always. With `editPane` the body splits into two panes
          (Layer 5, ADR-0008 §3): the table and the consumer's persistent edit
          form, divided by the frame's hairline at the body's container width `@4xl` (896px) and up — never a second
          raised surface. Below `@4xl` the pane is out of the frame and
          `editDialog` (Layer 11) is the editing surface. */}
      <div className={cn("flex", bleed)}>
        {/* The table scroll region below (clipped) the band so the table scrolls
            beneath the band, not the surface itself. No bleed here: this is a
            flex-1 ITEM beside the `editPane`, and a negative margin on an item
            adds free space that item absorbs (the table would grow 40px and
            paint over the pane's hairline) — the wrapper carries the bleed.
            Its own `@container`: the `hideBelow` tiers follow the table's width,
            which beside an open pane is half the body's. */}
        <div data-slot="settings-table-region" className="@container relative min-w-0 flex-1 overflow-x-auto">
          {listStatePlane}
          {tableContent}
        </div>
        {hasPane && (
          <div ref={paneRef} data-slot="settings-table-pane" className="hidden w-1/2 @4xl:block @4xl:border-l">
            {editPane}
          </div>
        )}
      </div>
      {!paneVisible && editDialog}
    </div>
  );
}

SettingsTableBody.displayName = "SettingsTableBody";

// ---------------------------------------------------------------------------
// Shell (page form)
// ---------------------------------------------------------------------------

/**
 * The page-archetype shell (D2) — `SettingsTableBody` inside a `PageFrame`. The frame owns the
 * heading, the one raised surface, the toolbar band (search / filters, and the result count — or
 * "{n} selected" while a row is selected) with the bulk-write node trailing it, and the header
 * `actions` (the consumer's typed verbs plus, when `onAddNew` is set, the shell's create action
 * as the typed `primary`); the body owns the table, its rows, and the selection planes. The
 * `toolbar` / `rowLabel` / `bulkActions` / `onBulkDelete` props are routed to the frame's
 * `toolbar` / `count` slots, the header `actions`, and the frame's internal `trailing` band slot
 * — not forwarded to the body — so the frame is the page's only band and the body's own band
 * stays out of a standalone page.
 *
 * Use `SettingsTableBody` directly for tab content inside a `SettingsPageShell` (the
 * tab trigger label owns the heading, so the body renders no second nested heading). The default
 * `flush` assumes that tab placement — in any other frame that already owns the heading, pass
 * `flush={false}` (the frame surface never pads its body, so the default bleed would push the
 * chrome past the edge). `SettingsTableShell` renders a page frame with a `title`, so in a
 * nested frame it is a second nested heading repeating the tab label.
 */
export function SettingsTableShell<Row>(props: SettingsTableShellProps<Row>): React.ReactElement {
  const { rows, getRowId, onAddNew, addNewLabel: addNewLabelProp, rowLabel, bulkActions, onBulkDelete, labels, bulkSelectable, selectedIds = [], onBulkSelectChange } = props;
  // One split, no per-prop forward: frame slots go to `PageFrame`, every other prop to the body.
  const { frame, body } = splitShellFrameProps(props);
  const L = useLabels();
  const addNewLabel = addNewLabelProp ?? L.addNew;
  const hasBulk = bulkSelectable === true;

  // Derive the same selection state the body derives (a pure function of the shared props); the
  // shell uses it for the frame's `count` slot and its bulk-write actions.
  const selection = computeBulkSelection(rows, getRowId, selectedIds, hasBulk);

  // Frame's count slot (ADR-0008 slot map): "{n} selected" in bulk mode, else "{n} {rowLabel}" —
  // the same derivation the body's band caption uses.
  const count = resolveCountLabel({ L, rows, selection, rowLabel, labels, bulkActions, onBulkDelete });

  const bulkNode = resolveBulkActions({
    L,
    selection,
    rows,
    getRowId,
    labels,
    bulkActions,
    onBulkDelete,
    onBulkSelectChange,
  });

  // The shell's create action is the page's one primary verb (create included, ADR-0008 slot
  // map) — so it lands in the header `actions` as the typed `primary`, spread over the
  // consumer's `menu` / `renderLink`, and the consumer's own primary demoted to `secondary`.
  // (The same merge shape `StructureBuilderShell` uses for its Save action — save here that
  // create always wins the primary slot when present.) `frame.actions` is the consumer's
  // `actions` prop (routed by the split); the merge forwards it, so the swallowed-slot
  // lint sees the forward.
  const createAction: HeaderAction | undefined = onAddNew
    ? { label: addNewLabel, icon: Plus, onSelect: onAddNew }
    : undefined;
  const consumerActions: HeaderActions | undefined = frame.actions;
  const headerActions: HeaderActions | undefined =
    createAction || consumerActions
      ? {
          ...consumerActions,
          primary: createAction ?? consumerActions?.primary,
          secondary: [
            ...(createAction && consumerActions?.primary ? [consumerActions.primary] : []),
            ...(consumerActions?.secondary ?? []),
          ],
        }
      : undefined;

  // The free-form bulk-write node (a `SegmentedControl` + inputs in the fleet — no header
  // hierarchy applies) has no header home: it rides the frame's internal `trailing` band slot,
  // after the count, the same cluster the body's flush band and list-with-detail's bulk band use.
  const trailing = bulkNode.show ? bulkNode.node : undefined;

  return (
    <PageFrame
      {...frame}
      title={props.title}
      actions={headerActions}
      trailing={trailing}
      count={count}
    >
      {/* The frame owns the page's toolbar/count/bulk-write actions; the body's own band is
          suppressed so the page has exactly one band. `onAddNew` still drives the body's
          empty-state CTA. The frame surface never pads its body, so `flush={false}` keeps the
          standalone page's edges unpadded. */}
      <SettingsTableBody {...(body as SettingsTableBodyProps<Row>)} band={false} flush={false} />
    </PageFrame>
  );
}

SettingsTableShell.displayName = "SettingsTableShell";
