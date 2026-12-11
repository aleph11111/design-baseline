"use client";
import * as React from "react";
import { ChevronRight } from "lucide-react";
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
} from "../shared";

export type StatementTableProps = {
  /**
   * Column header labels, label column first. The header row is rendered
   * automatically from this; each string after the first is a numeric column
   * (right-aligned, mono tabular figures).
   */
  columns: readonly string[];
  /** `<StatementRow>` / `<StatementTotalRow>` children. */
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
  children,
  className,
}: StatementTableProps): React.ReactElement {
  // `columns` is label-first: the numeric grid count is the rest.
  const grid = statementGridClass(columns.length - 1);
  return (
    <TooltipProvider delayDuration={300}>
      <FigureTable grid={grid} columns={columns} className={className}>
        {children}
      </FigureTable>
    </TooltipProvider>
  );
}

StatementTable.displayName = "StatementTable";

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
 * Under touch density (phone, coarse-pointer tablet) the one fixed height is
 * the 44pt touch target instead. Deliberate, not cosmetic: the disclosure
 * buttons of stacked rows are flush neighbours, and a 44pt hit-area overhang
 * inside a 32px row reaches into the neighbouring row's button — the
 * `tapOverlap` invariant `check:viewports` enforces on the tablet (and
 * `TOUCH_TARGET_CLASS`'s own rule: flush targets get a real 44pt box, not an
 * overhang). Same precedent as transaction-document's `LedgerTable`, which
 * grows its rows to 44pt under touch density. Desktop rows stay 32px.
 */
const ONE_LINE_TOUCH = "h-11 py-0 leading-[calc(2.75rem-2px)] whitespace-nowrap";

/** Under touch density, a 44pt hit area around each link / button the caller puts in `trailing`. */
const TRAILING_TOUCH =
  "[&_a]:relative [&_button]:relative [&_a]:after:absolute [&_button]:after:absolute [&_a]:after:left-1/2 [&_button]:after:left-1/2 [&_a]:after:top-1/2 [&_button]:after:top-1/2 [&_a]:after:min-h-11 [&_button]:after:min-h-11 [&_a]:after:min-w-11 [&_button]:after:min-w-11 [&_a]:after:-translate-x-1/2 [&_button]:after:-translate-x-1/2 [&_a]:after:-translate-y-1/2 [&_button]:after:-translate-y-1/2 [&_a]:after:content-[''] [&_button]:after:content-['']";

/** The row-height class for the app's density. */
function useOneLine(): string {
  return useAppDensity() === "lg" ? ONE_LINE_TOUCH : ONE_LINE;
}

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
          className="-ml-1 h-6 w-6 shrink-0 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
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
  const oneLine = useOneLine();
  if (section) {
    // Section rows span the full grid width with the muted label rung; the
    // label stays pinned while the figures scroll.
    return (
      <div
        className={cn(
          "flex items-center bg-card",
          oneLine,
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
      className={cn(oneLine, t.row, k?.row, className)}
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
  className,
}: StatementTotalRowProps): React.ReactElement {
  const oneLine = useOneLine();
  const grand = tier === "grand-total";
  return (
    <FigureRow
      grid={statementGridClass(cells.length)}
      label={<RowLabel label={label} code={code} />}
      labelClassName={cn("text-[13px] font-semibold", grand ? "text-background" : "text-foreground")}
      cells={figureCells(cells)}
      emphasis={cells.map(() => "strong" as const)}
      cellClassName={grand ? "text-background" : undefined}
      className={cn(
        oneLine,
        "border-t border-border",
        grand ? "bg-foreground" : TINT_LIGHT,
        className,
      )}
    />
  );
}

StatementTotalRow.displayName = "StatementTotalRow";
