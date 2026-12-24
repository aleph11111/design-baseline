"use client";
import * as React from "react";
import { RaisedSurfaceContext, useRaisedChrome } from "./surface";
import { cn } from "../../lib/utils";

const XL_COLS_MAP: Record<2 | 3 | 4, string> = {
  2: "@4xl:grid-cols-2",
  3: "@4xl:grid-cols-3",
  4: "@4xl:grid-cols-4",
};

export type StatTileRowProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * StatTileRow — the unified KPI / aggregate strip.
 *
 * Shared layout primitive: detail-overview's `stats` slot and the
 * analytics-dashboard KPI row both use it. ONE bounded surface with internal
 * hairline dividers — not a row of separate mini-cards (separate tiles read as
 * stray buttons). Flat surface (no shadow): the strip sits between shadowed
 * sections, part of the page's graded hierarchy.
 *
 * The cell count is derived from the number of `<StatTile>` children (clamped to
 * 2–4), never passed in: a call-site column count is an appearance the contract
 * does not derive (RULES.md hard rule 10 / ADR-0004), and "must match the child
 * count" is a rule the component can enforce itself. The strip always collapses
 * to a single stacked column on narrow viewports (horizontal hairlines), then
 * expands at the container's `@4xl` (vertical hairlines). It keys on its own container width, not the viewport: the outer `@container` wrapper takes `className` (the element the parent lays out), the bordered grid sits inside.
 *
 * Hand-rolled tile cells are forbidden — use `<StatTile>`. Fixed column
 * counts without the responsive collapse are forbidden — use this primitive.
 */
export function StatTileRow({
  children,
  className,
}: StatTileRowProps): React.ReactElement {
  // React.Children.toArray, not .count — .count tallies the `false`/`null`
  // a hidden conditional tile ({cond && <StatTile/>}) leaves behind, so a row
  // with 2 of 4 tiles hidden would still derive 4 columns. toArray drops
  // null/undefined/boolean before the length is taken.
  const columns = Math.min(
    Math.max(React.Children.toArray(children).length, 2),
    4,
  ) as 2 | 3 | 4;

  // Raised surface: a hairline border on the canvas; nested in another raised
  // surface it drops border and fill (ADR-0015).
  const chrome = useRaisedChrome();

  return (
    <div className={cn("@container", className)}>
      <div
        data-surface="raised"
        className={cn(
          "h-full overflow-hidden rounded-surface text-card-foreground",
          chrome,
          "grid grid-cols-1 divide-y divide-border @4xl:divide-x @4xl:divide-y-0",
          XL_COLS_MAP[columns],
        )}
      >
        <RaisedSurfaceContext.Provider value={true}>{children}</RaisedSurfaceContext.Provider>
      </div>
    </div>
  );
}

StatTileRow.displayName = "StatTileRow";
