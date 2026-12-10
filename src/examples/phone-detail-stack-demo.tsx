import * as React from "react";
import { PhoneDetailStackShell, type PhoneDetailCard } from "@/components/archetypes/phone-detail-stack";

/**
 * phone-detail-stack demo. The default is the full record with the action
 * bar (the shape `check:viewports` checks strictly at phone). Every other
 * state is a hash variant of the phone route:
 * `#/phone/phone-detail-stack?state=no-action|loading|empty|error`.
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

type State = "record" | "no-action" | "loading" | "empty" | "error";

function stateFromHash(): State {
  const m = window.location.hash.match(/[?&]state=([a-z-]+)/);
  const s = m?.[1];
  return s === "no-action" || s === "loading" || s === "empty" || s === "error" ? s : "record";
}

export function PhoneDetailStackDemo(): React.ReactElement {
  const state = stateFromHash();
  const [pending, setPending] = React.useState(false);
  return (
    <PhoneDetailStackShell
      title="Lot 1042"
      back={{ onBack: () => window.history.back() }}
      cards={state === "empty" ? [] : CARDS}
      isLoading={state === "loading"}
      error={state === "error" ? new Error("The lot could not be loaded. Check the connection.") : undefined}
      onRetry={() => {}}
      emptyMessage="This lot has no details yet."
      action={
        state === "no-action"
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
