"use client";
import * as React from "react";
import type { ClassValue } from "clsx";
import { RaisedSurfaceContext, useRaisedChrome } from "./surface";
import { BandChrome, ToolbarLeadContext } from "./ToolbarBand";
import { cn } from "../../lib/utils";

export type SurfaceFrameProps = {
  children: React.ReactNode;
  /**
   * Ruled toolbar band — the frame's first band, rendered in
   * `BandChrome` (the frame owns the band's chrome). Pass `null` for
   * "no toolbar" to skip the band. The shell composes the band's INNER layout
   * (flex rows, gap) — the frame does not prescribe it.
   */
  toolbar?: React.ReactNode;
  /** Passthrough for structural classes — width presets etc. Appearance is
   * NOT a frame prop (ADR-0004): the chrome string is fixed here. */
  className?: ClassValue;
};

/**
 * SurfaceFrame — the canonical bounded surface `PageFrame` mounts (ADR-0008:
 * untitled — the page title lives in `PageHeader`, never on the frame): a flat `overflow-clip rounded-surface border bg-surface-raised` card (no
 * shadow; a hairline border on the canvas, none when nested — ADR-0015) with the ruled `BandChrome` toolbar band as its one slot.
 *
 * This is the shell-level peer of `<SectionCard>` (the section-level bounded
 * surface): one frame, one owner of the chrome string — the four
 * independent spellings of "the card" the copy had produced (`shadow-sm` in
 * detail-overview, `overflow-x-auto` in matrix-grid) are one here. The shadcn
 * `<Card>` (`ui/card.tsx`) stays a vendored leaf, untouched (ADR-0004
 * distribution split — leaves are byte-identical across the fleet); the frame
 * does not compose it.
 *
 * The look is one edit: `useRaisedChrome` (`surface.ts`) plus the classes below.
 */
export function SurfaceFrame({
  children,
  toolbar,
  className,
}: SurfaceFrameProps): React.ReactElement {
  const chrome = useRaisedChrome();
  // First card of a stack body: the page's band is this frame's first band.
  const lead = React.useContext(ToolbarLeadContext);
  const band = toolbar ?? lead;
  const body = (
    <ToolbarLeadContext.Provider value={null}>
      {band != null && <BandChrome>{band}</BandChrome>}
      {children}
    </ToolbarLeadContext.Provider>
  );

  // Raised surface: a hairline border on the canvas; nested in another raised
  // surface it drops border and fill (ADR-0015).
  return (
    <div
      data-surface="raised"
      className={cn(
        // relative: the frame is the containing block of absolute descendants
        // (sr-only labels), so its overflow clips them instead of them
        // widening the page.
        "relative rounded-surface",
        chrome,
        // clip, not hidden: the frame is no scroll container, so a sticky
        // descendant (the detail-overview rail) sticks to the page.
        "overflow-clip",
        className,
      )}
    >
      <RaisedSurfaceContext.Provider value={true}>{body}</RaisedSurfaceContext.Provider>
    </div>
  );
}

SurfaceFrame.displayName = "SurfaceFrame";
