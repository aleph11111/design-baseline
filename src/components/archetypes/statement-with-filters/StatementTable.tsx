"use client";
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { useLabels } from "../../../lib/labels";
import { cn } from "../../../lib/utils";
import { COL_HEADER_CLASS } from "../../layout/overline";
import { Button } from "../../ui/button";
import { useAppDensity } from "../../ui/toolbar-band";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../ui/tooltip";
import {
  FigureTable,
  FigureRow,
  statementGridClass,
  statementTemplateClass,
} from "../shared";

export type StatementTableProps = {
  /**
   * Column header labels, label column first. The header row is rendered
   * automatically from this; each string after the first is a numeric column
   * (right-aligned, mono tabular figures).
   */
  columns: readonly string[];
  /**
   * Indices into `columns` of the highlighted period columns. Not a per-call-site
   * choice: a column is highlighted exactly when its figures come from a
   * different source than the report's base period — a fallback, forecast or
   * budget month in a coalesced report (statement-with-filters.md Layer 6,
   * highlighted-column rule). Its header cell and its cell in every row take
   * one fixed tint, and the header carries a dot marker. Index 0 (the label
   * column) and out-of-range indices are ignored.
   */
  highlightColumns?: readonly number[];
  /** Accessible name of the header dot marker (the legend's wording). Default "Different source than base period". */
  highlightLabel?: string;
  /**
   * `<StatementRow>` / `<StatementTotalRow>` children — direct children (a
   * fragment is fine): each row is a subgrid of the table, so a wrapper element
   * around rows would collapse into the label column.
   */
  children: React.ReactNode;
  className?: string;
};

/**
 * StatementTable — the read-only governed statement inside a
 * `StatementWithFiltersShell` body. Thin wrapper over the shared figure-table
 * (`FigureTable`): the statement owns the derived N-column grid
 * (`statementGridClass`, derived once from the column count so the header row
 * and every data row share one layout — label column about a quarter of the
 * table and pinned on horizontal scroll, numeric columns right-aligned), while
 * the column-header labels and the hairline row dividers are the shared
 * signature.
 *
 * Rows are caller-composed `<StatementRow>`s, one line each at one fixed
 * height. A tree of group → children is expressed by each row's `tier` (weight
 * plus a whole-row background), never by indentation — the statement is
 * read-only by construction: there is no cell-editing prop anywhere. Mounts
 * the tooltip provider the row labels need.
 */
export function StatementTable({
  columns,
  highlightColumns,
  highlightLabel: highlightLabelProp,
  children,
  className,
}: StatementTableProps): React.ReactElement {
  const L = useLabels();
  const highlightLabel = highlightLabelProp ?? L.highlightedPeriod;
  // `columns` is label-first: the numeric grid count is the rest.
  const grid = statementGridClass(columns.length - 1);
  // Valid figure-column indices only, as cell indices (column index - 1).
  const highlighted = React.useMemo(
    () =>
      new Set(
        (highlightColumns ?? [])
          .filter((c) => Number.isInteger(c) && c > 0 && c < columns.length)
          .map((c) => c - 1),
      ),
    [highlightColumns, columns.length],
  );
  const header = highlighted.size
    ? columns.map((col, i) =>
        highlighted.has(i - 1) ? (
          <>
            {col}
            <span
              role="img"
              aria-label={highlightLabel}
              title={highlightLabel}
              className="absolute bottom-1 right-1 size-1.5 rounded-full bg-status-info-fg"
            />
          </>
        ) : (
          col
        ),
      )
    : columns;
  return (
    <TooltipProvider delayDuration={300}>
      <HighlightContext.Provider value={highlighted}>
        <FigureTable
          grid={grid}
          template={statementTemplateClass(columns.length - 1)}
          columns={header}
          headerCellClassNames={
            highlighted.size ? columns.map((_, i) => (highlighted.has(i - 1) ? HIGHLIGHT_HEADER : undefined)) : undefined
          }
          className={className}
        >
          {children}
        </FigureTable>
      </HighlightContext.Provider>
    </TooltipProvider>
  );
}

StatementTable.displayName = "StatementTable";

/** Cell indices (column index - 1) of the highlighted period columns, shared by the header and every row. */
const HighlightContext = React.createContext<ReadonlySet<number>>(new Set());

/**
 * The highlighted-column tint: opaque (mixed over the card) so it reads the
 * same on every tier background, and widened leftwards over the column gap
 * (never rightwards: the last column would overflow the grid and scroll).
 */
const HIGHLIGHT_TINT = "-ml-2 pl-2 bg-[color-mix(in_oklab,var(--color-status-info-bg)_70%,var(--color-card))]";
const HIGHLIGHT_HEADER = cn(HIGHLIGHT_TINT, "relative -my-2 py-2");

/** Per-cell classes for a row: the tint on highlighted cells (plus dark-row-safe text on the grand total). */
function useHighlightCells(count: number, onDark = false): (string | undefined)[] | undefined {
  const highlighted = React.useContext(HighlightContext);
  if (!highlighted.size) return undefined;
  return Array.from({ length: count }, (_, i) =>
    highlighted.has(i) ? cn(HIGHLIGHT_TINT, onDark && "text-foreground") : undefined,
  );
}

/** The house placeholder for a zero / empty figure (same glyph as `formatFigure(null)`). */
const ZERO_DASH = "—";

/** Opaque tints — the pinned label cell inherits the row background, so a translucent tint would let scrolled figures show through it. */
const TINT_LIGHT = "bg-[color-mix(in_oklab,var(--color-muted)_40%,var(--color-card))]";
const TINT_HOVER = "hover:bg-[color-mix(in_oklab,var(--color-muted)_25%,var(--color-card))]";

/**
 * One line at one fixed row height (32px, border-box); cells stretch to it and
 * centre their text by line height. The line height is 2px short of the row so
 * the text fits inside the row's hairlines (a group row carries two) — a
 * full-height line would push the pinned label cell's background over them.
 */
const ONE_LINE = "h-8 py-0 leading-[calc(2rem-2px)] whitespace-nowrap";

/**
 * Under touch density (phone, coarse-pointer tablet), a 44pt hit area around
 * each link / button the caller puts in `trailing` — an overhang, so the row
 * keeps its one 32px height. The disclosure button gets the same overhang from
 * `Button` itself; under touch its visible box is 16px tall so that, centred in
 * a 32px row, the overhang of the button in the next row stops short of this
 * button's edge (no stolen taps between stacked disclosures; a 20px box missed
 * by half a pixel). Desktop keeps a 24px box and no overhang.
 */
const TRAILING_TOUCH =
  "[&_a]:relative [&_button]:relative [&_a]:after:absolute [&_button]:after:absolute [&_a]:after:left-1/2 [&_button]:after:left-1/2 [&_a]:after:top-1/2 [&_button]:after:top-1/2 [&_a]:after:min-h-11 [&_button]:after:min-h-11 [&_a]:after:min-w-11 [&_button]:after:min-w-11 [&_a]:after:-translate-x-1/2 [&_button]:after:-translate-x-1/2 [&_a]:after:-translate-y-1/2 [&_button]:after:-translate-y-1/2 [&_a]:after:content-[''] [&_button]:after:content-['']";


/** Each tier's whole-row background + label weight + figure colour. */
const TIER = {
  group: { row: "bg-muted border-t border-border", label: "font-bold text-foreground", strong: true },
  subgroup: { row: TINT_LIGHT, label: "font-semibold text-foreground", strong: true },
  leaf: { row: cn("bg-card", TINT_HOVER), label: "font-normal text-muted-foreground", strong: false },
} as const;

/** Each row kind's override on top of the tier: the adjustment tint (opaque, warning-mixed) and the KPI's italic label. */
const KIND = {
  adjustment: {
    row: "bg-[color-mix(in_oklab,var(--color-warning)_14%,var(--color-card))] hover:bg-[color-mix(in_oklab,var(--color-warning)_20%,var(--color-card))]",
    label: "",
  },
  kpi: { row: "", label: "italic" },
} as const;

/** Muted dash for a `null` figure cell (a zero or empty value). */
function figureCells(cells: Array<React.ReactNode>): Array<React.ReactNode> {
  return cells.map((cell) =>
    cell === null ? (
      <span className="text-muted-foreground/60">
        {ZERO_DASH}
      </span>
    ) : (
      cell
    ),
  );
}

/** A row's expand / collapse control — rendered as a chevron button before the label. */
export type StatementRowDisclosure = {
  /** Whether the row's children are showing. */
  expanded: boolean;
  /** Called on click; the caller flips `expanded` and shows / hides the children. */
  onToggle: () => void;
  /** Accessible name of the button — keep it stable (e.g. "Children of Fixed assets"); `aria-expanded` carries the state. */
  label: string;
};

/**
 * The one-line label cell: an optional disclosure button, then the label —
 * truncated with an ellipsis, focusable, carrying the full label plus the
 * account code in a hover / focus tooltip — then the optional trailing markers,
 * which never truncate. The button and the markers sit OUTSIDE the tooltip
 * trigger and are never repeated in the tooltip, so each interactive node is in
 * the tab order exactly once and none nests in another focusable.
 */
function RowLabel({
  label,
  code,
  disclosure,
  trailing,
}: {
  label: React.ReactNode;
  code?: string;
  disclosure?: StatementRowDisclosure;
  trailing?: React.ReactNode;
}): React.ReactElement {
  const touch = useAppDensity() === "lg";
  const text = (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          className="block min-w-0 truncate rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {label}
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" align="start" className="max-w-sm">
        <span className="font-medium">{label}</span>
        {code ? <span className="ml-2 tabular-nums text-muted-foreground">{code}</span> : null}
      </TooltipContent>
    </Tooltip>
  );
  if (!disclosure && trailing == null) return text;
  return (
    <span className="flex h-full min-w-0 items-center gap-1">
      {disclosure ? (
        <Button
          type="button"
          variant="ghost"
          aria-expanded={disclosure.expanded}
          aria-label={disclosure.label}
          onClick={disclosure.onToggle}
          className={cn(
            "-ml-1 w-6 shrink-0 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground",
            touch ? "h-4" : "h-6",
          )}
        >
          <ChevronRight
            aria-hidden
            className={cn("size-4 transition-transform", disclosure.expanded && "rotate-90")}
          />
        </Button>
      ) : null}
      {text}
      {trailing != null ? (
        <span
          data-slot="statement-row-trailing"
          className={cn("flex shrink-0 items-center gap-1 font-normal not-italic", touch && TRAILING_TOUCH)}
        >
          {trailing}
        </span>
      ) : null}
    </span>
  );
}

export type StatementRowProps = {
  /** Row label — one line, truncated; the full text shows in the tooltip. */
  label: React.ReactNode;
  /**
   * The position's internal code (an account number). Never rendered in the
   * row; it shows next to the full label in the label's tooltip only.
   */
  code?: string;
  /**
   * Value cells, one per numeric column. Pre-formatted by the caller. Pass
   * `null` for a zero (or empty) figure: it renders as a muted dash.
   */
  cells: Array<React.ReactNode>;
  /**
   * The row's tier in the statement's `group → children` data — weight plus a
   * whole-row background, never indentation. Not a per-call-site choice: it is
   * derived from where the row sits in the computed statement
   * (statement-with-filters.md Layer 6, tier keying rule): `"group"` a
   * top-level node of a tree statement (a statement in which any row has
   * children) — with or without children of its own; `"subgroup"` a nested
   * node with children; `"leaf"` every other row (default — every row of a
   * flat statement, and a nested node without children). The grand total is
   * `<StatementTotalRow tier="grand-total">`.
   */
  tier?: "group" | "subgroup" | "leaf";
  /**
   * The row's role when it is not an ordinary position — derived from the
   * row's data, never chosen for looks (Layer 6, row kind rule):
   * `"adjustment"` a correction / normalisation entry applied on top of the
   * booked figures (warning-tinted row); `"kpi"` a ratio or indicator computed
   * from other rows rather than summed from postings (italic label). Omitted
   * for every other row.
   */
  kind?: "adjustment" | "kpi";
  /**
   * An expand / collapse control for a row with children: a chevron button
   * before the label carrying `aria-expanded`. The caller owns the state and
   * hides / shows the child rows.
   */
  disclosure?: StatementRowDisclosure;
  /**
   * Markers after the label (a badge, a dot, a link, an icon). They never
   * truncate — the label shrinks in the remaining width — and are not repeated
   * in the tooltip. Interactive markers stay in the tab order once.
   */
  trailing?: React.ReactNode;
  /**
   * @deprecated Ignored since v0.118.0 — hierarchy is `tier`, not
   * indentation. Accepted so existing call sites keep compiling; drop it.
   */
  indent?: 0 | 1 | 2;
  /**
   * Group/section rows render this muted, non-figure label instead of cells.
   * A section row takes no `tier`, `kind`, `disclosure` or `trailing`.
   */
  section?: boolean;
  className?: string;
};

/**
 * StatementRow — one row in a `<StatementTable>`, exactly one line at one
 * fixed height (32px). Numeric cells are `tabular-nums` in the house sans,
 * right-aligned, regular weight (ADR-0009) via the shared `FigureRow`; the
 * label truncates with an ellipsis and carries the full text plus `code` in a
 * tooltip. `tier` sets the label weight and the whole-row background (group:
 * bold on the muted tint with a top rule; subgroup: semibold on the light tint;
 * leaf: regular, muted label on the card). The label column is pinned on
 * horizontal scroll. `section` rows render a spanning muted overline label
 * with no figures.
 */
export function StatementRow({
  label,
  code,
  cells,
  tier = "leaf",
  kind,
  disclosure,
  trailing,
  section = false,
  className,
}: StatementRowProps): React.ReactElement {
  const highlightCells = useHighlightCells(cells.length);
  if (section) {
    // Section rows span the full grid width with the muted label rung; the
    // label stays pinned while the figures scroll.
    return (
      <div
        className={cn(
          "col-span-full flex items-center bg-card",
          ONE_LINE,
          "border-b border-border/40",
          COL_HEADER_CLASS,
          className,
        )}
      >
        <div className="sticky left-0 min-w-0 truncate">{label}</div>
      </div>
    );
  }
  const t = TIER[tier];
  const k = kind ? KIND[kind] : undefined;
  return (
    <FigureRow
      grid={statementGridClass(cells.length)}
      label={<RowLabel label={label} code={code} disclosure={disclosure} trailing={trailing} />}
      labelClassName={cn("text-[13px]", t.label, k?.label)}
      cells={figureCells(cells)}
      emphasis={t.strong ? cells.map(() => "strong" as const) : undefined}
      cellClassNames={highlightCells}
      className={cn(ONE_LINE, t.row, k?.row, className)}
    />
  );
}

StatementRow.displayName = "StatementRow";

export type StatementTotalRowProps = {
  /** Total label. */
  label: React.ReactNode;
  /** The total's internal code, shown in the label tooltip only. */
  code?: string;
  /** Value cells, one per numeric column. Pre-formatted by the caller; `null` renders the muted dash. */
  cells: Array<React.ReactNode>;
  /**
   * Derived from the total's place in the statement (Layer 6, tier keying
   * rule): `"grand-total"` the bottom line of a tree statement (one per
   * statement, at its foot — e.g. total assets), rendered as the dark row;
   * `"total"` (default) every other total — a subtotal inside a tree
   * statement, and the total of a flat statement.
   */
  tier?: "total" | "grand-total";
  /**
   * Markers after the label (e.g. a dot flagging an adjusted figure), as on
   * `StatementRow`: they never truncate, are not repeated in the tooltip, and
   * inherit the row's label colour, so they stay legible on the dark
   * grand-total fill.
   */
  trailing?: React.ReactNode;
  className?: string;
};

/**
 * StatementTotalRow — a totals row, one line at the data rows' fixed height.
 * `"total"`: the light tint, semibold label, every figure promoted to
 * foreground. `"grand-total"`: the dark row (foreground fill, background-
 * coloured text) at the statement's foot. Figures stay regular weight
 * (ADR-0009) — colour, not weight.
 */
export function StatementTotalRow({
  label,
  code,
  cells,
  tier = "total",
  trailing,
  className,
}: StatementTotalRowProps): React.ReactElement {
  const grand = tier === "grand-total";
  const highlightCells = useHighlightCells(cells.length, grand);
  return (
    <FigureRow
      grid={statementGridClass(cells.length)}
      label={<RowLabel label={label} code={code} trailing={trailing} />}
      labelClassName={cn("text-[13px] font-semibold", grand ? "text-background" : "text-foreground")}
      cells={figureCells(cells)}
      emphasis={cells.map(() => "strong" as const)}
      cellClassName={grand ? "text-background" : undefined}
      cellClassNames={highlightCells}
      className={cn(
        ONE_LINE,
        "border-t border-border",
        grand ? "bg-foreground" : TINT_LIGHT,
        className,
      )}
    />
  );
}

StatementTotalRow.displayName = "StatementTotalRow";
