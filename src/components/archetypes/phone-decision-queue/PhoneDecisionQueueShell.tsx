"use client";
import * as React from "react";
import { Undo2 } from "lucide-react";
import { PhoneFrame } from "../../layout/PhoneFrame";
import { Button } from "../../ui/button";
import { StateView } from "../../ui/state-view";
import { cn } from "../../../lib/utils";
import { useLabels } from "../../../lib/labels";

/** Where a swipe goes. Right is the affirmative decision, left the negative one: the hint colour follows the side, so no per-decision tone prop exists. */
export type SwipeDirection = "left" | "right";

/** One consumer-defined decision. `swipe` is the direction that invokes it. */
export interface QueueDecision {
  id: string;
  label: string;
  swipe: SwipeDirection;
}

export interface QueueLabels {
  /** Undo button label. */
  undo: string;
  /** Progress line, e.g. "3 left". */
  remaining: (left: number, total: number) => string;
  /** Empty-queue headline. */
  done: string;
}

const defaultLabels: QueueLabels = {
  undo: "Undo",
  remaining: (left, total) => `${left} of ${total} left`,
  done: "All caught up",
};

export interface PhoneDecisionQueueShellProps<T> {
  title: React.ReactNode;
  /** The undecided items, in order; the first is the active card. The consumer removes an item once its decision succeeds. */
  items: readonly T[];
  /** Items in the whole queue at the start, for the progress line. Defaults to `items.length`. */
  total?: number;
  getKey: (item: T) => string;
  /** The card body. The card fills the viewport; its own content scrolls if it must. */
  renderCard: (item: T) => React.ReactNode;
  /** One or two decisions. Each works by swipe (its direction) and by tap. */
  decisions: readonly [QueueDecision] | readonly [QueueDecision, QueueDecision];
  /** Decide the active card. A rejection shows inline above the bar and leaves the card in place. */
  onDecide: (item: T, decision: QueueDecision) => void | Promise<void>;
  /** Present only while there is a decision to take back; shows the Undo control. */
  onUndo?: () => void | Promise<void>;
  /** Route-owned load state, rendered through the shared state view. */
  loading?: boolean;
  /** A load failure; any value (an Error, a message) puts the page in its error state. */
  error?: unknown;
  onRetry?: () => void;
  back?: { onBack: () => void; label?: string };
  labels?: Partial<QueueLabels>;
}

const SWIPE_PX = 96;

function errorText(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : typeof e === "string" ? e : fallback;
}

const hintClass: Record<SwipeDirection, string> = {
  right: "text-status-success-fg",
  left: "text-status-danger-fg",
};

/**
 * Phone archetype `phone-decision-queue`: one card fills the viewport and the
 * operator decides it by swipe or by tap. Renders through `PhoneFrame` in its
 * viewport-owning mode, so the page never scrolls.
 */
export function PhoneDecisionQueueShell<T>({
  title,
  items,
  total,
  getKey,
  renderCard,
  decisions,
  onDecide,
  onUndo,
  loading,
  error,
  onRetry,
  back,
  labels,
}: PhoneDecisionQueueShellProps<T>): React.ReactElement {
  const L = { ...defaultLabels, ...labels };
  const fallback = useLabels().errorFallback;
  const item = items[0];
  const [pending, setPending] = React.useState<string | null>(null);
  const [failure, setFailure] = React.useState<string | null>(null);
  const [dx, setDx] = React.useState(0);
  const drag = React.useRef<{ x: number; id: number } | null>(null);
  const key = item === undefined ? null : getKey(item);

  // A new active card starts clean: no stale error, no leftover offset.
  React.useEffect(() => {
    setFailure(null);
    setDx(0);
  }, [key]);

  const decide = async (d: QueueDecision) => {
    if (item === undefined || pending) return;
    setPending(d.id);
    setFailure(null);
    try {
      await onDecide(item, d);
    } catch (e) {
      setFailure(errorText(e, fallback));
    } finally {
      setPending(null);
      setDx(0);
    }
  };

  const byDir = (dir: SwipeDirection) => decisions.find((d) => d.swipe === dir);
  const hinted = dx > 0 ? byDir("right") : dx < 0 ? byDir("left") : undefined;
  const primary = byDir("right") ?? decisions[0];
  const secondary = decisions.find((d) => d !== primary);

  const onPointerDown = (e: React.PointerEvent) => {
    if (pending) return;
    drag.current = { x: e.clientX, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x);
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    const moved = e.clientX - drag.current.x;
    drag.current = null;
    const d = Math.abs(moved) >= SWIPE_PX ? byDir(moved > 0 ? "right" : "left") : undefined;
    if (d) void decide(d);
    else setDx(0);
  };

  const action = (d: QueueDecision) => ({
    label: d.label,
    onClick: () => void decide(d),
    pending: pending === d.id,
    disabled: item === undefined || !!pending,
  });

  const left = items.length;
  let body: React.ReactNode;
  const status = loading ? "loading" : error ? "error" : undefined;
  if (status) {
    body = <StateView variant={status} error={error} onRetry={onRetry} />;
  } else if (item === undefined) {
    body = <StateView variant="empty" title={L.done} />;
  } else {
    body = (
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {L.remaining(left, total ?? left)}
          </p>
          {onUndo && (
            <Button type="button" variant="ghost" onClick={() => void onUndo()} disabled={!!pending}>
              <Undo2 />
              {L.undo}
            </Button>
          )}
        </div>
        <div
          data-slot="decision-card"
          data-dragging={dx !== 0 || undefined}
          className="relative min-h-0 flex-1 touch-pan-y select-none overflow-y-auto rounded-xl border bg-card p-4 shadow-sm"
          style={{ transform: `translateX(${dx}px) rotate(${dx / 40}deg)`, transition: drag.current ? "none" : "transform 150ms" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          {hinted && (
            <span
              aria-hidden="true"
              className={cn("absolute right-3 top-3 rounded-md bg-background/90 px-2 py-1 text-sm font-semibold", hintClass[hinted.swipe])}
            >
              {hinted.label}
            </span>
          )}
          {renderCard(item)}
        </div>
      </div>
    );
  }

  return (
    <PhoneFrame
      title={title}
      back={back}
      viewport="owned"
      actions={
        status || item === undefined
          ? undefined
          : { primary: action(primary), secondary: secondary && action(secondary), error: failure }
      }
    >
      {body}
    </PhoneFrame>
  );
}
