"use client";
import * as React from "react";
import { SectionHeading, SectionHeadingInCardContext } from "./SectionHeading";
import { RaisedSurfaceContext } from "./surface";
import { BandChrome, ToolbarLeadContext } from "./ToolbarBand";
import { HeadingHostContext } from "../ui/heading-host";
import { cn } from "../../lib/utils";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type SectionCardProps = {
  /**
   * Section title. Rendered inside the card's padding via `<SectionHeading>`
   * on the card-title rung (13px semibold sentence case, no ruled band —
   * ADR-0016). Omit for a bounded surface with no title.
   */
  title?: React.ReactNode;
  /**
   * Optional one-line clarifier under the title in the bar. Passed through to
   * `<SectionHeading>`.
   */
  description?: React.ReactNode;
  /**
   * Optional right-aligned controls in the title bar (a small ghost button, a
   * count `<Badge>`, a status chip). Size them to the bar: `size="sm"` with
   * `className="-my-1.5 h-7 text-xs"` keeps the bar height stable.
   */
  actions?: React.ReactNode;
  /**
   * Content layout.
   * - `false` (default): content is wrapped in `px-5 py-4` padding — for
   *   free-form content (prose, field groups, custom panels).
   * - `true`: content renders flush to the section edges — for ruled lists and
   *   embedded tables that manage their own padding and dividers.
   */
  flush?: boolean;
  /**
   * Surface weight.
   * - `"default"`: flat hairline card — `border`, no shadow — for primary
   *   data sections.
   * - `"muted"`: muted background, no shadow — for the lightest sections
   *   (reference panels).
   */
  tone?: "default" | "muted";
  /**
   * Card chrome.
   * - `true` (default): the bounded card — `rounded-surface border` + tone surface.
   * - `false`: chromeless — drop the border/rounding/background/shadow and keep
   *   only the title + body padding. Used when the section renders
   *   inside an already-bounded surface that owns separation via hairline
   *   dividers (e.g. a `<DetailOverviewShell>`'s rail). Gutters (`px-5 py-*`)
   *   are preserved so the framed rail keeps consistent padding; only the
   *   outer card is dropped.
   */
  chrome?: boolean;
  children: React.ReactNode;
  className?: string;
} & Pick<React.HTMLAttributes<HTMLElement>, "id"> &
  React.AriaAttributes & {
    /** Identity hooks only (`data-slot`, `data-tone`) — never appearance. */
    [data: `data-${string}`]: string | undefined;
  };

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * SectionCard — the canonical titled bounded section.
 *
 * A bounded card with an optional title inside its padding (built from
 * `<SectionHeading>` on the card-title rung, no ruled band — ADR-0016) and a
 * flush-or-padded body, graded by `tone`. This is
 * the single source of the "titled section" look: a heading is bound to its
 * content as one block, never floating above a detached card.
 *
 * Composed by every archetype that needs a titled content block —
 * `<DetailSection>` (detail-overview), grouped-list groups, and form-page
 * field groups all wrap this. Iterating the section look baseline-wide is one
 * edit here.
 *
 * Do not reach for the shadcn `<Card>` family at section level — `SectionCard`
 * IS the section boundary. `<Card>` remains fine for smaller surfaces nested
 * inside a section's body.
 */
export function SectionCard({
  title,
  description,
  actions,
  flush = false,
  tone = "default",
  chrome = true,
  children,
  className,
  ...rest
}: SectionCardProps): React.ReactElement {
  const nested = React.useContext(RaisedSurfaceContext);
  // First card of a stack body: the page's band rides above the title bar.
  const lead = React.useContext(ToolbarLeadContext);
  const leadBand = lead != null && <BandChrome>{lead}</BandChrome>;
  const hasBar = title !== undefined;
  const bar = (
    <SectionHeadingInCardContext.Provider value={true}>
      <SectionHeading title={title} description={description} actions={actions} />
    </SectionHeadingInCardContext.Provider>
  );
  // A titled section owns its region's heading: a shell inside draws none.
  // Under an in-padding title the body drops its top padding: the title's
  // `pb-3` is the gap, so title and content read as one block (ADR-0016).
  const body = flush ? children : (
    <div className={chrome ? (hasBar ? "px-5 pb-4" : "px-5 py-4") : "px-5"}>{children}</div>
  );
  const content = (
    <ToolbarLeadContext.Provider value={null}>
      {hasBar ? <HeadingHostContext.Provider value={true}>{body}</HeadingHostContext.Provider> : body}
    </ToolbarLeadContext.Provider>
  );

  // Chromeless (embedded in an already-bounded surface, e.g. the unified rail):
  // no card, and the title sits over the content in one gutter, separated from
  // its neighbours only by the host surface's hairline dividers. Symmetric `py-4`
  // keeps each divider floating in whitespace.
  if (!chrome) {
    return (
      <section {...rest} className={cn("py-4", className)}>
        {leadBand}
        {hasBar && <div className="mb-3 px-5">{bar}</div>}
        {content}
      </section>
    );
  }

  // Raised surface on the canvas: a hairline border. Nested in another raised
  // surface it drops border and fill (no card-in-card, ADR-0015).
  return (
    <section
      data-surface="raised"
      {...rest}
      className={cn(
        // relative: contain absolute descendants (sr-only) so the clip holds.
        "relative overflow-hidden rounded-surface",
        !nested && "border",
        !nested && (tone === "muted" ? "bg-muted/40" : "bg-surface-raised text-card-foreground"),
        className,
      )}
    >
      <RaisedSurfaceContext.Provider value={true}>
        {leadBand}
        {hasBar && (
          <div className="px-5 pb-3 pt-4">{bar}</div>
        )}
        {content}
      </RaisedSurfaceContext.Provider>
    </section>
  );
}

SectionCard.displayName = "SectionCard";
