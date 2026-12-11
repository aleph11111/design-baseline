import * as React from "react";
import { cn } from "../../../lib/utils";
import { COL_HEADER_CLASS } from "../../layout/overline";
import { ScrollCue } from "./ScrollCue";

/**
 * The shared figure-table signature — the hairline-divided line-item table
 * behind the report (R) and statement-with-filters (F) archetypes. The two
 * once shipped their own copies of this grid: the same column-header
 * label rung, the same `divide-y divide-border/70` body, the same mono tabular
 * figure cells with the terminal column promoted. `FigureTable`/`FigureRow`
 * own that signature once so a single edit to the header treatment or the
 * figure-cell recipe lands in both archetypes.
 *
 * The column grid is the one parameter the archetypes still own: the report
 * passes its fixed four-column template (`1fr_3rem_5.5rem_6rem`), the
 * statement passes its derived N-column form from the static `STMT` grid map
 * below — every emitted class is a static string, so the full set is visible
 * to the Tailwind scanner (the statement's old runtime `repeat(N,5.5rem)`
 * concatenation is gone).
 */

/**
 * The statement column grid as a static template per numeric column count
 * (1–13: up to twelve months plus a year column). Label column first, at
 * about a quarter of the table (`max(7rem,25%)`, capped at `40cqw` so a phone
 * still shows figures beside the pinned label; it grows into any leftover
 * width, so a short statement keeps a fluid label), then numeric columns
 * between `3.75rem` and `8rem`. Past six columns the gap steps down so twelve
 * months fit a laptop-width (1512px) table. `min-w` is the width where the quarter-wide
 * label and the numeric floors still fit; below it the enclosing `FigureTable`
 * scrolls horizontally instead of dropping a figure.
 *
 * The label cell is pinned (`sticky left-0`) and takes the row's background
 * (`bg-inherit`), so every row must carry an OPAQUE background — the grid's
 * own `bg-card` is the default (the header row keeps it; a statement row
 * replaces it with its tier tint). Keyed by count so every class is a static
 * string the Tailwind scanner sees.
 */
const STMT_GRID: Record<number, string> = {
  1: "grid min-w-[11.5rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  2: "grid min-w-[16rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  3: "grid min-w-[20.5rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  4: "grid min-w-[25rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  5: "grid min-w-[30rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  6: "grid min-w-[36rem] gap-x-3 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  7: "grid min-w-[39.75rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  8: "grid min-w-[45.5rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  9: "grid min-w-[51rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  10: "grid min-w-[56.75rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  11: "grid min-w-[62.5rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  12: "grid min-w-[68rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
  13: "grid min-w-[73.75rem] gap-x-2 grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)_minmax(3.75rem,8rem)] bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit",
};

/**
 * The grid-template class for a statement table with `count` numeric columns
 * (1–13). Static lookup — throws past the table's realistic column count
 * rather than emitting an un-scanner-visible runtime class.
 */
export function statementGridClass(count: number): string {
  const grid = STMT_GRID[count];
  if (!grid) {
    throw new Error(
      `FigureTable: no static grid template for ${count} numeric columns (supported: 1–13)`,
    );
  }
  return grid;
}

export type FigureTableProps = {
  /**
   * The column grid template (static Tailwind class string) shared by the
   * header row and every data row. Report: its fixed four-column form.
   * Statement: `statementGridClass(count)` for its derived N-column form.
   */
  grid: string;
  /**
   * Column header labels, label column first. The header row is rendered
   * automatically from this.
   */
  columns: readonly React.ReactNode[];
  /**
   * Per-header-cell alignment (index-aligned with `columns`): `"left"`
   * (default for the label column), `"center"`, or `"right"`. Numeric
   * columns default to `"right"` unless overridden — the report's canonical
   * set centers `qty` and right-aligns `unit`/`sum`.
   */
  headerAlign?: readonly ("left" | "center" | "right")[];
  /** Per-header-cell class (index-aligned with `columns`) — the statement's highlighted-column tint. */
  headerCellClassNames?: readonly (string | undefined)[];
  /** `FigureRow` / row-wrapper children. */
  children: React.ReactNode;
  className?: string;
};

/**
 * FigureTable — the hairline-divided figure table. Owns the `COL_HEADER_CLASS`
 * column-header row (the 12px label rung) and the
 * `divide-y divide-border/70` row body with the bottom hairline, so the table
 * signature never drifts between archetypes. Rows share the `grid` template.
 */
export function FigureTable({
  grid,
  columns,
  headerAlign,
  headerCellClassNames,
  children,
  className,
}: FigureTableProps): React.ReactElement {
  const headerCellClass = (i: number): string => {
    const a = headerAlign?.[i];
    if (a === "center") return "text-center";
    if (a === "right" || (i > 0 && a !== "left")) return "text-right";
    return "";
  };
  return (
    <ScrollCue className={className}>
      <div data-slot="figure-table-header" className={cn(grid, "border-b border-border py-2", COL_HEADER_CLASS)}>
        {columns.map((col, i) => (
          <div key={i} className={cn(headerCellClass(i), headerCellClassNames?.[i])}>
            {col}
          </div>
        ))}
      </div>
      <div className="divide-y divide-border/70">{children}</div>
    </ScrollCue>
  );
}

FigureTable.displayName = "FigureTable";

export type FigureRowProps = {
  /** The column grid template — the same one the enclosing `<FigureTable>`. */
  grid: string;
  /** The row's label / name cell. Stays sans by default. */
  label: React.ReactNode;
  /** Label-cell class overrides (indentation tiers, borders, truncation). */
  labelClassName?: string;
  /**
   * Value cells, one per numeric column. Pre-formatted by the caller.
   * `text-right text-[13px] tabular-nums text-muted-foreground`,
   * with the terminal cell promoted to `text-foreground` (figures stay regular
   * weight, ADR-0009).
   */
  cells: React.ReactNode[];
  /**
   * Per-cell emphasis (index-aligned with `cells`): `"strong"` renders
   * `text-foreground` — the totals-row treatment (colour, not weight; ADR-0009). The terminal
   * cell is emphasized by default.
   */
  emphasis?: Array<Readonly<"default" | "strong">>;
  /**
   * Per-cell horizontal alignment (index-aligned with `cells`); the default
   * is right. The report's `qty` column is centered this way.
   */
  cellAlign?: readonly ("left" | "center" | "right")[];
  /**
   * Class applied to every figure cell after the colour recipe — the one way a
   * row on a dark fill (the statement's grand-total row) recolours its figures.
   */
  cellClassName?: string;
  /** Per-cell class (index-aligned with `cells`), applied after `cellClassName` — the statement's highlighted-column tint. */
  cellClassNames?: readonly (string | undefined)[];
  /** Row class overrides (padding, background tint). */
  className?: string;
};

/**
 * FigureRow — one hairline-divided row in a `<FigureTable>`. Figure cells
 * compose the shared mono-tabular treatment with terminal-cell promotion;
 * the label cell keeps sans, its indentation/identity composed via
 * `labelClassName`.
 */
export function FigureRow({
  grid,
  label,
  labelClassName,
  cells,
  emphasis,
  cellAlign,
  cellClassName,
  cellClassNames,
  className,
}: FigureRowProps): React.ReactElement {
  const count = cells.length;
  const alignClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  } as const;
  return (
    <div className={cn(grid, "py-2.5", className)}>
      <div className={cn("min-w-0", labelClassName)}>{label}</div>
      {cells.map((cell, i) => (
        <div
          key={i}
          className={cn(
            "text-right text-[13px] tabular-nums text-muted-foreground",
            cellAlign?.[i] && alignClass[cellAlign[i]],
            (emphasis?.[i] === "strong" || i === count - 1) && "text-foreground",
            cellClassName,
            cellClassNames?.[i],
          )}
        >
          {cell}
        </div>
      ))}
    </div>
  );
}

FigureRow.displayName = "FigureRow";
