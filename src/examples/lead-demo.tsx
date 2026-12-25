/**
 * The page lead (ADR-0020 §2) on the two archetypes that have the slot. The
 * archetype demos render these on `?variant=lead`; the gallery's "Page lead"
 * entry shows both.
 */
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { ListWithDetailToolbar, type ListColumn } from "@/components/archetypes/list-with-detail";
import { GroupedListSection, GroupedListShell } from "@/components/archetypes/grouped-list";
import {
  DetailOverviewShell,
  DetailSection,
  KeyValueList,
  KeyValueRow,
} from "@/components/archetypes/detail-overview";

// A bike workshop: today's repairs, and one repair order.
type Repair = { id: string; time: string; bike: string; customer: string; work: string };

const REPAIRS: { title: string; rows: Repair[] }[] = [
  {
    title: "Morning",
    rows: [
      { id: "r1", time: "08:30", bike: "Touring bike, 28 inch", customer: "Marta Lindner", work: "Brake pads" },
      { id: "r2", time: "10:00", bike: "Cargo bike", customer: "Jonas Weiler", work: "Chain and cassette" },
    ],
  },
  {
    title: "Afternoon",
    rows: [{ id: "r3", time: "14:15", bike: "City bike", customer: "Aylin Demir", work: "Wheel truing" }],
  },
];

const COLUMNS: ListColumn<Repair>[] = [
  { key: "bike", header: "Bike", cell: (r) => r.bike, isIdentifier: true },
  { key: "time", header: "Time", cell: (r) => <span className="tabular-nums">{r.time}</span> },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "work", header: "Work", cell: (r) => r.work },
];

export function GroupedListLeadDemo(): React.ReactElement {
  const [search, setSearch] = React.useState("");
  const matches = (r: Repair) => `${r.bike} ${r.customer} ${r.work}`.toLowerCase().includes(search.trim().toLowerCase());
  const groups = REPAIRS.map((g) => ({ ...g, rows: g.rows.filter(matches) })).filter((g) => g.rows.length > 0);
  return (
    <GroupedListShell
      title="Today"
      subtitle="3 repairs booked"
      actions={{ secondary: [{ label: "New booking" }] }}
      lead={{
        line: "Next handover, in 20 minutes",
        title: "10:00 Jonas Weiler",
        content: <p className="max-w-prose text-sm">Cargo bike: chain and cassette. The customer waits in the shop.</p>,
        action: { label: "Start repair" },
      }}
      toolbar={<ListWithDetailToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search repairs…" />}
      isEmpty={groups.length === 0}
      emptyMessage="No repairs match your search."
    >
      {groups.map((g) => (
        <GroupedListSection<Repair> key={g.title} title={g.title} rows={g.rows} columns={COLUMNS} getRowId={(r) => r.id} />
      ))}
    </GroupedListShell>
  );
}

export function DetailOverviewLeadDemo(): React.ReactElement {
  return (
    <DetailOverviewShell
      layout="rail"
      backHref="#"
      backLabel="Repairs"
      title="Jonas Weiler"
      badges={<Badge variant="warning">Waiting in the shop</Badge>}
      actions={{
        primary: { label: "Finish repair" },
        secondary: [{ label: "Print work order" }, { label: "Send message" }],
        menu: [{ label: "Cancel order", destructive: true }],
      }}
      lead={{
        line: "Repair order RO-2026-118",
        content: <p className="max-w-prose text-sm">2 of 3 jobs done. Open: adjust the rear derailleur.</p>,
      }}
      summary={
        <DetailSection title="Bike" flush>
          <KeyValueList>
            <KeyValueRow label="Model" value="Cargo bike, 20/26 inch" />
            <KeyValueRow label="Frame number" value="CB-44821" />
            <KeyValueRow label="Received" value="28 Oct 2026" />
          </KeyValueList>
        </DetailSection>
      }
      content={
        <>
          <DetailSection title="Jobs">
            <ul className="space-y-2 text-sm">
              <li>Replace chain: done</li>
              <li>Replace cassette: done</li>
              <li>Adjust rear derailleur: open</li>
            </ul>
          </DetailSection>
          <DetailSection title="Note">
            <p className="text-sm leading-relaxed text-foreground">Test ride with the box loaded before the handover.</p>
          </DetailSection>
        </>
      }
    />
  );
}
