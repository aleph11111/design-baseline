import * as React from "react";
import { PhoneKpiSummary, type PhoneKpiTile } from "@/components/archetypes/phone-kpi-summary";

/**
 * phone-kpi-summary demo: one month of figures for a bakery. Every documented
 * state loads from the page hash, like transaction-document's variants:
 * `#/phone/phone-kpi-summary` (content), `?state=loading`, `?state=empty`,
 * `?state=error`. Tapping a tile only reports the drill-in; the consumer routes.
 */

type DemoState = "content" | "loading" | "empty" | "error";

function stateFromHash(): DemoState {
  const h = window.location.hash;
  return h.includes("state=loading") ? "loading" : h.includes("state=empty") ? "empty" : h.includes("state=error") ? "error" : "content";
}

const MONTHS = [38, 41, 36, 44, 47, 52];

function Trend(): React.ReactElement {
  const max = Math.max(...MONTHS);
  return (
    <div role="img" aria-label="Revenue per month, last six months" className="flex h-28 items-end gap-2">
      {MONTHS.map((v, i) => (
        <div key={i} className="flex-1 rounded-t bg-primary/70" style={{ height: `${(v / max) * 100}%` }} />
      ))}
    </div>
  );
}

export function PhoneKpiSummaryDemo(): React.ReactElement {
  const state = stateFromHash();
  const [drilled, setDrilled] = React.useState<string | null>(null);
  const pick = (id: string) => () => setDrilled(id);
  const tiles: PhoneKpiTile[] =
    state === "empty"
      ? []
      : [
          { id: "revenue", label: "Revenue", value: "€ 52.400", hint: "+10% vs last month", onSelect: pick("revenue") },
          { id: "margin", label: "Margin", value: "31,4 %", hint: "−0,6 pt vs last month", onSelect: pick("margin") },
          { id: "orders", label: "Open orders", value: "18", hint: "3 overdue", onSelect: pick("orders") },
        ];
  return (
    <>
      <PhoneKpiSummary
        title="This month"
        isLoading={state === "loading"}
        error={state === "error" ? new Error("The figures could not be loaded.") : undefined}
        onRetry={() => setDrilled("retry")}
        emptyMessage="No figures for this month yet."
        tiles={tiles}
        chart={state === "content" ? { title: "Revenue, last six months", description: "In thousand euro", children: <Trend /> } : undefined}
      />
      {drilled && <p className="sr-only" role="status">Drill-in: {drilled}</p>}
    </>
  );
}
