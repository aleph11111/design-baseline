"use client";
import * as React from "react";
import { PhoneFrame, type PhoneAction, type PhoneFrameProps } from "../../layout/PhoneFrame";
import { Button } from "../../ui/button";
import { ProgressPath, type ProgressPathStep } from "../../layout/ProgressPath";
import { Progress } from "../../ui/progress";
import { cn } from "../../../lib/utils";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

/** Where the case stands: a 0–100 value or the real steps, plus the current phase, read as one line. */
export type PhoneStatusProgress = (
  | {
      /** Percent complete, 0–100. */
      value: number;
      steps?: undefined;
    }
  | {
      /** The real steps, drawn as a path. Pick this over `value` whenever the steps are known. */
      steps: readonly ProgressPathStep[];
      value?: undefined;
    }
) & {
  /** The current phase ("Phase 3 of 5: treatment"); also the accessible name of the bar or path. */
  label: string;
  /** Optional context line under it ("Next phase from March"). */
  hint?: React.ReactNode;
};

type PhoneStatusCardBase = {
  /** Stable key. */
  id: string;
  title?: React.ReactNode;
  /** Short prose, clamped to three lines so a long note never pushes the actions out of view. */
  note?: React.ReactNode;
  /** Free body under the note (a compact chart, a small diagram). Must fit the phone column. */
  children?: React.ReactNode;
};

/** A card action: a button (`onClick`), or a real link when `href` is set. */
export type PhoneStatusAction = PhoneAction & {
  /** Navigates here as a link (open-in-new-tab, link role). Disabled or pending, it renders non-navigable. */
  href?: string;
};

/** A plain status card: zero, one or two actions (details, reschedule). */
export type PhoneStatusInfoCard = PhoneStatusCardBase & {
  accent?: false;
  actions?: readonly [PhoneStatusAction] | readonly [PhoneStatusAction, PhoneStatusAction];
};

/** The accented decision card: it asks one real question and carries exactly one CTA. */
export type PhoneStatusDecisionCard = PhoneStatusCardBase & {
  accent: true;
  title: React.ReactNode;
  action: PhoneStatusAction;
};

export type PhoneStatusCard = PhoneStatusInfoCard | PhoneStatusDecisionCard;

export type PhoneStatusOverviewShellProps = {
  /** The screen's title, in the sticky header. */
  title: PhoneFrameProps["title"];
  /** Name and session actions above the title (the practice; switch person, sign out). Scrolls away. */
  line?: PhoneFrameProps["line"];
  back?: PhoneFrameProps["back"];
  /** Icon buttons right of the title (switch person, sign out); they stay pinned while the cards scroll. */
  headerActions?: PhoneFrameProps["headerActions"];
  /** Optional progress under the title, on the same header surface. Scrolls away; the title row stays. */
  progress?: PhoneStatusProgress;
  /** The cards, top to bottom. No cards and no progress renders the empty state. */
  cards: PhoneStatusCard[];
  isLoading?: boolean;
  /** Load error: the shared error state. */
  error?: unknown;
  onRetry?: () => void;
  /** Empty-state text. Default: the labels preset's empty line. */
  emptyMessage?: string;
  /** Overrides for the state-plane copy. */
  labels?: ListStateLabels;
  /** Renders a card action's `href` with the router's own link; default a plain `<a href>`. */
  renderLink?: (href: string, children: React.ReactNode) => React.ReactElement;
};

const defaultLink = (href: string, children: React.ReactNode) => <a href={href}>{children}</a>;

function CardAction({
  action,
  variant,
  renderLink,
}: {
  action: PhoneStatusAction;
  variant: "default" | "outline";
  renderLink?: PhoneStatusOverviewShellProps["renderLink"];
}) {
  const label = <span className="truncate">{action.label}</span>;
  const className = "min-w-0 flex-1 px-4";
  if (action.href == null) {
    return (
      <Button
        type="button"
        variant={variant}
        size="lg"
        className={className}
        onClick={action.onClick}
        disabled={action.disabled || action.pending}
        aria-busy={action.pending || undefined}
      >
        {label}
      </Button>
    );
  }
  const inert = action.disabled || action.pending;
  return (
    <Button
      asChild
      variant={variant}
      size="lg"
      className={cn(className, inert && "pointer-events-none opacity-50")}
      aria-busy={action.pending || undefined}
    >
      {inert ? (
        <a role="link" aria-disabled="true" tabIndex={-1}>
          {label}
        </a>
      ) : (
        (renderLink ?? defaultLink)(action.href, label)
      )}
    </Button>
  );
}

function StatusCard({ card, renderLink }: { card: PhoneStatusCard; renderLink?: PhoneStatusOverviewShellProps["renderLink"] }) {
  const headingId = React.useId();
  const actions = card.accent ? [card.action] : (card.actions ?? []);
  return (
    <section
      data-slot="phone-status-card"
      data-accent={card.accent || undefined}
      aria-labelledby={card.title != null ? headingId : undefined}
      // Invalid while `--attention-foreground` is unset, so the note then falls back to the muted ink.
      style={card.accent ? ({ "--note-ink": "var(--attention-foreground) / 0.85" } as React.CSSProperties) : undefined}
      className={cn(
        "rounded-surface border p-4",
        card.accent
          ? "border-attention-border bg-attention text-attention-foreground"
          : "border-border bg-card text-card-foreground",
      )}
    >
      {card.title != null && (
        <h2 id={headingId} className="min-w-0 break-words text-base font-semibold">
          {card.title}
        </h2>
      )}
      {card.note != null && (
        <p data-slot="phone-status-note" className={cn("line-clamp-3 break-words text-sm text-[hsl(var(--note-ink,var(--muted-foreground)))]", card.title != null && "mt-1")}>
          {card.note}
        </p>
      )}
      {card.children != null && (
        <div data-slot="phone-status-body" className="mt-3 min-w-0 overflow-hidden">
          {card.children}
        </div>
      )}
      {actions.length > 0 && (
        <div data-slot="phone-status-actions" className="mt-4 flex gap-2">
          {actions.map((a, i) => (
            <CardAction key={i} action={a} renderLink={renderLink} variant={i === actions.length - 1 ? "default" : "outline"} />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * phone-status-overview — a read-only status screen on the phone surface: an
 * optional progress header (value + current phase) over an ordered stack of
 * cards, each with an optional title, a clamped note, a free body and its own
 * actions; one accented decision card carries exactly one CTA. No bottom action
 * bar. Renders through `PhoneFrame` inside `PhoneShell` (ADR-0019).
 */
export function PhoneStatusOverviewShell({
  title,
  line,
  back,
  headerActions,
  progress,
  cards,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  labels,
  renderLink,
}: PhoneStatusOverviewShellProps): React.ReactElement {
  const phase = resolveListState({ isLoading, error, isEmpty: cards.length === 0 && !progress });
  return (
    <PhoneFrame
      title={title}
      line={line}
      back={back}
      headerActions={headerActions}
      band={
        phase === "content" && progress ? (
          <div
            data-slot="phone-status-progress"
            className={cn("space-y-2", progress.steps && "md:flex md:flex-row-reverse md:items-center md:justify-between md:gap-10 md:space-y-0")}
          >
            {progress.steps && <ProgressPath steps={progress.steps} label={progress.label} className="md:shrink md:basis-[30rem]" />}
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium">{progress.label}</p>
              {progress.value != null && (
                <Progress
                  value={Math.min(100, Math.max(0, progress.value))}
                  aria-label={progress.label}
                  aria-valuetext={progress.label}
                  className="h-2 md:max-w-[40rem]"
                />
              )}
              {progress.hint != null && <p className="text-xs text-muted-foreground">{progress.hint}</p>}
            </div>
          </div>
        ) : undefined
      }
    >
      {phase === "content" ? (
        // From `md` two text columns: the cards fill the first, then the second, so reading
        // and focus order stay the source order and no row leaves a gap.
        <div
          data-slot="phone-status-overview"
          className="flex flex-col gap-3 md:-mb-3 md:block md:columns-2 md:[&>*]:mb-3 md:[&>*]:break-inside-avoid"
        >
          {cards.map((c) => (
            <StatusCard key={c.id} card={c} renderLink={renderLink} />
          ))}
        </div>
      ) : (
        <ListStateView phase={phase} error={error} onRetry={onRetry} emptyMessage={emptyMessage} labels={labels} />
      )}
    </PhoneFrame>
  );
}

PhoneStatusOverviewShell.displayName = "PhoneStatusOverviewShell";
