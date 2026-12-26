import { getInteractiveRowProps } from "../../shared";
import type { RowAction } from "../../shared";
import type { ListColumn } from "../ListWithDetailShell";

/** What every list presentation takes. */
export type RowPresentationProps<Row> = {
  rows: Row[];
  columns: ListColumn<Row>[];
  getRowId: (row: Row) => string;
  selectedRowId?: string | null;
  rowActions?: RowAction<Row>[];
  /** Accessible name of each row's `⋯` trigger (`labels.rowActions`). */
  rowActionsLabel?: string;
  onRowSelect?: (row: Row) => void;
};

/**
 * What the presentations without a table share: the identifier column apart from the others, and
 * per row the selected state plus the props that make the whole row one button.
 */
export function presentRows<Row>({
  columns,
  getRowId,
  selectedRowId,
  rowActions,
  onRowSelect,
}: RowPresentationProps<Row>) {
  const idCol = columns.find((c) => c.isIdentifier === true) ?? columns[0];
  return {
    actions: rowActions?.length ? rowActions : undefined,
    clickable: onRowSelect !== undefined,
    idCol,
    otherColumns: columns.filter((c) => c !== idCol),
    rowState: (row: Row) => {
      const isSelected = selectedRowId === getRowId(row);
      const activate = onRowSelect ? () => onRowSelect(row) : undefined;
      return {
        isSelected,
        rowProps: {
          "data-state": isSelected ? "selected" : undefined,
          "aria-pressed": activate ? isSelected : undefined,
          onClick: activate,
          ...getInteractiveRowProps(activate),
        },
      };
    },
  };
}
