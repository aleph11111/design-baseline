import * as React from "react";
import { Plus } from "lucide-react";
import { PageFrame } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/archetypes/raw-select";
import { NativeField } from "@/components/archetypes/raw-input";
import { SearchInput } from "@/components/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JOINED_LABEL_CLASS, JoinedLabelText, ToolbarBandContext } from "@/components/ui/toolbar-band";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Variant } from "./variant";

export function PageFrameDemo() {
  const [decimals, setDecimals] = React.useState(true);
  const [density, setDensity] = React.useState("comfortable");
  const [year, setYear] = React.useState("2024");
  const [structure, setStructure] = React.useState("short");
  const [line, setLine] = React.useState("long");
  const [formLine, setFormLine] = React.useState("short");
  const lineOptions = [
    { value: "short", label: "Umsatz" },
    { value: "long", label: "Umsatzerlöse aus Lieferungen und Leistungen (Inland)" },
  ];
  const rows = (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Auftrag</TableHead>
          <TableHead className="text-right">Betrag</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          ["#1042", 1250.5],
          ["#1043", 980],
        ].map(([id, amount]) => (
          <TableRow key={id}>
            <TableCell>{id}</TableCell>
            <TableCell className="text-right tabular-nums">
              {Number(amount).toFixed(decimals ? 2 : 0)} €
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
  return (
    <div className="max-w-4xl space-y-8">
      <Variant label="title + actions · toolbar (scoping) · count · View menu (display options) — every control has one home (ADR-0008)">
        <PageFrame
          title="Aufträge"
          subtitle="Q3 2026"
          badges={<Badge variant="success">Aktiv</Badge>}
          actions={{ primary: { label: "Anlegen", icon: Plus }, secondary: [{ label: "Exportieren" }] }}
          toolbar={<SearchInput placeholder="Aufträge suchen…" className="w-64" />}
          count="2 Ergebnisse"
          viewOptions={
            <>
              <DropdownMenuCheckboxItem
                checked={decimals}
                onCheckedChange={(v) => setDecimals(v === true)}
              >
                Nachkommastellen
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
                <DropdownMenuRadioItem value="comfortable">Komfortabel</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="compact">Kompakt</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </>
          }
        >
          {rows}
        </PageFrame>
      </Variant>
      <Variant label="9 typed actions (incl. a destructive Delete Order) — 1 primary + 2 secondary inline, the rest and Delete behind ⋯">
        <PageFrame
          title="SO-2026-00053"
          subtitle="Sales order · Acme Corp"
          actions={{
            primary: { label: "Ship" },
            secondary: [
              { label: "Edit" },
              { label: "Print" },
              { label: "Export" },
              { label: "Invoice" },
              { label: "Email" },
              { label: "Delete Order", destructive: true },
            ],
            menu: [{ label: "Duplicate" }, { label: "Archive" }],
          }}
        >
          {rows}
        </PageFrame>
      </Variant>
      <Variant label="toolbar wrapped in the app's own flex div — in the mobile filter sheet the three selects still stack one per row">
        <PageFrame
          title="Buchungen"
          filterCount={3}
          toolbar={
            <div className="flex">
              {["Jahr", "Monat", "Szenario"].map((label) => (
                <SelectField
                  key={label}
                  label={label}
                  value="a"
                  onChange={() => {}}
                  options={[{ value: "a", label: `${label} A` }]}
                />
              ))}
            </div>
          }
        >
          {rows}
        </PageFrame>
      </Variant>
      <Variant label="crowded toolbar — max 4 scoping fields inline (search counts); the rest collapse into the Filter sheet, never a second row">
        <PageFrame
          title="Trefferliste"
          toolbar={
            <>
              <SearchInput placeholder="Suchen…" className="w-48" />
              {["Status", "Segment", "Region"].map((l) => (
                <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle" }]} />
              ))}
              {["Quelle", "Owner"].map((l) => (
                <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle" }]} />
              ))}
            </>
          }
          count="2 Ergebnisse"
        >
          {rows}
        </PageFrame>
      </Variant>
      <Variant label="four joined-label fields — inline from xl (1280px) up; below xl (tablet, narrow laptop) all four sit behind the Filter button; checked by `npm run check:viewports`">
        <div data-testid="four-field-band">
          <PageFrame
            title="Audit-Log"
            toolbar={
              <>
                {["Aktion", "Benutzer", "Modul", "Status"].map((l) => (
                  <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle" }]} />
                ))}
              </>
            }
            count="12 Einträge"
          >
            {rows}
          </PageFrame>
        </div>
      </Variant>
      <Variant label="crowded band — joined labels give way (ellipsis) before the value truncates; checked by `npm run check:joined-label` at 1440px and 430px">
        <div data-testid="crowded-band">
          <PageFrame
            title="Kostenstellen"
            filterCount={4}
            toolbar={
              <>
                {["Verantwortliche Abteilung", "Kostenstellengruppe"].map((l) => (
                  <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle Werte (ungefiltert)" }]} />
                ))}
                <SegmentedControl
                  label="Genehmigungsstatus"
                  value="a"
                  onValueChange={() => {}}
                  options={[{ value: "a", label: "Alle" }, { value: "b", label: "Offen" }]}
                />
                <NativeField label="Buchungsperiode Geschäftsjahr" type="number" value={2026} onChange={() => {}} />
              </>
            }
          >
            {rows}
          </PageFrame>
          {/* a custom flex consumer of the shared class: its label keeps the text floor (≤8rem), asserted by check:joined-label; row sized to fit floor + value */}
          <div data-flex-consumer="" className="mt-3 flex h-9 w-80 overflow-hidden rounded-md border">
            <span data-joined-label="" className={`${JOINED_LABEL_CLASS} border-r`}>
              <JoinedLabelText>Verantwortliche Abteilung</JoinedLabelText>
            </span>
            <span className="flex shrink-0 items-center px-3 text-sm">Alle Werte (ungefiltert)</span>
          </div>
        </div>
      </Variant>
      <Variant label="short and long German labels keep their text — never a one-letter stub at 1440px and 1024px; checked by `npm run check:joined-label`">
        <div data-testid="german-label-band">
          <PageFrame
            title="Gesellschaften"
            filterCount={3}
            toolbar={
              <>
                {["Status", "Periodenvergleich", "Inhabergeführt"].map((l) => (
                  <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle" }]} />
                ))}
              </>
            }
          >
            {rows}
          </PageFrame>
        </div>
      </Variant>
      <Variant label="filter sheet at 430px — long German labels wrap to at most two lines in the fixed 130px label column instead of truncating (open Filter)">
        <div className="w-[430px] max-w-full">
          <PageFrame
            title="Gruppen"
            filterCount={4}
            toolbar={
              <>
                {["Inhabergeführt", "Konsolidierungsgruppe"].map((l) => (
                  <SelectField key={l} label={l} value="all" onChange={() => {}} options={[{ value: "all", label: "Alle" }]} />
                ))}
                <SegmentedControl
                  label="Genehmigungsstatus"
                  value="a"
                  onValueChange={() => {}}
                  options={[{ value: "a", label: "Alle" }, { value: "b", label: "Offen" }]}
                />
                <NativeField label="Inhabergeführt" type="number" value={2026} onChange={() => {}} />
              </>
            }
          >
            {rows}
          </PageFrame>
        </div>
      </Variant>
      <Variant label="explicit width sets the whole joined box (label + control): the label yields first, then the value truncates; nothing overflows — checked by `npm run check:joined-label`">
        <div data-testid="fixed-width-band">
          <PageFrame
            title="Feste Breite"
            filterCount={4}
            toolbar={
              <>
                <NativeField label="Wochen" type="number" className="w-28" value={12} onChange={() => {}} />
                <NativeField label="Suche" type="number" className="w-80" value={12} onChange={() => {}} />
                <SelectField
                  label="Jahr"
                  className="w-64"
                  value="all"
                  onChange={() => {}}
                  options={[{ value: "all", label: "2026" }]}
                />
                <SelectField
                  label="Verantwortliche Abteilung"
                  className="w-40"
                  value="all"
                  onChange={() => {}}
                  options={[{ value: "all", label: "Alle Werte (ungefiltert)" }]}
                />
              </>
            }
          >
            {rows}
          </PageFrame>
        </div>
      </Variant>
      <Variant label="content-fit selects — no width class: each trigger is as wide as label + its LONGEST option, never the band, and keeps that width when the selection changes; checked by `npm run check:joined-label`">
        <div data-testid="content-fit-band">
          <PageFrame
            title="Kontenplan"
            toolbar={
              <>
                <SelectField
                  label="Jahr"
                  value={year}
                  onChange={setYear}
                  options={[
                    { value: "2024", label: "2024" },
                    { value: "2025", label: "2025 · A" },
                    { value: "2026", label: "2026 · A+B" },
                  ]}
                />
                {/* the bare-trigger form consumers compose: `options` feeds the width */}
                <Select value={structure} onValueChange={setStructure}>
                  <SelectTrigger label="Struktur" options={["GKV", "HGB §275 GKV"]}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">GKV</SelectItem>
                    <SelectItem value="long">HGB §275 GKV</SelectItem>
                  </SelectContent>
                </Select>
              </>
            }
          >
            {rows}
          </PageFrame>
        </div>
      </Variant>
      <Variant label="narrow container (360px) — a content-fit band select whose longest option is wider than the container caps at it and ellipsizes; outside a band a labelled select (bare trigger or SelectField) fills its row, no option ghosts; checked by `npm run check:joined-label`">
        <div data-testid="content-fit-narrow" className="w-[360px] max-w-full space-y-4">
          <PageFrame
            title="Kennzahlen"
            toolbar={<SelectField label="Zeile" value={line} onChange={setLine} options={lineOptions} />}
          >
            {null}
          </PageFrame>
          <div className="space-y-3 rounded-md border p-3">
            {/* a form card, outside any band: the controlling-app deck-figure case — long value
                (ellipsized) and short value (start-aligned in the filled row) */}
            {([[line, setLine], [formLine, setFormLine]] as const).map(([v, set], i) => (
              <Select key={i} value={v} onValueChange={set}>
                <SelectTrigger label="Zeile" options={lineOptions.map((o) => o.label)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {lineOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}
            <SelectField label="Zeile" value={formLine} onChange={setFormLine} options={lineOptions} />
          </div>
        </div>
      </Variant>
      <Variant label="non-sheet narrow host (430px) — a joined number NativeField in any auto-width host shrinks to fit; only ToolbarBand re-floors it; checked by `npm run check:joined-label`">
        <div data-testid="joined-narrow-host" className="w-[430px] max-w-full">
          <ToolbarBandContext.Provider value={true}>
            <NativeField label="Betrag (Wochen)" type="number" value={12} onChange={() => {}} />
          </ToolbarBandContext.Provider>
        </div>
      </Variant>
      <Variant label="crowded band — SearchInput holds its 14rem floor (placeholder never clipped); the band scrolls instead. minWidth overrides it">
        <div className="w-[34rem] max-w-full">
          <PageFrame
            title="Aufgaben"
            toolbar={
              <>
                <SearchInput placeholder="Aufgabe" />
                <SelectField
                  label="Status"
                  value="a"
                  onChange={() => {}}
                  options={[{ value: "a", label: "Alle Status" }]}
                />
                <SelectField
                  label="Bearbeiter"
                  value="a"
                  onChange={() => {}}
                  options={[{ value: "a", label: "Alle Bearbeiter" }]}
                />
                <SearchInput placeholder="Wide floor (minWidth=20rem)" minWidth="20rem" />
              </>
            }
          >
            <p className="text-sm text-muted-foreground">Rows</p>
          </PageFrame>
        </div>
      </Variant>
      <Variant label="nested PageFrame (derived, no prop) — titles itself with NestedPageHeading and joins the parent's surface">
        <PageFrame
          title="Einstellungen"
          toolbar={
            <SegmentedControl
              aria-label="Bereich"
              value="a"
              onValueChange={() => {}}
              options={[
                { value: "a", label: "Abrechnung" },
                { value: "b", label: "Team" },
              ]}
            />
          }
        >
          <PageFrame title="Abrechnung" subtitle="Zuletzt geändert vor 2 Tagen" count="2 Ergebnisse">
            {rows}
          </PageFrame>
        </PageFrame>
      </Variant>
    </div>
  );
}
