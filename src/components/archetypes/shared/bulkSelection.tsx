"use client";
import * as React from "react";
import { Button } from "../../ui/button";
import type { BaselineLabels } from "../../../lib/labels";

/**
 * The bulk-selection derivation shared by every archetype with a checkbox column
 * (settings-table, list-with-detail): one visible-only selection, one count caption,
 * one bulk-actions node — so the shells cannot disagree on what is selected.
 */

/** The built-in bulk copy a shell's `labels` may override. */
export type BulkLabels = {
  selectedCount?: (count: number) => string;
  deleteSelected?: (count: number) => string;
};

/**
 * The selection state both the body (select-all + row checkboxes + bulk band) and the shell
 * (the "{n} selected" count, the bulk-write actions) derive from. Pure over (rows, getRowId,
 * selectedIds, bulkSelectable) — the same inputs feed both, so the body's checkboxes, the band
 * actions, and the frame's count can never disagree about how many rows are selected and
 * visible.
 */
export type BulkSelection = {
  selectedSet: ReadonlySet<string>;
  allIds: string[];
  visibleSelected: string[];
  allSelected: boolean;
  hasBulkSelection: boolean;
  someSelected: boolean;
};

export function computeBulkSelection<Row>(
  rows: Row[],
  getRowId: (row: Row) => string,
  selectedIds: string[],
  bulkSelectable: boolean,
): BulkSelection {
  const selectedSet = new Set(selectedIds);
  const allIds = rows.map(getRowId);
  // On every bulk path, only the ids of the rows currently shown are acted on: the caption, the
  // bulk actions, and the select-all checkbox all operate on the visible set, never on the raw
  // `selectedIds`. When a filter hides a ticked row its id stays in the consumer's state but
  // drops out of `visibleSelected` — the selection outlives the filter in the consumer, the UI
  // never acts on the hidden part.
  const visibleSelected = allIds.filter((id) => selectedSet.has(id));
  const hasBulkSelection = bulkSelectable && visibleSelected.length > 0;
  const allSelected =
    bulkSelectable && allIds.length > 0 && visibleSelected.length === allIds.length;
  const someSelected = hasBulkSelection && !allSelected;
  return { selectedSet, allIds, visibleSelected, allSelected, hasBulkSelection, someSelected };
}

/**
 * The checkbox column's toggles. Both report the visible ticked ids only, so an id a filter
 * hides never travels with a toggle.
 */
export function bulkToggles(
  { selectedSet, allIds, visibleSelected, allSelected }: BulkSelection,
  onBulkSelectChange?: (selectedIds: string[]) => void,
): { onToggleAll: () => void; onToggleRow: (rowId: string) => void } {
  return {
    onToggleAll: () => onBulkSelectChange?.(allSelected ? [] : allIds),
    onToggleRow: (rowId) =>
      onBulkSelectChange?.(
        selectedSet.has(rowId) ? visibleSelected.filter((id) => id !== rowId) : [...visibleSelected, rowId],
      ),
  };
}

/**
 * A row checkbox's accessible name: the consumer's `selectRow`, else "Select {name}" from a text
 * identifier cell or `getRowLabel`, else the flat "Select row".
 */
export function resolveRowSelectLabel<Row>({
  L,
  row,
  identifierCol,
  getRowLabel,
  selectRow,
}: {
  L: BaselineLabels;
  row: Row;
  identifierCol?: { cell: (row: Row) => React.ReactNode };
  getRowLabel?: (row: Row) => string | undefined;
  selectRow?: string | ((row: Row) => string);
}): string {
  if (selectRow !== undefined) return typeof selectRow === "function" ? selectRow(row) : selectRow;
  const cell = identifierCol?.cell(row);
  if (typeof cell === "string" || typeof cell === "number") return L.selectRowNamed(cell);
  const name = getRowLabel?.(row);
  return name ? L.selectRowNamed(name) : L.selectRow;
}

/**
 * The count caption: "{n} selected" while a visible row is selected AND a bulk action exists
 * (a selection with no bulk action is visually indistinguishable from "no selection"),
 * otherwise "{n} {rowLabel}" — or `undefined` when no `rowLabel` is set. One derivation the
 * body's band and the shell's `PageFrame` `count` slot both route through, over the caller's
 * own `computeBulkSelection` result — so the caption's selection is byte-identical to the
 * caller's checkboxes/bulk actions.
 */
export function resolveCountLabel<Row>({
  L,
  rows,
  selection,
  rowLabel,
  labels,
  bulkActions,
  onBulkDelete,
}: {
  L: BaselineLabels;
  rows: Row[];
  selection: BulkSelection;
  rowLabel?: string | ((count: number) => string);
  labels?: BulkLabels;
  bulkActions?: React.ReactNode;
  onBulkDelete?: (rows: Row[]) => void;
}): string | undefined {
  const { visibleSelected, hasBulkSelection } = selection;
  const showBulkActions = hasBulkSelection && (Boolean(bulkActions) || onBulkDelete != null);
  if (showBulkActions) {
    return (labels?.selectedCount ?? L.selectedCount)(
      visibleSelected.length,
    );
  }
  if (rowLabel !== undefined) {
    return `${rows.length} ${typeof rowLabel === "function" ? rowLabel(rows.length) : rowLabel}`;
  }
  return undefined;
}

/**
 * The bulk-write actions for a selection — the consumer's `bulkActions` plus the convenience
 * "Delete N selected" button (built-in copy from `labels.deleteSelected`, selection cleared
 * after the callback) — shown while a visible row is selected and a bulk action exists. One
 * node the body's band and the shell's header `actions` both route through, so both read the
 * same "{N} selected" count and clear identically.
 */
export function resolveBulkActions<Row>({
  L,
  selection,
  rows,
  getRowId,
  labels,
  bulkActions,
  onBulkDelete,
  onBulkSelectChange,
}: {
  L: BaselineLabels;
  selection: BulkSelection;
  rows: Row[];
  getRowId: (row: Row) => string;
  labels?: BulkLabels;
  bulkActions?: React.ReactNode;
  onBulkDelete?: (rows: Row[]) => void;
  onBulkSelectChange?: (selectedIds: string[]) => void;
}): { show: boolean; node: React.ReactNode } {
  const show = selection.hasBulkSelection && (Boolean(bulkActions) || onBulkDelete != null);
  if (!show) return { show: false, node: null };
  const deleteSelected = labels?.deleteSelected ?? L.deleteSelected;
  const handleBulkDelete = () => {
    if (!onBulkDelete) return;
    const selectedRows = rows.filter((row) => selection.selectedSet.has(getRowId(row)));
    onBulkDelete(selectedRows);
    onBulkSelectChange?.([]);
  };
  return {
    show: true,
    node: (
      <>
        {bulkActions}
        {onBulkDelete != null && (
          <Button variant="destructive" onClick={handleBulkDelete}>
            {deleteSelected(selection.visibleSelected.length)}
          </Button>
        )}
      </>
    ),
  };
}

