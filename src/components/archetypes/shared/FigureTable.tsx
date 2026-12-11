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
 * The statement column template per numeric column count (1–14: up to a rolling
 * thirteen months plus a total column), set ONCE on the table; the header and every row
 * are subgrids of it (`STMT_ROW`), so a numeric track is sized by the widest
 * figure in its column across all rows.
 *
 * - Numeric tracks: `minmax(max-content, 1fr)` — never narrower than their
 *   widest figure (and the cell's `3.75rem` floor), sharing what is left.
 * - Label track: grows first to about a quarter of the table
 *   (`max(7rem,25%)`, capped at `40cqw` so a phone still shows figures), or
 *   into the leftover once every numeric track is at `8rem`; when the figures
 *   need the room it yields down to its floor `min(11.25rem,max(7rem,25%),40cqw)`
 *   (never above the old quarter-wide label, so a narrow table keeps its label)
 *   (truncating). Only below that floor do the tracks overflow the table, and
 *   the enclosing `FigureTable` scrolls horizontally — a figure never paints
 *   over its neighbour.
 *
 * Past six columns the gap steps down so twelve months fit a laptop-width
 * (1512px) table. Keyed by count so every class is a static string the
 * Tailwind scanner sees.
 */
const STMT_GRID: Record<number, string> = {
  1: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_8.75rem)))_repeat(1,minmax(max-content,1fr))]",
  2: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_17.5rem)))_repeat(2,minmax(max-content,1fr))]",
  3: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_26.25rem)))_repeat(3,minmax(max-content,1fr))]",
  4: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_35rem)))_repeat(4,minmax(max-content,1fr))]",
  5: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_43.75rem)))_repeat(5,minmax(max-content,1fr))]",
  6: "grid gap-x-3 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_52.5rem)))_repeat(6,minmax(max-content,1fr))]",
  7: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_59.5rem)))_repeat(7,minmax(max-content,1fr))]",
  8: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_68rem)))_repeat(8,minmax(max-content,1fr))]",
  9: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_76.5rem)))_repeat(9,minmax(max-content,1fr))]",
  10: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_85rem)))_repeat(10,minmax(max-content,1fr))]",
  11: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_93.5rem)))_repeat(11,minmax(max-content,1fr))]",
  12: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_102rem)))_repeat(12,minmax(max-content,1fr))]",
  13: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_110.5rem)))_repeat(13,minmax(max-content,1fr))]",
  14: "grid gap-x-2 grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_119rem)))_repeat(14,minmax(max-content,1fr))]",
};

/**
 * The statement row: a subgrid spanning the table's tracks. The label cell is
 * pinned (`sticky left-0`) and takes the row's background (`bg-inherit`), so
 * every row must carry an OPAQUE background — `bg-card` is the default (the
 * header row keeps it; a statement row replaces it with its tier tint).
 * Figure cells keep a `3.75rem` floor.
 */
const STMT_ROW =
  "col-span-full grid grid-cols-subgrid bg-card [&>:first-child]:sticky [&>:first-child]:left-0 [&>:first-child]:z-10 [&>:first-child]:bg-inherit [&>:not(:first-child)]:min-w-[3.75rem]";

/**
 * The column template for a statement table with `count` numeric columns
 * (1–14) — set on the table (`FigureTable`'s `template`). Static lookup —
 * throws past the table's realistic column count rather than emitting an
 * un-scanner-visible runtime class.
 */
export function statementTemplateClass(count: number): string {
  const grid = STMT_GRID[count];
  if (!grid) {
    throw new Error(
      `FigureTable: no static grid template for ${count} numeric columns (supported: 1–14)`,
    );
  }
  return grid;
}

/**
 * The row class for a statement table with `count` numeric columns (1–14): a
 * subgrid of the table's `statementTemplateClass(count)`, so it only lays out
 * inside a `FigureTable` given that `template`. Throws past 14 columns.
 */
export function statementGridClass(count: number): string {
  statementTemplateClass(count);
  return STMT_ROW;
}

export type FigureTableProps = {
  /**
   * The column grid template (static Tailwind class string) shared by the
   * header row and every data row. Report: its fixed four-column form.
   * Statement: `statementGridClass(count)` for its derived N-column form.
   */
  grid: string;
  /**
   * A column template set once on the whole table (static Tailwind class
   * string); the header row and the body become subgrids of it, so each track
   * is sized by its content across every row. `grid` is then the subgrid row
   * class. The statement passes `statementTemplateClass(count)`; the report
   * passes none (each row is its own grid).
   */
  template?: string;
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
  template,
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
  const header = (
    <div data-slot="figure-table-header" className={cn(grid, "border-b border-border py-2", COL_HEADER_CLASS)}>
      {columns.map((col, i) => (
        <div key={i} className={cn(headerCellClass(i), headerCellClassNames?.[i])}>
          {col}
        </div>
      ))}
    </div>
  );
  return (
    <ScrollCue className={className}>
      {template ? (
        <div className={template}>
          {header}
          <div className="col-span-full grid grid-cols-subgrid divide-y divide-border/70">{children}</div>
        </div>
      ) : (
        <>
          {header}
          <div className="divide-y divide-border/70">{children}</div>
        </>
      )}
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
