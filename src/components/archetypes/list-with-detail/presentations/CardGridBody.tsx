"use client";
import * as React from "react";
import { cn } from "../../../../lib/utils";
import { RowActionsMenu, interactiveRowFocusRing } from "../../shared";
import { presentRows, type RowPresentationProps } from "./rowPresentation";

/**
 * The `presentation="card-grid"` body of ListWithDetailShell — rows as cards
 * in a responsive grid (identifier as title, remaining columns as
 * label/value pairs).
 */
export function CardGridBody<Row>(props: RowPresentationProps<Row>): React.ReactElement {
  const { rows, getRowId, rowActionsLabel } = props;
  const { actions, clickable, idCol, otherColumns, rowState } = presentRows(props);

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-4 p-4 @4xl:grid-cols-2 @5xl:grid-cols-3">
        {rows.map((row) => {
          const { isSelected, rowProps } = rowState(row);
          return (
            <div
              key={getRowId(row)}
              className={cn(
                "rounded-surface border bg-card p-4 transition-colors",
                clickable && "cursor-pointer hover:bg-accent",
                clickable && interactiveRowFocusRing,
                isSelected && "ring-2 ring-ring",
              )}
              {...rowProps}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={cn("min-w-0 font-medium", clickable && "text-primary")}>
                  {idCol ? idCol.cell(row) : null}
                </div>
                {actions && (
                  <div onClick={(e) => e.stopPropagation()}>
                    <RowActionsMenu row={row} actions={actions} triggerLabel={rowActionsLabel} />
                  </div>
                )}
              </div>
              <dl className="mt-2 space-y-1">
                {otherColumns.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-baseline justify-between gap-3 text-[13px]"
                  >
                    <dt className="shrink-0 text-muted-foreground">{col.header}</dt>
                    <dd className="min-w-0 text-right text-foreground tabular-nums">
                      {col.cell(row)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}
