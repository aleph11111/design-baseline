import * as React from "react";
import { cn } from "../../../lib/utils";
import { getInteractiveRowProps, interactiveRowFocusRing } from "./interactiveRow";

/**
 * The column-descriptor fields shared by every archetype table body. list-with-detail's
 * `ListColumn` and settings-table's `SettingsColumn` are this base plus their own
 * extensions, so the identifier-cell recipe below can never silently diverge between
 * the two archetypes.
 */
export type TableColumn<Row> = {
  key: string;
  header: React.ReactNode;
  cell: (row: Row) => React.ReactNode;
  /**
   * Cell alignment. NOT a free look choice: the shared contract decision rule
   * (settings-table's Layer 6, which list-with-detail adopts) keys the value to
   * the column's value kind — numeric / monetary / date / count figures `right`,
   * short tokens (status / category / badge) `center`, everything else `left`
   * (default). Both readers of the same column config derive the same value.
   */
  align?: "left" | "right" | "center";
  /**
   * Marks the identifier cell. Gets `text-primary hover:underline` in the
   * house sans (identifiers are not mono, ADR-0009). When an
   * activate handler exists it also gets `cursor-pointer` and the interactive-row
   * focus ring, and becomes a keyboard-operable tab stop (Enter/Space; the
   * cell keeps its cell role). This is the archetypes' core click contract.
   */
  isIdentifier?: boolean;
  /**
   * Per-row gate on the identifier cell's click contract: when it returns false
   * the cell skips the clickable treatment and the activate handler for that row,
   * even though `isIdentifier` is true. Use for rows that cannot be opened
   * (terminated, archived, superseded). A capability predicate derived from the
   * row, not a per-call-site look — both readers of the same row derive the same
   * value.
   */
  isClickable?: (row: Row) => boolean;
  /**
   * Hide the column while the table's own container (not the viewport) is
   * narrower than a tier (table bodies only): `"md"` (896px) or `"2xl"`
   * (1152px). NOT a free look choice: the shared contract decision rule
   * (Layer 6, both list-with-detail and settings-table) keys it to the
   * column's role. The identifier, row-state tokens (status / priority /
   * stage) and the one figure the list is ranked by never hide. Record
   * provenance (created / updated / recorded timestamps, the pipeline or model
   * that produced the record) takes `"2xl"`. Every other context column
   * (relational, descriptive, measures) takes `"md"`. Ignored on the
   * identifier column.
   */
  hideBelow?: "md" | "2xl";
};

/**
 * The single alignment → Tailwind-class mapping for archetype table bodies.
 */
export function alignClass(align: TableColumn<unknown>["align"]): string {
  // Right = a figure (number, amount, date, "35 / min"): it never wraps onto
  // a second line at phone width; the table scrolls (with its cue) instead.
  if (align === "right") return "text-right whitespace-nowrap";
  if (align === "center") return "text-center";
  return "text-left";
}

/**
 * The responsive visibility class for one column's head and cells.
 * The identifier column never hides — it carries the row's click contract.
 * The tiers query the table's `@container` (its table body must provide one),
 * never the viewport: inside `AppShell` the real column is far narrower than
 * the window. `md` is `@4xl` (896px), `2xl` is `@6xl` (1152px) of table width.
 * Class strings are spelled out so Tailwind emits both tiers.
 */
export function hideBelowClass(
  col: Pick<TableColumn<unknown>, "hideBelow" | "isIdentifier">,
): string | undefined {
  if (col.isIdentifier === true) return undefined;
  const tier = col.hideBelow;
  if (tier === "md") return "hidden @4xl:table-cell";
  if (tier === "2xl") return "hidden @6xl:table-cell";
  return undefined;
}

/**
 * Identifier-cell className + interactivity props for one table cell.
 *
 * `onActivate` is the row's activate handler — the shell's `onRowEdit` /
 * `onRowSelect`, already guarded by `isIdentifier`. When it exists the cell
 * becomes a keyboard-operable button-role tab stop via
 * `getInteractiveRowProps` (Enter/Space fire it) and gets the interactive-row
 * focus ring; without it the cell stays a plain (but styled) cell.
 */
export function identifierCell<Row = unknown>(
  col: TableColumn<Row>,
  onActivate?: () => void,
  row?: Row,
) {
  // Per-row gate: a column may declare rows that cannot be opened. Drop the
  // activate handler for those, so the cell keeps the identifier's typography
  // but none of the click affordance (cursor, focus ring, keyboard tab stop).
  const gated =
    col.isClickable !== undefined && row !== undefined && !col.isClickable(row);
  const activate = gated ? undefined : onActivate;
  // A <td> must keep its cell role (row/column announcement), so drop the
  // button role; tabIndex + Enter/Space keep it keyboard-operable.
  const { role: _role, ...interactive } = getInteractiveRowProps(activate);
  return {
    className: cn(
      "text-primary hover:underline",
      activate !== undefined &&
        cn("cursor-pointer", interactiveRowFocusRing),
    ),
    onClick: activate,
    ...interactive,
  };
}
