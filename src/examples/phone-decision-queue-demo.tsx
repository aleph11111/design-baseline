import * as React from "react";
import { Button } from "@/components/ui/button";
import { PhoneDecisionQueueShell, type QueueDecision } from "@/components/archetypes/phone-decision-queue";

/**
 * phone-decision-queue demo — a sample-box triage (domain far from any source
 * project). The live route (`#/phone/phone-decision-queue`) is a working queue:
 * every decision (left, right, up) works by swipe and by tap, takes 700ms (pending), the second
 * card's first decision fails (error, card stays), Undo takes the last decision
 * back. The gallery also shows the other documented states through the route's
 * `?state=` query: `last` (one card left), `undo` (a decision taken, Undo shown), `empty`, `loading`, `error`.
 */

interface Sample {
  id: string;
  name: string;
  origin: string;
  note: string;
}

const SAMPLES: Sample[] = [
  { id: "s1", name: "Oak core 14", origin: "Borehole North", note: "Dry, intact, 62 cm. Label legible." },
  { id: "s2", name: "Basalt chip 7", origin: "Quarry East", note: "Surface weathering on one face. Label torn." },
  { id: "s3", name: "Clay plug 31", origin: "Borehole South", note: "Cracked at 20 cm; moisture reading missing." },
];

const decisions: [QueueDecision, QueueDecision, QueueDecision] = [
  { id: "reject", label: "Reject", swipe: "left" },
  { id: "accept", label: "Accept", swipe: "right" },
  { id: "hold", label: "Hold for review", swipe: "up" },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function demoState(): string {
  const read = () => new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("state") ?? "";
  return read();
}

export function PhoneDecisionQueueDemo(): React.ReactElement {
  const state = demoState();
  const total = SAMPLES.length;
  const [items, setItems] = React.useState<Sample[]>(state === "last" ? SAMPLES.slice(-1) : state === "empty" ? [] : state === "undo" ? SAMPLES.slice(1) : SAMPLES);
  const [history, setHistory] = React.useState<Sample[]>(state === "undo" ? SAMPLES.slice(0, 1) : []);
  const failedOnce = React.useRef(false);

  const onDecide = async (item: Sample) => {
    await wait(700);
    if (item.id === "s2" && !failedOnce.current) {
      failedOnce.current = true;
      throw new Error("Could not save the decision. Try again.");
    }
    setItems((xs) => xs.filter((x) => x.id !== item.id));
    setHistory((h) => [...h, item]);
  };
  const onUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setItems((xs) => [last, ...xs]);
  };

  return (
    <PhoneDecisionQueueShell
      title="Sample triage"
      items={items}
      total={total}
      getKey={(s) => s.id}
      decisions={decisions}
      onDecide={onDecide}
      onUndo={history.length ? onUndo : undefined}
      loading={state === "loading"}
      error={state === "error" ? new Error("Could not load the queue.") : undefined}
      onRetry={() => {}}
      emptyAction={<Button variant="outline" onClick={() => {}}>Check for new items</Button>}
      renderCard={(s) => (
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">{s.name}</h2>
          <p className="text-sm text-muted-foreground">{s.origin}</p>
          <p className="text-base">{s.note}</p>
        </div>
      )}
    />
  );
}
