import * as React from "react";
import { cn } from "../../lib/utils";

// ---------------------------------------------------------------------------
// Shared row classes
// ---------------------------------------------------------------------------

/**
 * The layout classes every page-title row of the heading ladder shares:
 * outer wrapper, the two-column row, the title/badges row, the badges wrapper,
 * the subtitle scale, and the actions wrapper. They live in exactly one place
 * (this file) so `PageHeader` (the h1 rung) and `NestedPageHeading` (the h2
 * rung) read as one family and header layout iterates as one edit,
 * baseline-wide — the same single-owner treatment ADR-0004 gives the type
 * scale. See `HeadingRow` below.
 */
export const HEADING_ROW_CLASSES = {
  /** Outer wrapper. Unnamed `@container`: the nearest container for any unnamed `@<size>:` variant in the header slots, so slot content must name its own container. */
  outer: "@container space-y-1.5",
  /** Title block left, actions right once the row itself is `@xl` wide; stacked (actions beneath) below it. Keyed on the row's container, not the viewport: the sidebar makes the content column far narrower than the viewport. From `@xl` the row wraps: when the title's longest word and the actions cluster no longer fit side by side, the cluster drops beneath the title as its own line instead of squeezing the title. */
  row: "flex flex-col gap-4 @xl:flex-row @xl:flex-wrap @xl:items-start @xl:justify-between",
  /** Title block. From `@xl` it never narrows below its min-content (`min-w-min`: the title row's widest item, i.e. the h1's longest word; the rungs make a string title's words unbreakable with `unbreakableWords`) and takes the space the actions leave (`flex-1 basis-0`), so the row wraps the actions beneath the title when even that longest word no longer fits beside them, and a long multi-word title still wraps at its spaces beside the actions. */
  titleBlock: "min-w-0 space-y-1 @xl:min-w-min @xl:flex-1 @xl:basis-0",
  /** Title/badges row. Carries `data-slot="heading-row-title"` as a stable slot marker for tooling (the invariants' `titleSqueeze` check). */
  titleBadges: "flex flex-wrap items-center gap-x-3 gap-y-2",
  /** Badges wrapper (read-only state, after the heading). */
  badges: "flex flex-wrap items-center gap-1.5",
  /** Subtitle scale. */
  subtitle: "text-xs text-muted-foreground",
  /** Actions wrapper: wraps onto further lines and claims at most 60% of a side-by-side row. From `@3xl` (768px row) the cap rises to 80% and the cluster stops shrinking (`@3xl:shrink-0`): the title block never narrows below its longest word (see `titleBlock`), so when that word and the cluster do not fit side by side the row wraps and the cluster drops beneath the title, right-aligned (`@xl:ml-auto`; a lone item on a wrapped line would otherwise sit at the start under `justify-between`). The title is never squeezed to make room. No `min-w-0`: the wrapper never shrinks below its widest single action (min-width beats the % cap), else a `whitespace-nowrap` button overflows left under `justify-end` and paints over the title. */
  actions: "flex flex-wrap items-center gap-3 @xl:ml-auto @xl:max-w-[60%] @xl:justify-end @3xl:max-w-[80%] @3xl:shrink-0",
} as const;

// ---------------------------------------------------------------------------
// Title words
// ---------------------------------------------------------------------------

// A word the browser can break inside (at a hyphen or slash). Any other word is already one unit in min-content,
// so it stays a plain text node: titles without such a word render unchanged, and `getByText(title)` still matches.
const BREAKS_INSIDE = /[-\u2010-\u2015/]/;

/**
 * Makes each space-delimited word of a string heading that can break inside
 * itself (a hyphen or slash) one unbreakable unit from `@xl` (`@xl:whitespace-nowrap`), so the browser's min-content for the heading
 * is its longest whole word, not the longest hyphen segment of it. That is what
 * lets `HEADING_ROW_CLASSES.titleBlock` wrap the actions beneath the title
 * before it squeezes a word like `PO-SUPPLIER-2026-10-000123456` mid-token,
 * while a long multi-word title still wraps at its spaces. Below `@xl` the row
 * is stacked and a long word may still break. A non-string title passes through
 * unchanged. `PageHeader` (h1) and `NestedPageHeading` (h2) apply it to their
 * title; a shell that wraps its title in its own element calls it inside that
 * element.
 */
export function unbreakableWords(title: React.ReactNode): React.ReactNode {
  if (typeof title !== "string" || !BREAKS_INSIDE.test(title)) return title;
  return title
    .split(/( +)/)
    .map((part, i) => (BREAKS_INSIDE.test(part) ? <span key={i} className="@xl:whitespace-nowrap">{part}</span> : part));
}

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type HeadingRowProps = {
  /**
   * The heading element itself. The rungs keep owning their element, its
   * level, and its scale: `PageHeader` passes an `<h1>` and
   * `NestedPageHeading` passes an `<h2 className={NESTED_HEADING_CLASS}>`.
   * Never a heading's *treatment* — the scale is the rung's.
   */
  heading: React.ReactNode;
  /**
   * Optional element rendered above the title row, inside the outer
   * `space-y-1.5` wrapper (`PageHeader`'s back link; `NestedPageHeading`
   * passes nothing).
   */
  beforeRow?: React.ReactNode;
  /**
   * Optional element rendered before the heading inside the title/badges row
   * (`PageHeader` uses it for its decorative icon; `NestedPageHeading`
   * passes nothing).
   */
  beforeHeading?: React.ReactNode;
  /**
   * Optional secondary content below the title. Wrapped in a `<div>`, not a
   * `<p>`, so block content (multiple lines, nested `<div>`s, a list) nests
   * validly; plain inline content renders unchanged. Carries
   * `data-slot="heading-subtitle"` as a stable slot marker.
   */
  subtitle?: React.ReactNode;
  /** Optional status badges, rendered inline after the heading (same row). */
  badges?: React.ReactNode;
  /** Optional right-aligned actions row. */
  actions?: React.ReactNode;
  /** Optional class for the outer wrapper. */
  className?: string;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * HeadingRow — the shared title-row layout for the page-title ladder.
 *
 * The single place the page-title family's layout markup lives.
 * `PageHeader` and `NestedPageHeading` compose this element and differ only
 * in the `heading` they pass (and, for the h1 rung, the `beforeHeading`
 * icon) — so the layout's shape iterates as one edit while every rung keeps
 * owning its own element and scale.
 *
 * Internal primitive of `src/components/layout/` — it is deliberately NOT
 * re-exported from the barrel. The ladder rung components are the public
 * contracts, and the rung-level JSDoc (including `NestedPageHeading`'s
 * no-appearance-prop rule) is where a consumer's props are defined.
 *
 * Layout:
 *   [beforeRow (optional)]
 *   [beforeHeading (optional)] [heading] [badges (optional)]  [actions (optional)]
 *   [subtitle (optional)]
 */
export function HeadingRow({
  heading,
  beforeRow,
  beforeHeading,
  subtitle,
  badges,
  actions,
  className,
}: HeadingRowProps): React.ReactElement {
  return (
    <div className={cn(HEADING_ROW_CLASSES.outer, className)}>
      {beforeRow && <div>{beforeRow}</div>}
      <div className={HEADING_ROW_CLASSES.row}>
        <div className={HEADING_ROW_CLASSES.titleBlock}>
          <div className={HEADING_ROW_CLASSES.titleBadges} data-slot="heading-row-title">
            {beforeHeading}
            {heading}
            {badges && <div className={HEADING_ROW_CLASSES.badges}>{badges}</div>}
          </div>
          {subtitle && <div data-slot="heading-subtitle" className={HEADING_ROW_CLASSES.subtitle}>{subtitle}</div>}
        </div>
        {actions && <div className={HEADING_ROW_CLASSES.actions}>{actions}</div>}
      </div>
    </div>
  );
}

HeadingRow.displayName = "HeadingRow";
