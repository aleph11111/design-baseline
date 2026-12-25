"use client";
import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  XCircle,
} from "lucide-react";
import {
  PhoneFrame,
  type PhoneAction,
  type PhoneFrameProps,
} from "../../layout/PhoneFrame";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";
import type { WorkflowStep, WorkflowTone } from "../shared/workflowStep";

/** One label/value fact on a card ("Box" → "A-12"). */
export type PhoneDetailFact = {
  label: string;
  value: React.ReactNode;
};

/** Plain text of a node (strings, numbers, arrays and element children), for de-duplicating announcements. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

/**
 * A card's status chip: the record's state as a label plus its attention tone
 * (the shared workflow tone — routine → `default`, a problem to resolve →
 * `warning`, failed or blocked → `danger`, complete → `success`; omitted →
 * `default`).
 */
export type PhoneDetailStatus = Pick<WorkflowStep, "label" | "tone">;

/** One tappable row of a card's link-row body: a status icon, a label, an optional secondary line. */
export type PhoneDetailRow = {
  /** Stable key. */
  id: string;
  label: React.ReactNode;
  /** Secondary text under the label. */
  secondary?: React.ReactNode;
  /** The row's state: its tone picks the status icon, its label is read by assistive tech (the icon is decorative). */
  status?: PhoneDetailStatus;
  /** Where the row navigates. */
  href: string;
};

/**
 * One card of the stack. The body is label/value `facts`, link `rows`, and/or
 * free `content` (in that order). `collapsible` turns the header into a toggle.
 */
export type PhoneDetailCard = {
  /** Stable key. */
  id: string;
  title: React.ReactNode;
  status?: PhoneDetailStatus;
  facts?: PhoneDetailFact[];
  /** Link-row body: each row navigates to its `href`. */
  rows?: PhoneDetailRow[];
  /**
   * Prose body: consumer-supplied content (short text with headings). Wraps
   * inside the card. With `collapsible` and `defaultOpen: false` it is a
   * disclosure for long-form text.
   */
  content?: React.ReactNode;
  /** The header toggles the body open and closed. */
  collapsible?: boolean;
  /** Initial state of a collapsible card; default open. Ignored when not `collapsible`. */
  defaultOpen?: boolean;
  /** Called with the new state when the user toggles a collapsible card. */
  onOpenChange?: (open: boolean) => void;
};

export type PhoneDetailStackShellProps = {
  /** The record's name, in the sticky header. */
  title: React.ReactNode;
  /** Name and session actions above the title. Scrolls away. */
  line?: PhoneFrameProps["line"];
  /** Back control left of the title; the consumer routes. */
  back?: PhoneFrameProps["back"];
  /** The cards, top to bottom. An empty list renders the empty state. */
  cards: PhoneDetailCard[];
  /**
   * The one primary action, pinned above the bottom navigation. Omitted → no
   * action bar. Shown only once the record has loaded (not while loading, on a
   * load error or when empty).
   */
  action?: PhoneAction;
  /** The action's error, inline above the bar; the bar stays. */
  actionError?: React.ReactNode;
  /** The record is loading: the shared loading state, never a full-page spinner. */
  isLoading?: boolean;
  /** Load error: the shared error state. */
  error?: unknown;
  /** Retry for the error state. */
  onRetry?: () => void;
  /** Empty-state text. Default: the labels preset's empty line. */
  emptyMessage?: string;
  /**
   * Renders a row's link, so a client-routed app keeps its router's navigation
   * (and prefetch). Default: a plain anchor.
   */
  renderLink?: (href: string, children: React.ReactNode) => React.ReactElement;
  /** Overrides for the state-plane copy. */
  labels?: ListStateLabels;
};

const BADGE: Record<
  WorkflowTone,
  "secondary" | "warning" | "destructive" | "success"
> = {
  default: "secondary",
  warning: "warning",
  danger: "destructive",
  success: "success",
};

const ROW_ICON: Record<
  WorkflowTone,
  { Icon: typeof Circle; className: string }
> = {
  default: { Icon: Circle, className: "text-muted-foreground" },
  warning: { Icon: AlertTriangle, className: "text-status-warning-fg" },
  danger: { Icon: XCircle, className: "text-status-danger-fg" },
  success: { Icon: CheckCircle2, className: "text-status-success-fg" },
};

const defaultLink = (href: string, children: React.ReactNode) => (
  <a href={href}>{children}</a>
);

function DetailCard({
  card,
  renderLink,
}: {
  card: PhoneDetailCard;
  renderLink?: PhoneDetailStackShellProps["renderLink"];
}) {
  const headingId = React.useId();
  const bodyId = React.useId();
  const [open, setOpen] = React.useState(card.defaultOpen ?? true);
  const expanded = !card.collapsible || open;
  const status = card.status && (
    <Badge variant={BADGE[card.status.tone ?? "default"]}>
      {card.status.label}
    </Badge>
  );
  return (
    <section
      data-slot="phone-detail-card"
      aria-labelledby={headingId}
      className="rounded-surface border border-border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-start justify-between gap-3">
        <h2
          id={headingId}
          className="min-w-0 flex-1 break-words text-base font-semibold"
        >
          {card.collapsible ? (
            <Button
              type="button"
              variant="ghost"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => {
                setOpen(!open);
                card.onOpenChange?.(!open);
              }}
              className="h-auto min-h-11 w-full justify-between gap-3 whitespace-normal p-0 text-left text-base font-semibold hover:bg-transparent"
            >
              <span className="min-w-0 break-words">{card.title}</span>
              <ChevronDown
                aria-hidden
                className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </Button>
          ) : (
            card.title
          )}
        </h2>
        {card.collapsible
          ? status && (
              <span className="flex min-h-11 items-center">{status}</span>
            )
          : status}
      </div>
      <div id={bodyId} hidden={!expanded}>
        {card.facts && card.facts.length > 0 && (
          <dl className="mt-3 divide-y divide-border text-sm">
            {card.facts.map((f, i) => (
              <div
                key={`${i}-${f.label}`}
                className="flex items-baseline justify-between gap-4 py-2"
              >
                <dt className="shrink-0 text-muted-foreground">{f.label}</dt>
                <dd className="min-w-0 break-words text-right font-medium">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {card.rows && card.rows.length > 0 && (
          <ul className="mt-3 divide-y divide-border text-sm">
            {card.rows.map((r) => {
              const { Icon, className } = ROW_ICON[r.status?.tone ?? "default"];
              return (
                <li key={r.id} className="[&>a]:block">
                  {(renderLink ?? defaultLink)(
                    r.href,
                    <span className="flex min-h-11 items-center gap-3 py-2">
                      <Icon
                        aria-hidden
                        className={`size-5 shrink-0 ${className}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block break-words font-medium">
                          {r.label}
                        </span>
                        {r.secondary && (
                          <span className="block break-words text-muted-foreground">
                            {r.secondary}
                          </span>
                        )}
                      </span>
                      {r.status &&
                        !textOf(r.secondary).includes(r.status.label) && (
                        <span className="sr-only">{r.status.label}</span>
                      )}
                    </span>,
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {card.content && (
          <div className="mt-3 min-w-0 break-words text-sm">{card.content}</div>
        )}
      </div>
    </section>
  );
}

/**
 * phone-detail-stack — a read-only record on the phone surface: a stack of
 * cards (title, status chip, label/value facts) under the back header, with at
 * most one primary action pinned above the bottom navigation. Renders through
 * `PhoneFrame` inside `PhoneShell` (ADR-0019).
 */
export function PhoneDetailStackShell({
  title,
  line,
  back,
  cards,
  action,
  actionError,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  labels,
  renderLink,
}: PhoneDetailStackShellProps): React.ReactElement {
  const phase = resolveListState({
    isLoading,
    error,
    isEmpty: cards.length === 0,
  });
  return (
    <PhoneFrame
      title={title}
      line={line}
      back={back}
      actions={
        action && phase === "content"
          ? { primary: action, error: actionError }
          : undefined
      }
    >
      {phase === "content" ? (
        <div data-slot="phone-detail-stack" className="flex flex-col gap-3">
          {cards.map((c) => (
            <DetailCard key={c.id} card={c} renderLink={renderLink} />
          ))}
        </div>
      ) : (
        <ListStateView
          phase={phase}
          error={error}
          onRetry={onRetry}
          emptyMessage={emptyMessage}
          labels={labels}
        />
      )}
    </PhoneFrame>
  );
}

PhoneDetailStackShell.displayName = "PhoneDetailStackShell";
