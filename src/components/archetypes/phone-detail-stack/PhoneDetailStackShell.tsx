"use client";
import * as React from "react";
import { PhoneFrame, type PhoneAction, type PhoneFrameProps } from "../../layout/PhoneFrame";
import { Badge } from "../../ui/badge";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";
import type { WorkflowStep, WorkflowTone } from "../shared/workflowStep";

/** One label/value fact on a card ("Box" → "A-12"). */
export type PhoneDetailFact = {
  label: string;
  value: React.ReactNode;
};

/**
 * A card's status chip: the record's state as a label plus its attention tone
 * (the shared workflow tone — routine → `default`, a problem to resolve →
 * `warning`, failed or blocked → `danger`, complete → `success`; omitted →
 * `default`).
 */
export type PhoneDetailStatus = Pick<WorkflowStep, "label" | "tone">;

/** One read-only card of the stack. */
export type PhoneDetailCard = {
  /** Stable key. */
  id: string;
  title: React.ReactNode;
  status?: PhoneDetailStatus;
  facts: PhoneDetailFact[];
};

export type PhoneDetailStackShellProps = {
  /** The record's name, in the sticky header. */
  title: React.ReactNode;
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
  /** Overrides for the state-plane copy. */
  labels?: ListStateLabels;
};

const BADGE: Record<WorkflowTone, "secondary" | "warning" | "destructive" | "success"> = {
  default: "secondary",
  warning: "warning",
  danger: "destructive",
  success: "success",
};

function DetailCard({ card }: { card: PhoneDetailCard }) {
  const headingId = React.useId();
  return (
    <section
      data-slot="phone-detail-card"
      aria-labelledby={headingId}
      className="rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={headingId} className="min-w-0 break-words text-base font-semibold">
          {card.title}
        </h2>
        {card.status && (
          <Badge variant={BADGE[card.status.tone ?? "default"]}>{card.status.label}</Badge>
        )}
      </div>
      {card.facts.length > 0 && (
        <dl className="mt-3 divide-y divide-border text-sm">
          {card.facts.map((f, i) => (
            <div key={`${i}-${f.label}`} className="flex items-baseline justify-between gap-4 py-2">
              <dt className="shrink-0 text-muted-foreground">{f.label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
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
  back,
  cards,
  action,
  actionError,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  labels,
}: PhoneDetailStackShellProps): React.ReactElement {
  const phase = resolveListState({ isLoading, error, isEmpty: cards.length === 0 });
  return (
    <PhoneFrame
      title={title}
      back={back}
      actions={action && phase === "content" ? { primary: action, error: actionError } : undefined}
    >
      {phase === "content" ? (
        <div data-slot="phone-detail-stack" className="flex flex-col gap-3">
          {cards.map((c) => (
            <DetailCard key={c.id} card={c} />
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
