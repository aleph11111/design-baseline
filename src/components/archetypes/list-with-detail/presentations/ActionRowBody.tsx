"use client";
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { RowActionsMenu, interactiveRowFocusRing } from "../../shared";
import { presentRows, type RowPresentationProps } from "./rowPresentation";

/**
 * The `presentation="action-row"` body of ListWithDetailShell — full-width
 * stacked rows (identifier + a couple of fields + chevron), the mobile /
 * pick-an-item shape.
 */
export function ActionRowBody<Row>(props: RowPresentationProps<Row>): React.ReactElement {
  const { rows, getRowId, rowActionsLabel } = props;
  const { actions, clickable, idCol, otherColumns, rowState } = presentRows(props);
  const secondaryColumns = otherColumns.slice(0, 2);

  return (
    <div className="divide-y">
      {rows.map((row) => {
        const { isSelected, rowProps } = rowState(row);
        return (
          <div
            key={getRowId(row)}
            className={cn(
              "flex items-center gap-3 px-4 py-3",
              clickable && "cursor-pointer hover:bg-muted/50",
              clickable && interactiveRowFocusRing,
              isSelected && "bg-muted",
            )}
            {...rowProps}
          >
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium text-foreground">
                {idCol ? idCol.cell(row) : null}
              </div>
              {secondaryColumns.length > 0 && (
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-muted-foreground">
                  {secondaryColumns.map((col) => (
                    <span key={col.key} className="truncate">
                      {col.cell(row)}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {actions ? (
              <div onClick={(e) => e.stopPropagation()}>
                <RowActionsMenu row={row} actions={actions} triggerLabel={rowActionsLabel} />
              </div>
            ) : clickable ? (
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
