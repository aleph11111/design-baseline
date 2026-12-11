/**
 * statement-with-filters-demo.tsx
 *
 * Sandbox demo for the F (statement-with-filters) archetype — one read-only
 * statement re-scoped by a set of selectors. Domain: a community beekeeping
 * club's **month-end balance sheet**, twelve month columns wide, with long
 * position names (club nouns, far from any source project's ledger).
 *
 * Every slot of the one page frame (ADR-0008) is shown:
 *   - `title` — "Balance sheet", the page h1, passed once.
 *   - `actions` — the document verbs: Export, PDF.
 *   - `toolbar` — the scoping selectors (Side · Year · Structure); each
 *     re-scopes the whole statement. Each carries its label joined to the box
 *     at the band's one control height (STYLE.md "Toolbar field labels").
 *   - `viewOptions` — display-only toggles in the View menu (decimals,
 *     subtotals, zero rows); they change how the statement shows, not which.
 *   - body — a `<StatementTable>` of one-line rows: every row tier (group,
 *     subgroup, leaf), the subtotal rows, and the dark grand total. Zero
 *     figures render as the muted dash; codes live only in the label tooltip.
 *     Rows with children carry a disclosure chevron that collapses their
 *     subtree; an adjustment row (warning tint) and the KPI rows (italic)
 *     carry trailing markers — a badge, a rule link, a deviation icon, a KPI
 *     icon — that stay visible while the label truncates.
 *
 * The page holds no balance math — `computeStatement` (the "backend") returns
 * the statement for the full selector tuple. Types are LOCAL.
 */

import * as React from "react";
import { AlertTriangle, Calculator, Download, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  StatementWithFiltersShell,
  StatementTable,
  StatementRow,
  StatementTotalRow,
} from "@/components/archetypes/statement-with-filters";
import { formatFigure } from "@/lib/format";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";

// ---------------------------------------------------------------------------
// Domain — a beekeeping club's balance sheet, month-end balances
// ---------------------------------------------------------------------------

type Side = "assets" | "liabilities";
/** A calendar year, or the rolling thirteen months ending December 2026 (December 2025 first). */
type Year = "2025" | "2026" | "rolling";
type Structure = "positions" | "groups";
/** The reporting entity: the club itself, or the regional federation it belongs to (7-digit figures, accounting negatives, a year-change column). */
type Entity = "club" | "federation";

/** The selector tuple — the single source of "which statement is showing". */
type Tuple = { entity: Entity; side: Side; year: Year; structure: Structure };

/** A position of the chart: a leaf carries a code and a base balance (`zeroIn`: months it is empty). */
type Node = {
  label: string;
  code?: string;
  base?: number;
  zeroIn?: number[];
  /** A correction entry on top of the booked figures (renders as the adjustment row). */
  adjustment?: boolean;
  /** Flagged for a deviation the treasurer should look at. */
  deviation?: string;
  children?: Node[];
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ASSETS: Node[] = [
  {
    label: "A. Fixed assets",
    children: [
      {
        label: "I. Intangible assets",
        children: [
          { label: "1. Licences for hive-management software, website domains and similar rights and values", code: "0135", base: 1_240 },
        ],
      },
      {
        label: "II. Tangible assets",
        children: [
          { label: "1. Land, land rights and buildings including the apiary shed on leased allotment land", code: "0200", base: 18_600 },
          { label: "2. Technical equipment and machinery for honey extraction, filtering and bottling", code: "0400", base: 7_350 },
          { label: "3. Other equipment, operating and office equipment (hive boxes, frames, protective clothing)", code: "0650", base: 4_920 },
          { label: "4. Advance payments made and assets under construction for the new teaching apiary", code: "0700", base: 0 },
        ],
      },
    ],
  },
  {
    label: "B. Current assets",
    children: [
      {
        label: "I. Inventories",
        children: [
          { label: "1. Raw materials and supplies (feed sugar, foundation wax, jars and lids)", code: "3970", base: 1_860 },
          { label: "2. Finished goods and merchandise (bottled honey, beeswax candles, gift sets)", code: "7110", base: 3_410 },
        ],
      },
      {
        label: "II. Receivables and other assets",
        children: [
          { label: "1. Trade receivables from honey sales to members, market stalls and the farm shop", code: "1200", base: 2_270 },
          { label: "2. Other assets including grant claims against the regional beekeeping association", code: "1300", base: 1_500, zeroIn: [0, 1, 5, 6, 7, 8, 9, 10, 11] },
          { label: "3. Year-end valuation adjustment on doubtful receivables from the autumn market", code: "1249", base: -420, zeroIn: [0, 1, 2, 3, 4, 5, 6, 7, 8], adjustment: true },
        ],
      },
      {
        label: "III. Cash on hand and bank balances",
        children: [
          { label: "1. Cash register of the weekend market stall", code: "1000", base: 340, zeroIn: [0, 1, 10, 11] },
          { label: "2. Club current account at the cooperative bank", code: "1800", base: 9_870, deviation: "Balance moved more than 10 % against the prior month" },
        ],
      },
    ],
  },
  { label: "C. Prepaid expenses for apiary insurance and association dues", code: "1900", base: 610 },
];

const LIABILITIES: Node[] = [
  {
    label: "A. Equity",
    children: [
      { label: "I. Club capital paid in by founding and lifetime members", code: "2000", base: 20_000 },
      // The balancing position — the "backend" plugs it so both sides agree.
      { label: "II. Retained surplus or deficit carried forward from prior seasons", code: "2970" },
    ],
  },
  {
    label: "B. Provisions",
    children: [
      { label: "1. Other provisions for the annual audit and the swarm-insurance excess", code: "3070", base: 1_150 },
    ],
  },
  {
    label: "C. Liabilities",
    children: [
      { label: "1. Liabilities to banks from the extraction-equipment loan", code: "3150", base: 6_400 },
      { label: "2. Trade payables to beekeeping-supply wholesalers and the jar printer", code: "3300", base: 1_730 },
      { label: "3. Other liabilities including members' prepaid honey orders and deposits", code: "3500", base: 890, zeroIn: [0, 1, 2, 11] },
    ],
  },
  { label: "D. Deferred income from membership fees received in advance", code: "3900", base: 2_100 },
];

type Row = {
  key: string;
  label: string;
  code?: string;
  tier: "group" | "subgroup" | "leaf";
  hasChildren: boolean;
  adjustment?: boolean;
  deviation?: string;
  values: number[];
};

type Out = Array<
  | { kind: "row"; row: Row }
  | { kind: "subtotal"; key: string; label: string; values: number[]; adjusted: boolean }
>;

/** Month-end balance of one leaf — deterministic drift around its base. */
function balance(node: Node, m: number, scale: number): number {
  if (node.zeroIn?.includes(m) || !node.base) return 0;
  const drift = (((m * 7 + Number(node.code ?? 0)) % 11) - 5) / 100;
  return Math.round(node.base * scale * (1 + drift + m / 200));
}

const add = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] ?? 0));
const ZERO = MONTHS.map(() => 0);

/** Whether an adjustment entry sits anywhere under `n` — its total is then an adjusted figure. */
const hasAdjustment = (n: Node): boolean => !!n.adjustment || !!n.children?.some(hasAdjustment);

/** The amber dot flagging a total that includes adjusted figures. */
const ADJUSTED_DOT = <span role="img" aria-label="Includes adjusted figures" title="Includes adjusted figures" className="size-2 rounded-full bg-warning" />;

/** The "backend": the statement for the full tuple, pre-computed. */
function computeStatement({ entity, side, year, structure }: Tuple): {
  out: Out;
  total: number[];
  /** The bottom line includes adjusted figures (an adjustment entry sits somewhere in the tree). */
  totalAdjusted: boolean;
  kpis: Array<{ label: string; values: number[] }>;
} {
  const scale = (year === "2025" ? 0.93 : 1) * (entity === "federation" ? 34 : 1);
  // 2025 grew unevenly across positions (not one flat factor), so its ratios differ from 2026's.
  const leafValues = (n: Node) =>
    MONTHS.map((_, m) => balance(n, m, year === "2025" ? scale * (1 - (Number(n.code ?? 0) % 7) / 100) : scale));
  const sum = (n: Node): number[] =>
    n.children ? n.children.reduce((acc, c) => add(acc, sum(c)), ZERO) : leafValues(n);
  const assetsTotal = ASSETS.reduce((acc, n) => add(acc, sum(n)), ZERO);

  // Equity's balancing position = total assets minus every other liability.
  const plug = (nodes: Node[]): number[] => {
    const others = nodes.reduce((acc, n) => add(acc, sumExcept(n)), ZERO);
    return assetsTotal.map((v, i) => v - (others[i] ?? 0));
  };
  const sumExcept = (n: Node): number[] =>
    n.code === "2970" ? ZERO : n.children ? n.children.reduce((acc, c) => add(acc, sumExcept(c)), ZERO) : leafValues(n);
  const plugValues = plug(LIABILITIES);
  const valuesOf = (n: Node): number[] =>
    n.code === "2970" ? plugValues : n.children ? n.children.reduce((acc, c) => add(acc, valuesOf(c)), ZERO) : leafValues(n);

  const nodes = side === "assets" ? ASSETS : LIABILITIES;
  const out: Out = [];
  // Tier keying rule (contract Layer 6): a top-level node of this tree
  // statement is a group, a nested node with children a subgroup, every
  // other row a leaf.
  const walk = (n: Node, depth: number, key: string) => {
    const tier = depth === 0 ? "group" : n.children ? "subgroup" : "leaf";
    out.push({
      kind: "row",
      row: {
        key,
        label: n.label,
        code: n.code,
        tier,
        hasChildren: structure === "positions" && !!n.children,
        adjustment: n.adjustment,
        deviation: n.deviation,
        values: valuesOf(n),
      },
    });
    if (structure === "groups") return;
    n.children?.forEach((c, i) => walk(c, depth + 1, `${key}.${i}`));
    if (depth === 0 && n.children) {
      out.push({ kind: "subtotal", key: `${key}-total`, label: `Total ${n.label.replace(/^[A-Z]\. /, "").toLowerCase()}`, values: valuesOf(n), adjusted: hasAdjustment(n) });
    }
  };
  nodes.forEach((n, i) => walk(n, 0, String(i)));
  const equity = valuesOf(LIABILITIES[0]!);
  const current = valuesOf(ASSETS[1]!);
  const shortTerm = valuesOf(LIABILITIES[2]!);
  return {
    out,
    total: nodes.reduce((acc, n) => add(acc, valuesOf(n)), ZERO),
    totalAdjusted: nodes.some(hasAdjustment),
    // KPI rows: ratios computed from other rows, never summed from postings.
    kpis: [
      { label: "Equity ratio (equity as a share of total assets)", values: equity.map((v, i) => v / (assetsTotal[i] || 1)) },
      { label: "Current ratio (current assets against short-term liabilities)", values: current.map((v, i) => v / (shortTerm[i] || 1)) },
    ],
  };
}

// ---------------------------------------------------------------------------
// Demo page
// ---------------------------------------------------------------------------

const DEFAULT_TUPLE: Tuple = { entity: "club", side: "assets", year: "2026", structure: "positions" };

/**
 * The figure-width worst case (`?variant=federation`, a hash variant the
 * viewport check loads): the federation's 7-digit figures with decimals and
 * accounting negatives across 13 columns. No figure may paint over its
 * neighbour; the label column yields first, then the table scrolls.
 */
const FEDERATION = typeof window !== "undefined" && window.location.hash.includes("variant=federation");
/**
 * The widest statement (`?variant=rolling`): the federation over a rolling
 * thirteen months plus its change column — fourteen figure columns.
 */
const ROLLING = typeof window !== "undefined" && window.location.hash.includes("variant=rolling");

export function StatementWithFiltersDemo(): React.ReactElement {
  const [tuple, setTuple] = React.useState<Tuple>(
    ROLLING ? { ...DEFAULT_TUPLE, entity: "federation", year: "rolling" } : FEDERATION ? { ...DEFAULT_TUPLE, entity: "federation" } : DEFAULT_TUPLE,
  );
  const [decimals, setDecimals] = React.useState(FEDERATION || ROLLING);
  const [showSubtotals, setShowSubtotals] = React.useState(true);
  const [showZero, setShowZero] = React.useState(false);
  const [showKpis, setShowKpis] = React.useState(true);
  // Collapsed rows by key ("0", "0.1", …); a row hides when any ancestor is collapsed.
  const [collapsed, setCollapsed] = React.useState<ReadonlySet<string>>(new Set());
  const toggle = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const hidden = (key: string) => [...collapsed].some((k) => key.startsWith(`${k}.`));

  const { out, total, totalAdjusted, kpis } = React.useMemo(() => computeStatement(tuple), [tuple]);
  // Rolling thirteen months: December 2025 leads, taken from the 2025
  // statement row by row (same keys; totals and KPI rows by position).
  const rolling = tuple.year === "rolling";
  const prior = React.useMemo(() => (rolling ? computeStatement({ ...tuple, year: "2025" }) : null), [rolling, tuple]);
  const priorDec = React.useMemo(() => {
    const m = new Map<string, number>();
    prior?.out.forEach((o) => (o.kind === "row" ? m.set(o.row.key, o.row.values[11] ?? 0) : m.set(o.key, o.values[11] ?? 0)));
    m.set("total", prior?.total[11] ?? 0);
    prior?.kpis.forEach((k, i) => m.set(`kpi-${i}`, k.values[11] ?? 0));
    return m;
  }, [prior]);
  const lead = (key: string, values: number[]) => (rolling ? [priorDec.get(key) ?? 0, ...values] : values);
  // Plain ledger decimals (`count` kind, no currency suffix); a zero balance
  // goes to the row as `null`, which the statement renders as the muted dash.
  // The federation reports a 13th column — the change over the year (Dec
  // minus Jan) — and writes negatives in accounting parentheses.
  const federation = tuple.entity === "federation";
  const withChange = (values: number[]) =>
    federation ? [...values, (values[values.length - 1] ?? 0) - (values[0] ?? 0)] : values;
  const figure = (v: number) => {
    const text = formatFigure(Math.abs(v), "count", { decimals: decimals ? 2 : 0 });
    return v >= 0 ? text : federation ? `(${text})` : formatFigure(v, "count", { decimals: decimals ? 2 : 0 });
  };
  const cells = (key: string, values: number[]) => withChange(lead(key, values)).map((v) => (v === 0 ? null : figure(v)));

  const selector = <K extends keyof Tuple>(
    key: K,
    label: string,
    options: Array<[Tuple[K], string]>,
  ) => (
    <Select value={tuple[key]} onValueChange={(v) => setTuple((t) => ({ ...t, [key]: v }))}>
      <SelectTrigger label={label} options={options.map(([, text]) => text)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(([value, text]) => (
          <SelectItem key={value} value={value}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const sideLabel = tuple.side === "assets" ? "Assets" : "Equity & liabilities";

  return (
    <div className="space-y-5">
      <p className="max-w-prose text-sm text-muted-foreground">
        The <strong>statement-with-filters</strong> archetype — one read-only
        statement in one frame. <strong>Side</strong>, <strong>Year</strong>{" "}
        and <strong>Structure</strong> in the toolbar re-scope the whole
        statement; the <strong>View</strong> menu only changes how it shows.
        Every row is one line: hierarchy is weight plus row tint, the label
        column stays pinned while the twelve months scroll, and hovering or
        focusing a label shows its full name and account code. In 2026,
        November and December are forecast months: their columns are tinted
        and marked with a dot in the header.
        The <strong>Federation</strong> entity reports 7-digit figures in
        accounting style across thirteen columns: no figure crosses into the
        next column — the label narrows first, then the table scrolls. Its
        <strong>Rolling 13 months</strong> year adds the prior December: fourteen
        figure columns.
      </p>

      <StatementWithFiltersShell
        title="Balance sheet"
        // The statement sits under a parent route (the club's finance section):
        // the back link is the page header's, not a bespoke leading control.
        backHref="#"
        backLabel="Finance"
        subtitle={`${federation ? "Regional beekeeping federation" : "Beekeeping club"} · ${sideLabel} · month-end ${rolling ? "Dec 2025 – Dec 2026" : tuple.year}`}
        actions={{
          primary: { label: "Export", icon: Download },
          secondary: [{ label: "PDF", icon: FileText }],
        }}
        toolbar={
          <>
            {selector("entity", "Entity", [["club", "Club"], ["federation", "Federation"]])}
            {selector("side", "Side", [["assets", "Assets"], ["liabilities", "Equity & liabilities"]])}
            {selector("year", "Year", [["2025", "2025"], ["2026", "2026"], ["rolling", "Rolling 13 months"]])}
            {selector("structure", "Structure", [["positions", "Positions"], ["groups", "Groups only"]])}
          </>
        }
        filterCount={(Object.keys(DEFAULT_TUPLE) as Array<keyof Tuple>).filter((k) => tuple[k] !== DEFAULT_TUPLE[k]).length}
        filterSummary={`${federation ? "Federation · " : ""}${sideLabel} · ${rolling ? "Rolling 13 months" : tuple.year} · ${tuple.structure === "positions" ? "Positions" : "Groups only"}`}
        onResetFilters={() => setTuple(DEFAULT_TUPLE)}
        viewOptions={
          <>
            <DropdownMenuCheckboxItem checked={decimals} onCheckedChange={(v) => setDecimals(v === true)}>
              Show decimals
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={showSubtotals} onCheckedChange={(v) => setShowSubtotals(v === true)}>
              Show subtotals
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={showZero} onCheckedChange={(v) => setShowZero(v === true)}>
              Show zero rows
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={showKpis} onCheckedChange={(v) => setShowKpis(v === true)}>
              Show KPI rows
            </DropdownMenuCheckboxItem>
          </>
        }
      >
        <StatementTable
          columns={["Position", ...(rolling ? ["Dec 25"] : []), ...MONTHS, ...(federation ? ["Change"] : [])]}
          // 2026's November and December are forecast months — a different
          // source than the booked base period — so their columns are highlighted.
          highlightColumns={tuple.year === "2026" ? [11, 12] : rolling ? [12, 13] : undefined}
          highlightLabel="Forecast month, not yet booked"
        >
          {out.map((o) =>
            o.kind === "subtotal" ? (
              showSubtotals && !collapsed.has(o.key.replace(/-total$/, "")) ? <StatementTotalRow key={o.key} label={o.label} cells={cells(o.key, o.values)} trailing={o.adjusted ? ADJUSTED_DOT : undefined} /> : null
            ) : hidden(o.row.key) ||
              (!showZero && o.row.tier === "leaf" && o.row.values.every((v) => v === 0)) ? null : (
              <StatementRow
                key={o.row.key}
                label={o.row.label}
                code={o.row.code}
                tier={o.row.tier}
                kind={o.row.adjustment ? "adjustment" : undefined}
                disclosure={
                  o.row.hasChildren
                    ? {
                        expanded: !collapsed.has(o.row.key),
                        onToggle: () => toggle(o.row.key),
                        // A stable name: aria-expanded carries the state.
                        label: `Children of ${o.row.label}`,
                      }
                    : undefined
                }
                trailing={
                  o.row.adjustment ? (
                    <>
                      <Badge variant="warning">
                        Adj.
                      </Badge>
                      <a href="#" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                        Rule
                      </a>
                    </>
                  ) : o.row.deviation ? (
                    <AlertTriangle role="img" aria-label={o.row.deviation} className="size-3.5 text-warning" />
                  ) : undefined
                }
                cells={cells(o.row.key, o.row.values)}
              />
            ),
          )}
          <StatementTotalRow
            tier="grand-total"
            label={tuple.side === "assets" ? "Total assets" : "Total equity and liabilities"}
            cells={cells("total", total)}
            trailing={totalAdjusted ? ADJUSTED_DOT : undefined}
          />
          {showKpis &&
            kpis.map((k, i) => (
              <StatementRow
                key={k.label}
                kind="kpi"
                label={k.label}
                trailing={<Calculator role="img" aria-label="Computed ratio" className="size-3.5 text-muted-foreground" />}
                cells={withChange(lead(`kpi-${i}`, k.values)).map((v) => formatFigure(v, "fraction"))}
              />
            ))}
        </StatementTable>
      </StatementWithFiltersShell>
    </div>
  );
}

StatementWithFiltersDemo.displayName = "StatementWithFiltersDemo";
