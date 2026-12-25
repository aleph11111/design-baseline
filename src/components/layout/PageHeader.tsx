"use client";
import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { HeadingRow, unbreakableWords } from "./HeadingRow";
import { useLabels } from "../../lib/labels";
import { cn } from "../../lib/utils";
import { useTouchTarget } from "../ui/toolbar-band";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** The h1's type step: `"display"` (ADR-0007 §2, every page) or `"document"`
 *  (one step smaller, for a document page whose header must stay short). */
export type PageTitleStep = "display" | "document";

export type PageHeaderProps = {
  /**
   * Page title. Always present. Rendered as an `<h1>` at the canonical
   * `text-display-title font-semibold tracking-tight` (ADR-0007's display
   * step) — the single title treatment shared by every archetype header in
   * the baseline.
   */
  title: React.ReactNode;
  /**
   * Optional secondary content below the title (status hint, parent-entity
   * link, created date). Rendered in a `<div>` at `text-xs
   * text-muted-foreground`, so block content (several lines, nested `<div>`s)
   * is valid as well as a plain string.
   */
  subtitle?: React.ReactNode;
  /**
   * Optional decorative icon, rendered to the left of the title at
   * `h-6 w-6 text-muted-foreground`. Pass a lucide-react icon component.
   */
  icon?: React.ComponentType<{ className?: string }>;
  /**
   * Optional status badges, rendered inline to the RIGHT of the title (same
   * row, wrapping). Use for an entity's status dimensions (order: paid /
   * shipped; deal: stage / forecast) — this is the "one home for status" the
   * detail-overview acceptance gate prescribes. Pass `<Badge>`s. Distinct from
   * `actions` (interactive) — badges are read-only state.
   */
  badges?: React.ReactNode;
  /**
   * Optional right-aligned actions row. Each child should be a `<Button>` or
   * `<Link>`. Action buttons MUST NOT be mixed into the title line — they go
   * here. Some archetypes (form-page, crud-dialog) forbid header actions
   * entirely and own a footer instead; those wrappers simply don't expose
   * this slot.
   *
   * Pages never pass this directly: they pass typed actions to `PageFrame`,
   * which enforces the hierarchy (≤ 1 primary + 2 secondary inline, the rest
   * and every destructive action in one `⋯` menu) and renders the result here.
   */
  actions?: React.ReactNode;
  /**
   * Optional back link, rendered as a "← Back" affordance above the title row.
   * Pass only when the page is a leaf with no breadcrumb/section nav of its
   * own (typical for a form-page route).
   */
  backHref?: string;
  /** Label for the back link. Defaults to "Back". */
  backLabel?: string;
  /**
   * Optional render function for the back link, to wire a framework router's
   * `<Link>` without leaking the dependency into the baseline. Defaults to a
   * plain `<a>`.
   */
  renderBackLink?: (href: string, label: string) => React.ReactNode;
  /** The title's type step; `"document"` = 24px. Set by `PageFrame` for the
   *  shell that asks for it (transaction-document), never by a page. */
  titleStep?: PageTitleStep;
  className?: string;
};

// ---------------------------------------------------------------------------
// Back link
// ---------------------------------------------------------------------------

/** The back link's node, or `null`. `PageFrame` renders it itself above a record's lead. */
export function useBackLink({
  backHref,
  backLabel: backLabelProp,
  renderBackLink,
}: Pick<PageHeaderProps, "backHref" | "backLabel" | "renderBackLink">): React.ReactNode {
  const L = useLabels();
  const touchTarget = useTouchTarget();
  if (!backHref) return null;
  const backLabel = backLabelProp ?? L.back;
  if (renderBackLink) return renderBackLink(backHref, backLabel);
  return (
    <a
      href={backHref}
      className={cn("inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground", touchTarget)}
    >
      <ChevronLeft className="h-4 w-4" />
      {backLabel}
    </a>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * PageHeader — the canonical page title block for the baseline.
 *
 * This is the single source of truth for page-level header typography. The
 * h1 rung owns its element and its scale — the display step (ADR-0007 §2),
 * the fleet's one focal point on a page; the shared row layout comes from
 * `HeadingRow` — the one place the page-title family's layout markup lives,
 * so iterating the header is one edit, baseline-wide.
 * Archetype shells never wrap it themselves: they render it through
 * `PageFrame`, which passes the page's title once (ADR-0008).
 *
 * Layout:
 *   [back link (optional)]
 *   [icon (optional)] [title]                              [actions (optional)]
 *   [subtitle (optional)]
 *
 * Breadcrumbs are NOT rendered here — they belong to the app shell or the
 * section layout, not the page header.
 */
export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  badges,
  actions,
  backHref,
  backLabel,
  renderBackLink,
  titleStep = "display",
  className,
}: PageHeaderProps): React.ReactElement {
  const backLink = useBackLink({ backHref, backLabel, renderBackLink });

  return (
    <HeadingRow
      heading={
        <h1 className={`${titleStep === "document" ? "text-2xl" : "text-display-title"} font-display font-semibold leading-tight tracking-tight text-foreground`}>
          {unbreakableWords(title)}
        </h1>
      }
      beforeRow={backLink}
      beforeHeading={
        Icon ? <Icon className="h-6 w-6 shrink-0 text-muted-foreground" /> : undefined
      }
      subtitle={subtitle}
      badges={badges}
      actions={actions}
      className={className}
    />
  );
}

PageHeader.displayName = "PageHeader";
