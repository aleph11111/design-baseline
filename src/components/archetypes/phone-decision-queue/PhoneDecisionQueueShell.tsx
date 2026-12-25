"use client";
import * as React from "react";
import { Undo2 } from "lucide-react";
import { PhoneFrame } from "../../layout/PhoneFrame";
import { Button } from "../../ui/button";
import { StateView } from "../../ui/state-view";
import { cn } from "../../../lib/utils";
import { useLabels } from "../../../lib/labels";

/** Where a swipe goes. Right is the affirmative decision, left the negative one, up the in-between one: the hint colour follows the side, so no per-decision tone prop exists. */
export type SwipeDirection = "left" | "right" | "up";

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

const defaultLabels: Omit<QueueLabels, "undo"> = {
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
  /**
   * One to three decisions, each with its own swipe direction. Each works by swipe and by tap:
   * right and left sit in the action bar, an `up` decision is a full-width control under the card.
   */
  decisions:
    | readonly [QueueDecision]
    | readonly [QueueDecision, QueueDecision]
    | readonly [QueueDecision, QueueDecision, QueueDecision];
  /** Decide the active card. A rejection shows inline above the bar and leaves the card in place. */
  onDecide: (item: T, decision: QueueDecision) => void | Promise<void>;
  /** Present only while there is a decision to take back; shows the Undo control. */
  onUndo?: () => void | Promise<void>;
  /** Route-owned load state, rendered through the shared state view. */
  loading?: boolean;
  /** A load failure; any value (an Error, a message) puts the page in its error state. */
  error?: unknown;
  onRetry?: () => void;
  /** The exhausted-queue state's single next-step action (e.g. "Check for new items"). Ignored while loading, on error, or while cards remain. */
  emptyAction?: React.ReactNode;
  back?: { onBack: () => void; label?: string };
  labels?: Partial<QueueLabels>;
}

const SWIPE_PX = 96;
/** Movement before a touch becomes a drag; below it the pointer is a tap and stays with the tapped control. */
const SLOP_PX = 10;

function errorText(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : typeof e === "string" ? e : fallback;
}

const hintClass: Record<SwipeDirection, string> = {
  right: "text-status-success-fg",
  left: "text-status-danger-fg",
  up: "text-muted-foreground",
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
  emptyAction,
  back,
  labels,
}: PhoneDecisionQueueShellProps<T>): React.ReactElement {
  const shared = useLabels();
  const L = { ...defaultLabels, undo: shared.undo, ...labels };
  const fallback = shared.errorFallback;
  const item = items[0];
  const [pending, setPending] = React.useState<string | null>(null);
  const [failure, setFailure] = React.useState<string | null>(null);
  const [off, setOff] = React.useState({ x: 0, y: 0 });
  const drag = React.useRef<{ x: number; y: number; id: number; active: boolean } | null>(null);
  const key = item === undefined ? null : getKey(item);

  // A new active card starts clean: no stale error, no leftover offset.
  React.useEffect(() => {
    setFailure(null);
    setOff({ x: 0, y: 0 });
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
      setOff({ x: 0, y: 0 });
    }
  };

  const undo = async () => {
    setFailure(null);
    try {
      await onUndo?.();
    } catch (e) {
      setFailure(errorText(e, fallback));
    }
  };

  const byDir = (dir: SwipeDirection) => decisions.find((d) => d.swipe === dir);
  const sideways = decisions.filter((d) => d.swipe !== "up");
  const primary = byDir("right") ?? sideways[0] ?? decisions[0];
  const secondary = sideways.find((d) => d !== primary);
  // An `up` decision gets its own control under the card, unless it is the only one (then it is the bar's primary).
  const upOnly = sideways.length ? byDir("up") : undefined;
  const hinted = off.y < 0 && Math.abs(off.y) > Math.abs(off.x) ? byDir("up") : off.x > 0 ? byDir("right") : off.x < 0 ? byDir("left") : undefined;

  const onPointerDown = (e: React.PointerEvent) => {
    if (pending) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, active: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (g?.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP_PX) return;
      // Capture only once it is a drag, so a tap on a link or button inside the card still reaches it.
      g.active = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    setOff({ x: dx, y: byDir("up") ? Math.min(dy, 0) : 0 });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const g = drag.current;
    if (g?.id !== e.pointerId) return;
    drag.current = null;
    if (!g.active) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    const d =
      dy <= -SWIPE_PX && Math.abs(dy) > Math.abs(dx)
        ? byDir("up")
        : Math.abs(dx) >= SWIPE_PX
          ? byDir(dx > 0 ? "right" : "left")
          : undefined;
    if (d) void decide(d);
    else setOff({ x: 0, y: 0 });
  };
  // A cancelled touch (the browser took the gesture) never decides; it only snaps back.
  const onPointerCancel = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setOff({ x: 0, y: 0 });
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
    body = <StateView variant="empty" title={L.done} action={emptyAction} />;
  } else {
    body = (
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {L.remaining(left, total ?? left)}
          </p>
          {onUndo && (
            <Button type="button" variant="ghost" onClick={() => void undo()} disabled={!!pending}>
              <Undo2 />
              {L.undo}
            </Button>
          )}
        </div>
        <div
          data-slot="decision-card"
          data-dragging={off.x !== 0 || off.y !== 0 || undefined}
          className={cn(
            "relative min-h-0 flex-1 select-none overflow-y-auto rounded-xl border bg-card p-4 shadow-sm",
            // a swipe up needs the vertical gesture, so such a card does not scroll its own content
            byDir("up") ? "touch-none" : "touch-pan-y",
          )}
          style={{ transform: `translate(${off.x}px, ${off.y}px) rotate(${off.x / 40}deg)`, transition: drag.current?.active ? "none" : "transform 150ms" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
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
        {upOnly && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => void decide(upOnly)}
            disabled={!!pending}
            aria-busy={pending === upOnly.id || undefined}
          >
            {upOnly.label}
          </Button>
        )}
      </div>
    );
  }

  return (
    <PhoneFrame
      title={title}
      back={back}
      viewport="owned"
      column="form"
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
