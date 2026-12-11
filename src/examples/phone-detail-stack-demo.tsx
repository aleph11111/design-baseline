import * as React from "react";
import { PhoneDetailStackShell, type PhoneDetailCard } from "@/components/archetypes/phone-detail-stack";

/**
 * phone-detail-stack demo. The default is the full record with the action
 * bar (the shape `check:viewports` checks strictly at phone). Every other
 * state is a hash variant of the phone route:
 * `#/phone/phone-detail-stack?state=no-action|plan|loading|empty|error`.
 */

const CARDS: PhoneDetailCard[] = [
  {
    id: "lot",
    title: "Lot 1042 · Technic gear assortment, mixed colours",
    status: { label: "In storage", tone: "success" },
    facts: [
      { label: "Box", value: "A-12" },
      { label: "Items", value: "148" },
      { label: "Weight", value: "2.4 kg" },
      { label: "Source", value: "Estate purchase, Hamburg-Eimsbüttel (second batch)" },
    ],
  },
  {
    id: "check",
    title: "Quality check",
    status: { label: "Parts missing", tone: "warning" },
    facts: [
      { label: "Checked by", value: "Kim Weber" },
      { label: "Checked on", value: "Dec 9, 2026" },
      { label: "Missing", value: "3 pieces" },
    ],
  },
  {
    id: "listing",
    title: "Listing",
    status: { label: "Draft", tone: "default" },
    facts: [
      { label: "Price", value: "€ 64.00" },
      { label: "Channel", value: "Web shop" },
    ],
  },
  {
    id: "payment",
    title: "Supplier payment",
    status: { label: "Failed", tone: "danger" },
    facts: [
      { label: "Amount", value: "€ 210.00" },
      { label: "Due", value: "Dec 1, 2026" },
    ],
  },
];

/** Grouped, collapsible plan: a collapsed finished phase, an open active phase of link rows, a trailing collapsible card. */
const PLAN_CARDS: PhoneDetailCard[] = [
  {
    id: "phase-1",
    title: "Phase 1 · Diagnosis",
    status: { label: "Done", tone: "success" },
    collapsible: true,
    defaultOpen: false,
    rows: [
      { id: "s1", label: "Intake interview", status: { label: "Done", tone: "success" }, href: "#/phone/phone-detail-stack?state=plan&step=1" },
      { id: "s2", label: "Imaging", status: { label: "Done", tone: "success" }, href: "#/phone/phone-detail-stack?state=plan&step=2" },
    ],
  },
  {
    id: "phase-2",
    title: "Phase 2 · Treatment",
    status: { label: "Active", tone: "warning" },
    collapsible: true,
    rows: [
      { id: "s3", label: "First session", secondary: "Dec 12, 2026", status: { label: "Done", tone: "success" }, href: "#/phone/phone-detail-stack?state=plan&step=3" },
      { id: "s4", label: "Follow-up with a deliberately long step name that must wrap inside its row", secondary: "Dec 19, 2026", status: { label: "Needs attention", tone: "warning" }, href: "#/phone/phone-detail-stack?state=plan&step=4" },
      { id: "s5", label: "Control visit", status: { label: "Upcoming", tone: "default" }, href: "#/phone/phone-detail-stack?state=plan&step=5" },
    ],
  },
  {
    id: "changes",
    title: "Plan changes",
    collapsible: true,
    defaultOpen: false,
    facts: [
      { label: "Dec 5, 2026", value: "Session moved" },
      { label: "Nov 28, 2026", value: "Plan created" },
    ],
  },
];

type State = "record" | "no-action" | "plan" | "loading" | "empty" | "error";

function stateFromHash(): State {
  const m = window.location.hash.match(/[?&]state=([a-z-]+)/);
  const s = m?.[1];
  return s === "no-action" || s === "plan" || s === "loading" || s === "empty" || s === "error" ? s : "record";
}

export function PhoneDetailStackDemo(): React.ReactElement {
  const state = stateFromHash();
  const [pending, setPending] = React.useState(false);
  return (
    <PhoneDetailStackShell
      title={state === "plan" ? "Treatment plan" : "Lot 1042"}
      back={{ onBack: () => window.history.back() }}
      cards={state === "empty" ? [] : state === "plan" ? PLAN_CARDS : CARDS}
      isLoading={state === "loading"}
      error={state === "error" ? new Error("The lot could not be loaded. Check the connection.") : undefined}
      onRetry={() => {}}
      emptyMessage="This lot has no details yet."
      action={
        state === "no-action" || state === "plan"
          ? undefined
          : {
              label: "Move to another box",
              pending,
              onClick: () => {
                setPending(true);
                window.setTimeout(() => setPending(false), 1200);
              },
            }
      }
    />
  );
}
