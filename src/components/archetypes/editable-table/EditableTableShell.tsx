"use client";
import * as React from "react";
import { Undo2 } from "lucide-react";
import { Button } from "../../ui/button";
import { CellInput } from "../../ui/cell-input";
import { Checkbox } from "../../ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { PageFrame, type PageFrameProps, type PageShellFrameProps } from "../../layout/PageFrame";
import { BandChrome, ToolbarBand } from "../../layout/ToolbarBand";
import { useCompactDensity } from "../../ui/toolbar-band";
import { useFullBleedClass } from "../../layout/surface";
import { useLabels } from "../../../lib/labels";
import { cn } from "../../../lib/utils";
import {
  alignClass,
  computeBulkSelection,
  hideBelowClass,
  identifierCell,
  resolveListState,
  type TableColumn,
} from "../shared";
import { DetailOverlay, useDetailOverlay } from "../list-with-detail/DetailOverlay";
import { ListWithDetailEmptyState } from "../list-with-detail/ListWithDetailEmptyState";
import type { HeaderActions } from "../../layout/HeaderActions";
import { parseClipboardGrid, type CellChange, type CellDrafts } from "./drafts";

/** An editable cell. Its text, error and changed state come from the shell's `drafts`. */
export type CellEdit<Row> = {
  /** Accessible name, naming the row and the column ("Price of Home Alone"). */
  label: (row: Row) => string;
  /** This row's cell is read-only and renders the column's `cell`. */
  disabled?: (row: Row) => boolean;
  /** Shown while the cell is empty, e.g. the value that applies then. */
  placeholder?: (row: Row) => string | undefined;
  /** Keyboard on touch devices. Default `"decimal"`. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
};

export type EditableColumn<Row> = TableColumn<Row> & {
  width?: string | number;
  edit?: CellEdit<Row>;
};

type EditableTableBackLinkProps = Pick<PageFrameProps, "backHref" | "backLabel" | "renderBackLink">;

export type EditableTableShellProps<Row> = EditableTableBackLinkProps &
  PageShellFrameProps & {
    rows: Row[];
    columns: EditableColumn<Row>[];
    getRowId: (row: Row) => string;
    /** The open edits, from `useCellDrafts`. */
    drafts: CellDrafts;
    /** Save every open change in one go. Drop the saved ones with `drafts.discard(changes)`. */
    onSave: (changes: CellChange[]) => void;
    isSaving?: boolean;

    isLoading?: boolean;
    error?: unknown;
    onRetry?: () => void;
    emptyStateMessage?: string;
    emptyStateAction?: React.ReactNode;
    filteredEmpty?: boolean;
    /** A band pinned above the rows, e.g. a rule that applies to all of them. */
    summary?: React.ReactNode;

    /** Ticked row ids. Passing `onBulkSelectChange` turns the checkbox column on. */
    selectedIds?: string[];
    onBulkSelectChange?: (selectedIds: string[]) => void;
    /** Actions on the ticked rows. Value changes go through `drafts.apply`, so undo covers them. */
    bulkActions?: React.ReactNode;

    /** The identifier cell opens the row's detail overlay. */
    onRowSelect?: (row: Row) => void;
    selectedRowId?: string | null;
    detail?: React.ReactNode;
    detailTitle?: React.ReactNode;
    detailActions?: HeaderActions;
    onDetailClose?: () => void;
    onBeforeDetailClose?: () => boolean | Promise<boolean>;
  };

const NO_IDS: string[] = [];

/**
 * EditableTableShell — the editable-table (Et) page (docs/archetypes/editable-table.md): many rows of
 * one kind whose few key values are corrected in place, in bulk, and saved together.
 */
export function EditableTableShell<Row>({
  rows,
  columns,
  getRowId,
  drafts,
  onSave,
  isSaving = false,
  isLoading,
  error,
  onRetry,
  emptyStateMessage,
  emptyStateAction,
  filteredEmpty,
  summary,
  selectedIds = NO_IDS,
  onBulkSelectChange,
  bulkActions,
  onRowSelect,
  selectedRowId,
  detail,
  detailTitle,
  detailActions,
  onDetailClose,
  onBeforeDetailClose,
  title,
  subtitle,
  badges,
  actions,
  backHref,
  backLabel,
  renderBackLink,
  ...band
}: EditableTableShellProps<Row>) {
  const L = useLabels();
  const fullBleed = useFullBleedClass();
  const compact = useCompactDensity();
  const tableRef = React.useRef<HTMLTableElement>(null);
  // The paste result holds only for the drafts that paste produced; any later edit retires it.
  const [pasted, setPasted] = React.useState<{ text: string; revision: number } | null>(null);
  const notice = pasted?.revision === drafts.revision ? pasted.text : null;
  const { setOpen, overlayProps } = useDetailOverlay({
    selectedRowId,
    onDetailClose,
    onBeforeDetailClose,
  });

  const changeCount = drafts.changes.length;
  const dirty = changeCount > 0;

  // Leaving the site with open changes asks first; in-app navigation is the page's guard.
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // ── Selection: only shown rows count; ids a filter hides are pruned ──────
  const hasBulk = onBulkSelectChange !== undefined;
  const selection = computeBulkSelection(rows, getRowId, selectedIds, hasBulk);
  const pruneTo =
    hasBulk && !isLoading && error == null && selection.visibleSelected.length !== selectedIds.length
      ? selection.visibleSelected
      : null;
  React.useEffect(() => {
    if (pruneTo) onBulkSelectChange?.(pruneTo);
  }, [pruneTo, onBulkSelectChange]);
  const anchor = React.useRef<string | null>(null);
  const shift = React.useRef(false);
  const toggleRow = (rowId: string) => {
    const ids = rows.map(getRowId);
    const next = new Set(selection.visibleSelected);
    const on = !next.has(rowId);
    const from = shift.current && anchor.current !== null ? ids.indexOf(anchor.current) : -1;
    const to = ids.indexOf(rowId);
    const range = from < 0 ? [rowId] : ids.slice(Math.min(from, to), Math.max(from, to) + 1);
    for (const id of range) {
      if (on) next.add(id);
      else next.delete(id);
    }
    anchor.current = rowId;
    onBulkSelectChange?.([...next]);
  };

  // ── Editing ──────────────────────────────────────────────────────────────
  const editable = columns.filter((c) => c.edit !== undefined);
  const inputAt = (row: number, columnKey: string) =>
    Array.from(tableRef.current?.querySelectorAll<HTMLInputElement>(`input[data-cell-row="${row}"]`) ?? []).find(
      (el) => el.dataset.cellColumn === columnKey,
    );
  const moveTo = (row: number, columnKey: string, step: 1 | -1) => {
    // Read-only cells of the column are skipped.
    for (let i = row + step; i >= 0 && i < rows.length; i += step) {
      const input = inputAt(i, columnKey);
      if (input) return input.focus();
    }
  };
  const onCellKeyDown = (e: React.KeyboardEvent, row: number, rowId: string, columnKey: string) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveTo(row, columnKey, e.key === "ArrowUp" || (e.key === "Enter" && e.shiftKey) ? -1 : 1);
    } else if (e.key === "Escape" && drafts.isDirty(rowId, columnKey)) {
      e.preventDefault();
      drafts.apply([{ rowId, columnKey, text: drafts.stored(rowId, columnKey) }]);
    } else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey) && !e.shiftKey && drafts.canUndo) {
      e.preventDefault();
      drafts.undo();
    }
  };
  const onCellPaste = (e: React.ClipboardEvent, row: number, columnKey: string) => {
    const grid = parseClipboardGrid(e.clipboardData.getData("text"));
    if (grid.length === 1 && grid[0]!.length === 1) return; // one value: the input handles it
    e.preventDefault();
    const firstColumn = editable.findIndex((c) => c.key === columnKey);
    const changes: CellChange[] = [];
    let dropped = 0;
    grid.forEach((cells, dr) =>
      cells.forEach((text, dc) => {
        const target = rows[row + dr];
        const column = editable[firstColumn + dc];
        if (target === undefined || column === undefined || column.edit!.disabled?.(target)) dropped++;
        else changes.push({ rowId: getRowId(target), columnKey: column.key, text });
      }),
    );
    drafts.apply(changes);
    setPasted({
      text: L.cellsPasted(changes.length, dropped),
      revision: drafts.revision + (changes.length > 0 ? 1 : 0),
    });
  };

  // ── Bands ────────────────────────────────────────────────────────────────
  const bulkBand = selection.hasBulkSelection;
  const phase = resolveListState({ isLoading, error, isEmpty: rows.length === 0 });

  return (
    <PageFrame
      title={title}
      subtitle={subtitle}
      badges={badges}
      actions={actions}
      backHref={backHref}
      backLabel={backLabel}
      renderBackLink={renderBackLink}
      {...(bulkBand ? {} : band)}
      className={fullBleed}
    >
      {bulkBand && (
        // Pinned below the app header (`--db-sticky-top`), so a range ticked far down the rows can be
        // changed without scrolling back.
        <div
          inert={isSaving}
          className={cn(
            "sticky top-[var(--db-sticky-top,0px)] z-10 rounded-t-surface bg-surface-raised",
            isSaving && "[&>*]:opacity-50",
          )}
        >
          <BandChrome slot="table-bulk-band">
            <ToolbarBand
            count={L.selectedCount(selection.visibleSelected.length)}
            trailing={
              <>
                {bulkActions}
                <Button variant="ghost" onClick={() => onBulkSelectChange?.([])}>
                  {L.clearSelection}
                </Button>
              </>
            }
            />
          </BandChrome>
        </div>
      )}
      {summary != null && summary !== false && (
        <div data-slot="table-summary" className="border-b px-4 py-3">
          {summary}
        </div>
      )}

      {phase !== "content" ? (
        <ListWithDetailEmptyState
          mode={phase === "empty" && filteredEmpty ? "filtered-empty" : phase}
          message={emptyStateMessage}
          error={error}
          onRetry={onRetry}
          action={emptyStateAction}
        />
      ) : (
        <div className="@container">
          <Table ref={tableRef}>
            <TableHeader>
              <TableRow>
                {hasBulk && (
                  <TableHead className="w-10">
                    <Checkbox
                      checked={selection.allSelected ? true : selection.someSelected ? "indeterminate" : false}
                      onCheckedChange={() =>
                        onBulkSelectChange(selection.allSelected ? [] : selection.allIds)
                      }
                      aria-label={L.selectAll}
                    />
                  </TableHead>
                )}
                {columns.map((col) => (
                  <TableHead
                    key={col.key}
                    style={col.width !== undefined ? { width: col.width } : undefined}
                    className={cn(alignClass(col.align), hideBelowClass(col))}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => {
                const rowId = getRowId(row);
                const ticked = selection.selectedSet.has(rowId);
                return (
                  <TableRow
                    key={rowId}
                    data-state={ticked || selectedRowId === rowId ? "selected" : undefined}
                  >
                    {hasBulk && (
                      <TableCell className="w-10">
                        <Checkbox
                          checked={ticked}
                          onClickCapture={(e) => {
                            shift.current = e.shiftKey;
                          }}
                          onCheckedChange={() => toggleRow(rowId)}
                          aria-label={L.selectRow}
                        />
                      </TableCell>
                    )}
                    {columns.map((col) => {
                      if (col.edit && !col.edit.disabled?.(row)) {
                        const problem = drafts.error(rowId, col.key);
                        return (
                          <TableCell key={col.key} className={cn("py-1", hideBelowClass(col))}>
                            <CellInput
                              data-cell-row={index}
                              data-cell-column={col.key}
                              inputMode={col.edit.inputMode ?? "decimal"}
                              autoComplete="off"
                              aria-label={col.edit.label(row)}
                              aria-invalid={problem !== undefined || undefined}
                              title={problem}
                              placeholder={col.edit.placeholder?.(row)}
                              value={drafts.text(rowId, col.key)}
                              disabled={isSaving}
                              onChange={(e) =>
                                drafts.apply([{ rowId, columnKey: col.key, text: e.target.value }], {
                                  typing: true,
                                })
                              }
                              onFocus={(e) => e.currentTarget.select()}
                              onKeyDown={(e) => onCellKeyDown(e, index, rowId, col.key)}
                              onPaste={(e) => onCellPaste(e, index, col.key)}
                              className={cn(
                                "min-w-24 border border-input bg-background py-1.5",
                                // Touch: a 44pt field, and 16px text so iOS does not zoom in on focus.
                                !compact && "min-h-11 text-base",
                                alignClass(col.align),
                                drafts.isDirty(rowId, col.key) && "border-primary bg-primary/10 font-medium",
                                problem !== undefined && "border-destructive bg-destructive/10",
                              )}
                            />
                          </TableCell>
                        );
                      }
                      const activate =
                        col.isIdentifier === true && onRowSelect !== undefined
                          ? () => {
                              setOpen(true);
                              onRowSelect(row);
                            }
                          : undefined;
                      const cellProps = activate ? identifierCell(col, activate, row) : null;
                      return (
                        <TableCell
                          key={col.key}
                          {...cellProps}
                          className={cn(alignClass(col.align), hideBelowClass(col), cellProps?.className)}
                        >
                          {col.cell(row)}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pinned to the lower edge while something is unsaved, however far the rows scroll. An app whose
          scroll container has a bottom padding publishes it as a negative `--db-sticky-bottom`. */}
      {dirty && (
        <div
          data-slot="table-save-bar"
          className="sticky bottom-[var(--db-sticky-bottom,0px)] z-10 flex flex-wrap items-center gap-2 rounded-b-surface border-t bg-surface-raised px-4 py-3"
        >
          <span className="mr-auto text-sm font-medium">
            {L.changedCells(changeCount)}
            {drafts.invalidCount > 0 && (
              <span className="text-destructive">{` · ${L.invalidCells(drafts.invalidCount)}`}</span>
            )}
            {notice !== null && (
              <span aria-hidden className="font-normal text-muted-foreground">{` · ${notice}`}</span>
            )}
          </span>
          <Button variant="ghost" onClick={drafts.undo} disabled={!drafts.canUndo || isSaving}>
            <Undo2 />
            {L.undo}
          </Button>
          <Button variant="outline" onClick={() => drafts.discard()} disabled={isSaving}>
            {L.discardChanges}
          </Button>
          <Button
            onClick={() => onSave(drafts.changes)}
            disabled={isSaving || drafts.invalidCount > 0}
          >
            {isSaving ? L.saving : L.save}
          </Button>
        </div>
      )}
      <div role="status" className="sr-only">
        {notice}
      </div>
      {detail !== undefined && (
        <DetailOverlay
          {...overlayProps}
          detail={detail}
          detailTitle={detailTitle}
          detailActions={detailActions}
          stepper={null}
        />
      )}
    </PageFrame>
  );
}

EditableTableShell.displayName = "EditableTableShell";
