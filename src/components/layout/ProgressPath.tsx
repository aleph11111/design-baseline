"use client";
import * as React from "react";
import { cn } from "../../lib/utils";
import { useLabels } from "../../lib/labels";
import { ScrollCue } from "../archetypes/shared/ScrollCue";
import { Progress } from "../ui/progress";

export type ProgressPathStep = {
  /** Every step has its own state: done steps need not come first. `choice` waits for a decision. */
  state: "done" | "current" | "open" | "choice";
  /** Short name. With labels the path renders as the line, without as the snake. */
  label?: string;
  /** Neighbouring steps of the same phase stand under one phase name (line only). */
  phase?: string;
};

export type ProgressPathProps = {
  /** One entry per real step. No steps renders nothing. */
  steps: readonly ProgressPathStep[];
  /** The progress in words ("4 of 10 steps"); the accessible name. Not rendered as text. */
  label: string;
  className?: string;
};

/** Most steps the snake draws; from the next one on it is the plain bar. */
export const MAX_SNAKE_STEPS = 12;

// Ink follows `--primary`, which a filled surface turns over (LeadPanel); the
// current step's disc and dot have their own pair there, because a brand's
// marker need not read on that fill.
const INK = "hsl(var(--primary))";
const ON_INK = "hsl(var(--primary-foreground))";
const DISC = "var(--path-disc, hsl(var(--background)))";
const DOT = "var(--path-dot, hsl(var(--marker, var(--primary))))";
const RADIUS: Record<ProgressPathStep["state"], number> = { done: 11, current: 13, open: 9.5, choice: 11 };

/** One step's mark, centred on 0/0. The state is a shape, never colour alone. */
function StepMark({ state }: { state: ProgressPathStep["state"] }): React.ReactElement {
  const r = RADIUS[state];
  return (
    <g data-state={state}>
      {state === "done" && (
        <>
          <circle r={r} fill={INK} />
          <path d="M-5 0l4 4 7-8" fill="none" stroke={ON_INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {state === "current" && (
        <>
          <circle r={r} fill={DISC} stroke={INK} strokeWidth={2} />
          <circle r={6} fill={DOT} />
        </>
      )}
      {state === "open" && <circle r={r} fill="none" stroke={INK} strokeOpacity={0.7} strokeWidth={2.5} />}
      {state === "choice" && (
        <>
          <circle r={r} fill="none" stroke={INK} strokeWidth={2} />
          <text textAnchor="middle" dy="0.35em" fontSize={15} fontWeight={600} fill={INK}>?</text>
        </>
      )}
    </g>
  );
}

const PER_ROW = 4;
const STEP_X = 100;
const STEP_Y = 40;

function Snake({ steps, label, className }: ProgressPathProps): React.ReactElement {
  const at = (i: number) => {
    const row = Math.floor(i / PER_ROW);
    const col = row % 2 ? PER_ROW - 1 - (i % PER_ROW) : i % PER_ROW;
    return { x: 25 + col * STEP_X, y: 16 + row * STEP_Y, row };
  };
  const rows = Math.ceil(steps.length / PER_ROW);
  return (
    <svg
      role="progressbar"
      aria-label={label}
      aria-valuetext={label}
      aria-valuemin={0}
      aria-valuemax={steps.length}
      aria-valuenow={steps.filter((s) => s.state === "done").length}
      data-slot="progress-path"
      viewBox={`0 0 350 ${32 + (rows - 1) * STEP_Y}`}
      className={cn("block h-auto w-full max-w-[350px] rtl:-scale-x-100", className)}
    >
      {steps.slice(1).map((step, i) => {
        // From edge to edge, so an empty ring stays empty on any surface.
        const a = at(i);
        const b = at(i + 1);
        const [ra, rb] = [RADIUS[steps[i]!.state] + 1, RADIUS[step.state] + 1];
        const side = a.row % 2 ? -1 : 1;
        const d =
          a.row === b.row
            ? `M${a.x + side * ra} ${a.y}H${b.x - side * rb}`
            : `M${a.x + side * ra} ${a.y}C${a.x + side * 24} ${a.y} ${a.x + side * 24} ${b.y} ${b.x + side * rb} ${b.y}`;
        const done = step.state === "done" && steps[i]!.state === "done";
        return <path key={i} d={d} fill="none" stroke={INK} strokeOpacity={done ? 1 : 0.3} strokeWidth={5} />;
      })}
      {steps.map((s, i) => (
        <g key={i} transform={`translate(${at(i).x} ${at(i).y})`}>
          {/* The whole snake is mirrored right-to-left, so each glyph is mirrored back. */}
          <g className="rtl:-scale-x-100">
            <StepMark state={s.state} />
          </g>
        </g>
      ))}
    </svg>
  );
}

function Line({ steps, label, className }: ProgressPathProps): React.ReactElement {
  const L = useLabels();
  const words = { done: L.completed, current: L.current, open: L.upcoming, choice: L.choicePending };
  // Open at the current step, without motion. The `li` is `display: contents`
  // and has no box of its own, so its label is measured.
  const ref = React.useRef<HTMLOListElement>(null);
  React.useLayoutEffect(() => {
    const step = ref.current?.querySelector('[aria-current="step"] > :last-child')?.getBoundingClientRect();
    const box = ref.current?.closest("[data-scroll-region]");
    if (!step || !box) return;
    const view = box.getBoundingClientRect();
    box.scrollLeft += step.left + step.width / 2 - (view.left + view.width / 2);
  }, []);
  return (
    <ScrollCue
      data-slot="progress-path"
      role="group"
      aria-label={label}
      tabIndex={0}
      className={className}
      scrollClassName="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      cueClassName="from-[var(--path-surface,var(--db-surface-raised))]"
    >
      <ol
        ref={ref}
        className="grid min-w-full"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(6rem, 1fr))` }}
      >
        {steps.map((s, i) => {
          const startsPhase = s.phase != null && s.phase !== steps[i - 1]?.phase;
          const end = steps.findIndex((t, j) => j > i && t.phase !== s.phase);
          const half = (other: ProgressPathStep | undefined, side: string) =>
            other && (
              <span
                aria-hidden
                className={cn("absolute top-1/2 h-1 -translate-y-1/2 bg-primary", side)}
                style={{
                  width: `calc(50% - ${RADIUS[s.state] + 1}px)`,
                  opacity: s.state === "done" && other.state === "done" ? 1 : 0.3,
                }}
              />
            );
          return (
            <li key={i} aria-current={s.state === "current" ? "step" : undefined} className="contents">
              {startsPhase && (
                <span
                  className="px-1 pb-2 text-center text-xs text-muted-foreground"
                  style={{ gridRow: 1, gridColumn: `${i + 1} / ${(end === -1 ? steps.length : end) + 1}` }}
                >
                  {s.phase}
                </span>
              )}
              <span className="relative flex h-7 justify-center" style={{ gridRow: 2, gridColumn: i + 1 }}>
                {half(steps[i - 1], "start-0")}
                {half(steps[i + 1], "end-0")}
                <svg aria-hidden viewBox="-14 -14 28 28" className="h-7 w-7">
                  <StepMark state={s.state} />
                </svg>
              </span>
              <span
                className={cn("px-1 pt-1.5 text-center text-xs [overflow-wrap:anywhere]", s.state === "current" && "font-semibold")}
                style={{ gridRow: 3, gridColumn: i + 1 }}
              >
                {s.label} <span className="sr-only">({words[s.state]})</span>
              </span>
            </li>
          );
        })}
      </ol>
    </ScrollCue>
  );
}

/**
 * ProgressPath — progress as a path of real steps (ADR-0020 §3).
 *
 * The form follows from the data, never from a prop: unlabelled steps are the
 * **snake** (four per row, every second row runs back; from 13 steps the plain
 * bar), labelled steps the **line** (grouped by phase, scrolling sideways when
 * narrow). Reads on the page and inside a page's lead, mirrors right-to-left,
 * has no motion on load.
 */
export function ProgressPath(props: ProgressPathProps): React.ReactElement | null {
  const { steps, label, className } = props;
  if (steps.length === 0) return null;
  if (steps.some((s) => s.label != null)) return <Line {...props} />;
  if (steps.length <= MAX_SNAKE_STEPS) return <Snake {...props} />;
  return (
    <Progress
      value={(100 * steps.filter((s) => s.state === "done").length) / steps.length}
      aria-label={label}
      aria-valuetext={label}
      className={cn("h-2", className)}
    />
  );
}

ProgressPath.displayName = "ProgressPath";
