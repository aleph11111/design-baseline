"use client";
import * as React from "react";
// The section is not a page, so it composes the frameless list body, never
// the page shell.
import {
  ListWithDetailBody,
  type ListColumn,
  type RowAction,
  type SortDirection,
} from "../list-with-detail";
import { SectionCard } from "../../layout/SectionCard";
import { Badge } from "../../ui/badge";
import { GroupedListDetailContext } from "./GroupedListShell";

export type GroupedListSectionProps<Row> = {
  /** Section title rendered in the group's ruled title bar. */
  title?: React.ReactNode;
  /** Optional description line under the title (`text-sm text-muted-foreground`). */
  description?: React.ReactNode;
  /**
   * Right-aligned controls in the group's ruled title bar (a status
   * `<Badge>`, a sync chip, a small count-annotated badge). When provided,
   * they replace the default row-count badge — one right-aligned treatment
   * per bar, not a bespoke override of the bar itself.
   */
  actions?: React.ReactNode;

  // Inner-shell delegation (Archetype A)
  rows: Row[];
  columns: ListColumn<Row>[];
  getRowId: (row: Row) => string;
  onRowSelect?: (row: Row) => void;
  selectedRowId?: string | null;
  rowActions?: RowAction<Row>[];
  emptyStateMessage?: string;
  filteredEmpty?: boolean;
  sortBy?: string;
  sortDirection?: SortDirection;
  onSortChange?: (sortBy: string, sortDirection: SortDirection) => void;

  className?: string;
};

/**
 * One group within a grouped-list page: a `<SectionCard>` whose ruled overline
 * title bar (with a row-count badge) sits over the group's table, rendered
 * flush. The shell's stack body puts it directly on the canvas, so it is an
 * un-nested raised card carrying the border (ADR-0015). Multiple sections share the same `Row` type.
 */
export function GroupedListSection<Row>({
  title,
  description,
  actions,
  rows,
  columns,
  getRowId,
  onRowSelect,
  selectedRowId,
  rowActions,
  emptyStateMessage,
  filteredEmpty,
  sortBy,
  sortDirection,
  onSortChange,
  className,
}: GroupedListSectionProps<Row>): React.ReactElement {
  // The shell's page-level selection: highlighted in whichever section holds
  // the row; a row click also opens the shell's one detail overlay.
  const page = React.useContext(GroupedListDetailContext);
  const openDetail = page?.openDetail;
  const handleRowSelect = React.useMemo(
    () =>
      onRowSelect && openDetail
        ? (row: Row) => {
            openDetail();
            onRowSelect(row);
          }
        : onRowSelect,
    [onRowSelect, openDetail],
  );
  return (
    <SectionCard
      title={title}
      description={description}
      actions={actions ?? <Badge variant="secondary">{rows.length}</Badge>}
      flush
      className={className}
    >
      <ListWithDetailBody<Row>
        rows={rows}
        columns={columns}
        getRowId={getRowId}
        onRowSelect={handleRowSelect}
        selectedRowId={selectedRowId ?? page?.selectedRowId}
        rowActions={rowActions}
        emptyStateMessage={emptyStateMessage}
        filteredEmpty={filteredEmpty}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={onSortChange}
      />
    </SectionCard>
  );
}

GroupedListSection.displayName = "GroupedListSection";
