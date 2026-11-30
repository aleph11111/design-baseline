"use client";
import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "../../ui/button";
import { DetailOverlay, useDetailOverlay } from "./DetailOverlay";
import { PageFrame, type PageFrameProps, type PageShellFrameProps } from "../../layout/PageFrame";
import { useFullBleedClass } from "../../layout/surface";
import { BandChrome, ToolbarBand } from "../../layout/ToolbarBand";
import { useLabels } from "../../../lib/labels";
import { type HeaderActions } from "../../layout/HeaderActions";
import {
  ListWithDetailEmptyState,
  type ListEmptyMode,
  type ListWithDetailLabels,
} from "./ListWithDetailEmptyState";
import { TableBody } from "./presentations/TableBody";
import { CardGridBody } from "./presentations/CardGridBody";
import { ActionRowBody } from "./presentations/ActionRowBody";
import {
  computeBulkSelection,
  resolveBulkActions,
  resolveListState,
  type RowAction,
  type TableColumn,
} from "../shared";

// The per-row overflow menu and its action shape are owned by the shared
// primitive (../shared/RowActionsMenu) so list-with-detail and settings-table
// render an identical menu. Re-exported here for back-compat with consumers that
// import `RowAction` from this archetype.
export type { RowAction };

const EMPTY_IDS: string[] = [];

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

// The six shared column-descriptor fields (incl. the identifier-cell recipe and
// the align keying rule) are owned by `TableColumn` under `../shared` so A and D2
// derive one identical identifier cell; A adds its sort/width extensions on top.
export type ListColumn<Row> = TableColumn<Row> & {
  width?: string | number;
  sortable?: boolean;
  /** Primitive does NOT call this; pass through to consumer. */
  sortFn?: (a: Row, b: Row) => number;
};

export type SortDirection = "asc" | "desc";

/**
 * The list body's props — rows, presentation, states, footer, and the detail
 * Sheet. Everything but the page frame.
 */
export type ListWithDetailBodyProps<Row> = {
  rows: Row[];
  columns: ListColumn<Row>[];
  getRowId: (row: Row) => string;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  onRowSelect?: (row: Row) => void;
  selectedRowId?: string | null;
  rowActions?: RowAction<Row>[];
  detail?: React.ReactNode;
  /**
   * Optional title for the detail Sheet's header bar. When omitted, the Sheet
   * renders only `detail`.
   */
  detailTitle?: React.ReactNode;
  /**
   * Actions in the detail overlay's header bar. Typed form
   * `{ primary, secondary, menu }` (the page header's `HeaderActions`): at
   * most one primary and two secondary buttons inline, the rest behind one
   * `⋯` menu, and any `destructive` action only inside that menu.
   */
  detailActions?: HeaderActions;
  /**
   * Called when the detail overlay (the Sheet — the only detail surface, on
   * every width) closes — Esc, backdrop click, or
   * the close button. The shell already tracks its own open/close state; wire
   * this to clear the consumer's selection so it doesn't go stale once the
   * Sheet is gone.
   */
  onDetailClose?: () => void;
  /**
   * Close guard: consulted before the detail overlay leaves its current row —
   * Esc, backdrop click, the close button, and a previous / next step.
   * Return (or resolve) `true` to proceed, `false` to keep the overlay on the
   * current row (e.g. after a "discard unsaved changes?" prompt). A rejected
   * promise counts as `false`. While an async guard is pending, further close
   * or step attempts are ignored. Absent = every close proceeds.
   */
  onBeforeDetailClose?: () => boolean | Promise<boolean>;

  emptyStateMessage?: string;
  /** Overrides for the shell's built-in copy (see `ListWithDetailLabels`). */
  labels?: ListWithDetailLabels;
  /**
   * CTA inside the empty / filtered-empty panel (e.g. "Add {entity}") — a
   * composition slot, the same shape as settings-table's empty-state action.
   */
  emptyStateAction?: React.ReactNode;
  filteredEmpty?: boolean;
  sortBy?: string;
  sortDirection?: SortDirection;
  onSortChange?: (sortBy: string, sortDirection: SortDirection) => void;
  /**
   * Body presentation — the A archetype's variant axis, keyed to the row's data
   * shape (see the contract's decision table). Same rows + columns + row
   * interaction; only the rendering differs:
   * - `"table"`: the sortable data table. Dense, multi-column rows.
   * - `"card-grid"`: rows as cards in a responsive grid (identifier as title,
   *   remaining columns as label/value pairs). For browse-y, image/summary-led
   *   lists with 2–3 data columns. Sorting headers are table-only; drive sort
   *   from the toolbar here.
   * - `"action-row"`: full-width stacked rows (identifier + a couple of fields +
   *   chevron) — the mobile / pick-an-item shape for single-data-column rows.
   */
  presentation?: "table" | "card-grid" | "action-row";
  /**
   * A band below the body (hairline top rule), for list-level controls that
   * follow the rows — e.g. a "Load more" row. A composition slot: the band's
   * chrome is fixed here; the slot varies content only.
   */
  footer?: React.ReactNode;
  /**
   * A band pinned above the list body (hairline bottom rule) — e.g. the sum
   * over the listed rows. It sticks below the app header while the rows
   * scroll the page. A composition slot: the chrome is fixed here, the slot
   * varies content only. Absent = no band.
   */
  summary?: React.ReactNode;
  /**
   * Bulk selection — `presentation="table"` only. A leading checkbox column;
   * while at least one shown row is ticked, a bulk band ("{n} selected", the
   * bulk actions, and a clear button) replaces the page's toolbar band. Only
   * shown rows are ever acted on: ids of rows a filter hides are pruned from
   * the selection through `onBulkSelectChange` (not while loading or erroring).
   */
  bulkSelectable?: boolean;
  /** Ticked row ids. Consumer-owned. */
  selectedIds?: string[];
  /** Called when the ticked set changes. Consumer updates `selectedIds`. */
  onBulkSelectChange?: (selectedIds: string[]) => void;
  /** Write actions on the ticked rows, rendered in the bulk band. */
  bulkActions?: React.ReactNode;
  /**
   * Convenience bulk action: a "Delete {n} selected" button in the bulk band,
   * called with the ticked shown rows; the selection clears afterwards.
   */
  onBulkDelete?: (rows: Row[]) => void;
  /**
   * Previous / next buttons in the detail overlay's header bar. They step
   * through `rows` in the order given — the displayed (sorted, filtered)
   * order — by calling `onRowSelect`, and are disabled at the first / last
   * row. The header bar renders even without a `detailTitle`.
   */
  detailStepping?: boolean;
};

/**
 * The page header's back-link slot — `ListWithDetailShell` opts into the
 * back-link header chrome that `PageShellFrameProps` omits (a list page can
 * sit under a parent). Same three props, same names as `detail-overview` and
 * `form-page`.
 */
type ListWithDetailBackLinkProps = Pick<
  PageFrameProps,
  "backHref" | "backLabel" | "renderBackLink"
>;

/**
 * The page (ADR-0008): `title` / `subtitle` / `badges` / `actions` (the create
 * action, export) in the page header — plus the back link when the list sits
 * under a parent; `toolbar` (search, filters — e.g. a `<ListWithDetailToolbar>`)
 * and `count` (the result count) in the frame's toolbar band; the list body
 * inside the page's one surface.
 */
export type ListWithDetailShellProps<Row> = ListWithDetailBackLinkProps & PageShellFrameProps & ListWithDetailBodyProps<Row>;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ListWithDetailShell<Row>({
  title,
  subtitle,
  badges,
  actions,
  backHref,
  backLabel,
  renderBackLink,
  toolbar,
  count,
  viewSwitch,
  filterCount,
  filterSummary,
  onResetFilters,
  filterLabels,
  viewOptions,
  viewOptionsLabel,
  ...body
}: ListWithDetailShellProps<Row>) {
  // Full-bleed archetype (ADR-0007 §1) — only as the page's own surface; the
  // hook yields nothing inside another surface.
  const fullBleed = useFullBleedClass();
  // While shown rows are ticked, the body's bulk band replaces the frame's
  // toolbar band (same derivation the body uses).
  const bulkBand =
    isBulkTable(body) &&
    computeBulkSelection(body.rows, body.getRowId, body.selectedIds ?? [], true).hasBulkSelection;
  const band = bulkBand
    ? {}
    : { toolbar, count, viewSwitch, filterCount, filterSummary, onResetFilters, filterLabels, viewOptions, viewOptionsLabel };
  return (
    <PageFrame
      title={title}
      subtitle={subtitle}
      badges={badges}
      actions={actions}
      backHref={backHref}
      backLabel={backLabel}
      renderBackLink={renderBackLink}
      {...band}
      className={fullBleed}
    >
      <ListWithDetailBody<Row> {...body} />
    </PageFrame>
  );
}

ListWithDetailShell.displayName = "ListWithDetailShell";

/** Bulk selection applies to the table presentation only. */
function isBulkTable<Row>(p: Pick<ListWithDetailBodyProps<Row>, "bulkSelectable" | "presentation">): boolean {
  return p.bulkSelectable === true && (p.presentation ?? "table") === "table";
}

/**
 * The list body without a page frame: the rows in their presentation, the
 * state planes, the footer band, and the detail Sheet. For composing archetypes
 * that render lists inside their own frame (grouped-list's sections) — exported
 * from the archetype barrel.
 */
export function ListWithDetailBody<Row>(
  {
    rows,
    columns,
    getRowId,
    isLoading,
    error,
    onRetry,
    onRowSelect,
    selectedRowId,
    rowActions,
    detail,
    detailTitle,
    detailActions,
    onDetailClose,
    onBeforeDetailClose,
    emptyStateMessage,
    labels,
    emptyStateAction,
    filteredEmpty,
    sortBy,
    sortDirection,
    onSortChange,
    presentation = "table",
    footer,
    summary,
    bulkSelectable,
    selectedIds = EMPTY_IDS,
    onBulkSelectChange,
    bulkActions,
    onBulkDelete,
    detailStepping,
  }: ListWithDetailBodyProps<Row>,
) {
  const L = useLabels();
  const { setOpen: setSheetOpen, leaveDetail, overlayProps } = useDetailOverlay({
    selectedRowId,
    onDetailClose,
    onBeforeDetailClose,
  });

  // Selecting a row opens the sheet. Opened unconditionally: a consumer that
  // only builds `detail` once a row is selected passes it on the next render.
  // A consumer that navigates instead never passes `detail`, so nothing shows.
  const handleRowSelect = React.useCallback(
    (row: Row) => {
      setSheetOpen(true);
      onRowSelect?.(row);
    },
    [onRowSelect],
  );

  // Bulk selection: only shown rows count (visible-only derivation shared with
  // settings-table). Ids a filter hid are pruned from the consumer's state, so
  // its own bulk handlers never see them — skipped while loading/erroring, where
  // `rows` is not the shown set.
  const hasBulk = isBulkTable({ bulkSelectable, presentation });
  const selection = computeBulkSelection(rows, getRowId, selectedIds, hasBulk);
  const pruneTo =
    hasBulk && !isLoading && error == null && selection.visibleSelected.length !== selectedIds.length
      ? selection.visibleSelected
      : null;
  React.useEffect(() => {
    if (pruneTo) onBulkSelectChange?.(pruneTo);
  }, [pruneTo, onBulkSelectChange]);

  const identifierCol = columns.find((c) => c.isIdentifier);
  const bulk = hasBulk
    ? {
        selected: selection.selectedSet,
        allSelected: selection.allSelected,
        someSelected: selection.someSelected,
        onToggleAll: () => onBulkSelectChange?.(selection.allSelected ? [] : selection.allIds),
        onToggleRow: (rowId: string) =>
          onBulkSelectChange?.(
            selection.selectedSet.has(rowId)
              ? selection.visibleSelected.filter((id) => id !== rowId)
              : [...selection.visibleSelected, rowId],
          ),
        selectAllLabel: labels?.selectAll ?? L.selectAll,
        rowLabel: (row: Row) => {
          if (labels?.selectRow !== undefined) return labels.selectRow;
          const name = identifierCol?.cell(row);
          return typeof name === "string" || typeof name === "number" ? L.selectRowNamed(name) : L.selectRow;
        },
      }
    : undefined;

  const bulkBand = selection.hasBulkSelection ? (
    <BandChrome slot="list-bulk-band">
      <ToolbarBand
        count={(labels?.selectedCount ?? L.selectedCount)(selection.visibleSelected.length)}
        trailing={
          <>
            {
              resolveBulkActions({
                L,
                selection,
                rows,
                getRowId,
                labels,
                bulkActions,
                onBulkDelete,
                onBulkSelectChange,
              }).node
            }
            <Button variant="ghost" onClick={() => onBulkSelectChange?.([])}>
              {labels?.clearSelection ?? L.clearSelection}
            </Button>
          </>
        }
      />
    </BandChrome>
  ) : null;

  // Detail stepping walks `rows` as given — the shell never re-sorts, so this
  // is the displayed order. Disabled at either end, or when the selected row
  // is not shown.
  const selectedIndex = detailStepping ? rows.findIndex((r) => getRowId(r) === selectedRowId) : -1;
  const stepTo = (delta: number) => {
    const target = selectedIndex < 0 ? undefined : rows[selectedIndex + delta];
    return target !== undefined && onRowSelect ? () => leaveDetail(() => handleRowSelect(target)) : undefined;
  };
  const prev = stepTo(-1);
  const next = stepTo(1);
  const stepper = detailStepping ? (
    <div data-slot="detail-stepper" className="flex shrink-0 items-center gap-1">
      <Button variant="outline" size="icon" aria-label={labels?.previous ?? L.previous} disabled={!prev} onClick={prev}>
        <ChevronUp className="h-4 w-4" />
      </Button>
      <Button variant="outline" size="icon" aria-label={labels?.next ?? L.next} disabled={!next} onClick={next}>
        <ChevronDown className="h-4 w-4" />
      </Button>
    </div>
  ) : null;

  // Determine body content
  const listState = resolveListState({ isLoading, error, isEmpty: rows.length === 0 });
  const showTable = listState === "content";

  // "filtered-empty" is list-with-detail's own sub-mode of the shared "empty"
  // phase — a thin wrapper the helper doesn't need to know about.
  const showFilteredEmpty = listState === "empty" && filteredEmpty === true;
  const emptyStateMode: ListEmptyMode = showFilteredEmpty
    ? "filtered-empty"
    : listState === "loading" || listState === "error"
      ? listState
      : "empty";

  const presentationProps = {
    rows,
    columns,
    getRowId,
    selectedRowId,
    rowActions,
    rowActionsLabel: labels?.rowActions,
    // Forward undefined (not the always-defined handleRowSelect wrapper) when
    // the consumer didn't pass onRowSelect, so presentations correctly treat
    // rows as non-interactive rather than always-clickable.
    onRowSelect: onRowSelect !== undefined ? handleRowSelect : undefined,
  };

  const bodyContent = !showTable ? (
    <ListWithDetailEmptyState
      mode={emptyStateMode}
      message={emptyStateMessage}
      labels={labels}
      error={error}
      onRetry={onRetry}
      action={emptyStateAction}
    />
  ) : presentation === "card-grid" ? (
    <CardGridBody {...presentationProps} />
  ) : presentation === "action-row" ? (
    <ActionRowBody {...presentationProps} />
  ) : (
    <TableBody
      {...presentationProps}
      sortBy={sortBy}
      sortDirection={sortDirection}
      onSortChange={onSortChange}
      bulk={bulk}
    />
  );

  // Detail panel: the shared detail overlay (`./DetailOverlay`), on every width.
  const detailPanel =
    detail !== undefined ? (
      <DetailOverlay
        {...overlayProps}
        detail={detail}
        detailTitle={detailTitle}
        detailActions={detailActions}
        stepper={stepper}
        closeLabel={labels?.close}
      />
    ) : null;

  return (
    <>
      {bulkBand}
      {summary != null && summary !== false && (
        // Sticky below the app header: `--db-sticky-top` is the header slot's
        // height, published by layout/AppShell.tsx. A sibling of the
        // scrollers, which would otherwise capture the stickiness.
        <div
          data-slot="list-summary"
          className="sticky top-[var(--db-sticky-top,0px)] z-10 border-b bg-surface-raised px-4 py-3"
        >
          {summary}
        </div>
      )}
      <div className="relative overflow-x-auto">{bodyContent}</div>
      {footer !== undefined && <div className="border-t px-4 py-3">{footer}</div>}
      {detailPanel}
    </>
  );
}

ListWithDetailBody.displayName = "ListWithDetailBody";
