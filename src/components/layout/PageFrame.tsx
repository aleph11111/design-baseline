"use client";
import * as React from "react";
import type { ClassValue } from "clsx";
import { PageHeader, useBackLink, type PageHeaderProps, type PageTitleStep } from "./PageHeader";
import { NestedPageHeading } from "./NestedPageHeading";
import { SurfaceFrame } from "./SurfaceFrame";
import { BandChrome, ToolbarBand, ToolbarLeadContext, has, type FilterLabels } from "./ToolbarBand";
import { HeadingHostContext } from "../ui/heading-host";
import { PageFrameContext, RaisedSurfaceContext } from "./surface";
import { cn } from "../../lib/utils";
import { LeadHeading, LeadPanel, type PageLead, type RecordLead } from "./LeadPanel";
import { collapseSecondary, demotePrimary, renderHeaderActions, type HeaderActions } from "./HeaderActions";

export type PageFrameProps = {
  /** The page title — passed once. Renders as the `PageHeader` `<h1>`
   *  (nested: the `NestedPageHeading` `<h2>`). */
  title: React.ReactNode;
  /** Compact metadata under the title. */
  subtitle?: React.ReactNode;
  /** Read-only status `<Badge>`s next to the title. */
  badges?: React.ReactNode;
  /** Decorative title icon. Not rendered when nested: the parent page owns
   *  the icon and the back link. */
  icon?: PageHeaderProps["icon"];
  /** Back link (top-level page only). */
  backHref?: string;
  backLabel?: string;
  renderBackLink?: PageHeaderProps["renderBackLink"];
  /**
   * Header actions — verbs on the whole page or document: the one primary
   * action (create included), export, print. Pass the typed form
   * `{ primary, secondary, menu }`; the frame enforces the hierarchy on every
   * path (default, nested, host-titled): at most one primary and two
   * secondary buttons inline, the rest behind one `⋯` menu, and any
   * `destructive` action only inside that menu. Page-header actions only —
   * form/dialog footers keep Delete at their left edge (PLACEMENT.md).
   */
  actions?: HeaderActions;
  /**
   * The frame's toolbar band, left side — everything that **scopes** the body:
   * search, filters, scoping selectors, tabs. Keep these controls **controlled**
   * (value held by the page): below `md` they render inside the filter sheet,
   * which unmounts on close, and the band remounts when the viewport crosses
   * `md` — uncontrolled local state (a search draft) would be lost.
   */
  toolbar?: React.ReactNode;
  /**
   * A control that switches **what** the page shows (a `SegmentedControl`
   * over Plan · Checkliste · …), as opposed to scoping it. Renders first in
   * the band; below `md` it stays visible above the filter row (scrolling
   * sideways when it overflows) instead of moving into the filter sheet.
   */
  viewSwitch?: React.ReactNode;
  /** Below `md`: how many `toolbar` filters hold a non-default value — shown
   *  on the Filter button. */
  filterCount?: number;
  /** Below `md`: a one-line summary of the active filter values
   *  (`"2026 · Ist · Alle Kostenstellen"`), truncated beside the Filter button. */
  filterSummary?: React.ReactNode;
  /** Below `md`: resets every `toolbar` filter — renders the sheet's reset
   *  action. */
  onResetFilters?: () => void;
  /** Copy of the mobile filter sheet. English defaults; override per page. */
  filterLabels?: FilterLabels;
  /** The result count, right side of the toolbar band, in the canonical muted
   *  treatment. Pass the formatted string (`"12 results"`). */
  count?: React.ReactNode;
  /**
   * Shell-owned slot only (internal — not in `PageShellFrameProps`, so a page
   * never sees it and no shell consumer can route it): free-form controls in
   * the band's right cluster, between the count and the View menu. The
   * settings-table shell passes its free-form bulk-write node here; the
   * shell's create action stays a typed `primary` in `actions` (ADR-0008).
   * Below `md` it rides its own wrapping row so a wide cluster never
   * overflows the phone.
   */
  trailing?: React.ReactNode;
  /**
   * Display options that change **how** the body is shown without re-scoping
   * it (decimals, KPI rows, show-zero rows, density). Pass
   * `DropdownMenuCheckboxItem`s / `DropdownMenuRadioGroup`s — the frame renders
   * them as one "View" menu at the far right of the toolbar band.
   */
  viewOptions?: React.ReactNode;
  /** Label of the view-options trigger. */
  viewOptionsLabel?: string;
  /** The body — rendered inside the page's one raised surface, or, with
   *  `body="stack"`, one raised card per child. */
  children: React.ReactNode;
  /**
   * Body shape (ADR-0015). `"frame"` (default): one raised surface holds the
   * band and the body. `"stack"`: each child is its own raised card on the
   * canvas, and the toolbar band rides on the first card. Chosen by the
   * archetype shell, never a page call site — not in `PageShellFrameProps`.
   * Ignored when the `PageFrame` is nested or host-titled.
   */
  body?: "frame" | "stack";
  /**
   * The header's title step. `"display"` (default): the display-step h1 under
   * the page inset. `"document"`: a document page's short header — the h1 one
   * step smaller and a tighter gap to the body (transaction-document). Chosen by the archetype shell, never a
   * page call site — not in `PageShellFrameProps`. Ignored when nested or
   * host-titled.
   */
  titleStep?: PageTitleStep;
  /**
   * Shell-owned slot (not in `PageShellFrameProps`): the page's one lead
   * (ADR-0020 §2), typed and forwarded only by a shell whose contract has it.
   * With a `title` of its own (`PageLead`) it renders between the page header
   * and the body. Without one (`RecordLead`) it holds the page header itself:
   * the `h1`, badges and actions render inside it, the primary inline and every
   * other action behind `⋯`. Ignored when nested or host-titled: the parent
   * owns the page.
   */
  lead?: PageLead | RecordLead;
  /** Structural classes on the page root (width presets, the full-bleed
   *  marker). Never appearance (ADR-0004). */
  className?: ClassValue;
};

/**
 * The `PageFrame` slots a full-frame page shell takes and forwards: every
 * page-facing slot except the body, the structural root class, the
 * back-link/icon header chrome (detail and form pages pick those by
 * contract), and the internal shell-only `trailing` band slot (a shell
 * composes it directly; a page or shell consumer never routes it through).
 * An `Omit`, not a `Pick`, so a new page-facing `PageFrame` slot reaches
 * every shell built from it.
 */
export type PageShellFrameProps = Omit<
  PageFrameProps,
  | "children"
  | "className"
  | "body"
  | "titleStep"
  | "icon"
  | "backHref"
  | "backLabel"
  | "renderBackLink"
  | "trailing"
  | "lead"
>;

/**
 * Runtime key set of `PageShellFrameProps`. `Record<keyof …, true>` makes it exhaustive: a new
 * frame slot without a key here fails typecheck. A shell splits its props with
 * `splitShellFrameProps` so body props reach the body without a per-prop forward.
 */
export const PAGE_SHELL_FRAME_KEYS = {
  title: true,
  subtitle: true,
  badges: true,
  actions: true,
  toolbar: true,
  viewSwitch: true,
  filterCount: true,
  filterSummary: true,
  onResetFilters: true,
  filterLabels: true,
  count: true,
  viewOptions: true,
  viewOptionsLabel: true,
} satisfies Record<keyof PageShellFrameProps, true>;

/** Split `props` into the frame-slot props and everything else (the body's props). */
export function splitShellFrameProps<P extends object>(
  props: P,
): { frame: Pick<P, Extract<keyof P, keyof PageShellFrameProps>>; body: Omit<P, keyof PageShellFrameProps> } {
  const frame: Record<string, unknown> = {};
  const body: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    (k in PAGE_SHELL_FRAME_KEYS ? frame : body)[k] = v;
  }
  return { frame, body } as never;
}

/**
 * PageFrame — the one way a page is built (ADR-0008): the `PageHeader` on the
 * canvas, then one untitled raised surface whose first band is the toolbar,
 * then the body. Every page archetype shell renders through it, so the title
 * exists once and every control has exactly one home.
 *
 * ```
 * PageHeader  title · subtitle · badges                          [actions]
 * ┌ surface ───────────────────────────────────────────────────────────┐
 * │ toolbar (scoping)                          count · [View ▾]        │
 * ├────────────────────────────────────────────────────────────────────┤
 * │ body                                                               │
 * └────────────────────────────────────────────────────────────────────┘
 * ```
 */
export function PageFrame({
  title,
  subtitle,
  badges,
  icon,
  backHref,
  backLabel,
  renderBackLink,
  actions: actionsProp,
  toolbar,
  viewSwitch,
  filterCount,
  filterSummary,
  onResetFilters,
  filterLabels,
  count,
  trailing,
  viewOptions,
  viewOptionsLabel,
  children,
  className,
  body = "frame",
  titleStep = "display",
  lead,
}: PageFrameProps): React.ReactElement {
  // `renderHeaderActions` returns `null` when nothing would render; `has(actions)`
  // treats that as absent, so the host-titled / nested / default paths keep the
  // same rendering for an empty typed object as the old `undefined` did.
  const actions = actionsProp ? renderHeaderActions(actionsProp) ?? undefined : undefined;
  const backLink = useBackLink({ backHref, backLabel, renderBackLink });
  const nested = React.useContext(PageFrameContext);
  const hostTitled = React.useContext(HeadingHostContext);

  const hasBand = has(toolbar) || has(viewSwitch) || has(count) || has(trailing) || has(viewOptions);
  const band = hasBand ? (
    <ToolbarBand
      toolbar={toolbar}
      viewSwitch={viewSwitch}
      filterCount={filterCount}
      filterSummary={filterSummary}
      onResetFilters={onResetFilters}
      filterLabels={filterLabels}
      count={count}
      trailing={trailing}
      viewOptions={viewOptions}
      viewOptionsLabel={viewOptionsLabel}
    />
  ) : null;

  if (hostTitled) {
    // The host already titles this region — a dialog / drawer (DialogTitle /
    // SheetTitle) or a titled SectionCard — and is the raised surface
    // (ADR-0008). Only the band and the body render; header actions stay
    // reachable in a plain row.
    return (
      <div className={cn("flex flex-col", className)}>
        {has(actions) && <div className="flex justify-end gap-2 px-4 pb-3">{actions}</div>}
        {band && <BandChrome>{band}</BandChrome>}
        <PageFrameContext.Provider value={true}>
          <RaisedSurfaceContext.Provider value={true}>{children}</RaisedSurfaceContext.Provider>
        </PageFrameContext.Provider>
      </div>
    );
  }

  if (nested) {
    // Joins the parent's surface: a nested heading, then the band, then the
    // body — no second raised surface, no second h1.
    return (
      <div className={cn("flex flex-col", className)}>
        <NestedPageHeading
          title={title}
          subtitle={subtitle}
          badges={badges}
          actions={actions}
          className="px-5 pt-4 pb-3"
        />
        {band && <BandChrome>{band}</BandChrome>}
        {children}
      </div>
    );
  }

  const ownTitle = lead && "title" in lead ? lead : undefined;
  const recordLead = ownTitle ? undefined : lead;
  const leadActions =
    actionsProp && recordLead ? collapseSecondary(actionsProp)
      : actionsProp && ownTitle?.action ? demotePrimary(actionsProp)
        : undefined;
  const header = (
    <PageHeader
      titleStep={titleStep}
      title={title}
      subtitle={subtitle}
      badges={badges}
      icon={icon}
      backHref={recordLead ? undefined : backHref}
      backLabel={backLabel}
      renderBackLink={renderBackLink}
      actions={leadActions ? renderHeaderActions(leadActions) ?? undefined : actions}
    />
  );

  return (
    <div
      className={cn(
        titleStep === "document" ? "space-y-4" : "space-y-6",
        className,
      )}
    >
      {recordLead ? (
        <div className="space-y-1.5">
          {backLink && <div>{backLink}</div>}
          <LeadPanel line={recordLead.line} header={header} content={recordLead.content} />
        </div>
      ) : (
        header
      )}
      {ownTitle && (
        <LeadPanel
          line={ownTitle.line}
          header={<LeadHeading title={ownTitle.title} action={ownTitle.action} renderLink={ownTitle.renderLink} />}
          content={ownTitle.content}
        />
      )}
      <PageFrameContext.Provider value={true}>
        {body === "stack" ? (
          <RaisedSurfaceContext.Provider value={false}>
            <div data-page-body="stack" className="flex flex-col gap-4 md:gap-5">{stackChildren(children, band)}</div>
          </RaisedSurfaceContext.Provider>
        ) : (
          <SurfaceFrame toolbar={band}>
            {children}
          </SurfaceFrame>
        )}
      </PageFrameContext.Provider>
    </div>
  );
}

PageFrame.displayName = "PageFrame";

/** The stack body's children, with the toolbar band handed to the first only. */
function stackChildren(children: React.ReactNode, band: React.ReactNode): React.ReactNode {
  const [first, ...rest] = React.Children.toArray(children);
  // No renderable child (every group hidden by a search): the band still needs a card.
  if (first === undefined) return band != null ? <SurfaceFrame toolbar={band}>{null}</SurfaceFrame> : null;
  return (
    <>
      <ToolbarLeadContext.Provider value={band}>{first}</ToolbarLeadContext.Provider>
      {rest}
    </>
  );
}

/** Re-exported for tests and consumers; defined with the band that applies it. */
export { MAX_INLINE_FIELDS } from "./ToolbarBand";
