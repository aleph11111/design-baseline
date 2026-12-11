import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { COL_HEADER_CLASS } from "../../layout/overline";
import {
  ReportLineTable,
  ReportLineRow,
} from "../report";
import {
  StatementTable,
  StatementRow,
  StatementTotalRow,
} from "../statement-with-filters";
import { statementGridClass, statementTemplateClass } from "./FigureTable";

afterEach(() => {
  cleanup();
});

/** The figure-table column-header row — the div carrying `COL_HEADER_CLASS`. */
function headerRow(container: HTMLElement): HTMLElement | null {
  return (
    Array.from(container.querySelectorAll("div")).find(
      (el) => typeof el.className === "string" && el.className.includes(COL_HEADER_CLASS) && el.className.includes("border-b"),
    ) ?? null
  );
}

/** The figure (numeric) cells — tabular `text-[13px]` divs (house sans, ADR-0009). */
function figureCells(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll("div"),
  ).filter(
    (el) =>
      typeof el.className === "string" &&
      el.className.includes("tabular-nums") &&
      el.className.includes("text-[13px]"),
  );
}

describe("FigureTable — shared figure-table signature", () => {
  it("renders one column-header treatment across both archetypes", () => {
    const { container: r } = render(
      <ReportLineTable>
        <ReportLineRow
          name="Plakate A2"
          qty="120"
          unit="3,40 €"
          sum="408,00 €"
        />
      </ReportLineTable>,
    );
    const { container: s } = render(
      <StatementTable columns={["Hive", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
      </StatementTable>,
    );

    for (const container of [r, s]) {
      // The column-header label rung is composed once (COL_HEADER_CLASS) and
      // never re-typed: header carries it plus the bottom hairline + py-2.
      const header = headerRow(container);
      expect(header).not.toBeNull();
      expect(header?.className).toContain(COL_HEADER_CLASS);
      expect(header?.className).toContain("border-b border-border py-2");

      // The hairline row-divide body sits under the header.
      const body = Array.from(container.querySelectorAll("div")).find(
        (el) =>
          typeof el.className === "string" &&
          el.className.includes("divide-y divide-border/70"),
      );
      expect(body).not.toBeNull();
    }
  });

  it("renders one figure-cell treatment across both archetypes (terminal promotion)", () => {
    const { container: r } = render(
      <ReportLineTable>
        <ReportLineRow
          name="Plakate A2"
          qty="120"
          unit="3,40 €"
          sum="408,00 €"
        />
      </ReportLineTable>,
    );
    const { container: s } = render(
      <StatementTable columns={["Hive", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
      </StatementTable>,
    );

    for (const container of [r, s]) {
      const cells = figureCells(container);
      // Every non-terminal figure cell: the muted figure-cell base treatment —
      // sans tabular 13px, muted (the terminal cell carries the promotion
      // instead; alignment is per-archetype via `cellAlign` and asserted
      // separately for the statement below).
      cells.slice(0, -1).forEach((cell) => {
        expect(cell.className).toContain("text-[13px] tabular-nums");
        expect(cell.className).not.toContain("font-mono");
        expect(cell.className).toContain("text-muted-foreground");
        expect(cell.className).not.toContain("font-semibold");
      });
      // The terminal cell is the promoted headline figure.
      const terminal = cells[cells.length - 1];
      expect(terminal).toBeDefined();
      expect(terminal!.className).toContain("text-foreground");
      expect(terminal!.className).not.toContain("font-semibold");
    }

    // The statement keeps the shared right-alignment default for every
    // numeric cell (the report's qty column opts into `text-center`).
    figureCells(s).forEach((cell) => {
      expect(cell.className).toContain("text-right");
    });
  });

  it("shares one static grid per archetype between header and every row", () => {
    const { container: r } = render(
      <ReportLineTable>
        <ReportLineRow
          name="Plakate A2"
          qty="120"
          unit="3,40 €"
          sum="408,00 €"
        />
      </ReportLineTable>,
    );
    const { container: s } = render(
      <StatementTable columns={["Hive", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
        <StatementTotalRow label="Total" cells={["96.0", "22.9"]} />
      </StatementTable>,
    );

    // Report: every row is its own grid on the exact template.
    const reportGrid = "grid min-w-[23.75rem] grid-cols-[minmax(7rem,1fr)_3rem_5.5rem_6rem] gap-x-3";
    const reportRows = Array.from(r.querySelectorAll("div")).filter(
      (el) => typeof el.className === "string" && el.className.includes("grid-cols-[minmax(7rem,1fr)_3rem_5.5rem_6rem]"),
    );
    expect(reportRows.length).toBeGreaterThanOrEqual(2); // header + one line row
    for (const row of reportRows) for (const t of reportGrid.split(" ")) expect(row.className).toContain(t);

    // Statement: the template is set once on the table; the header and every
    // data / totals row are subgrids of it, so a track is sized across all rows.
    const tables = Array.from(s.querySelectorAll("div")).filter(
      (el) => typeof el.className === "string" && el.className.includes(statementTemplateClass(2)),
    );
    expect(tables).toHaveLength(1);
    const header = s.querySelector('[data-slot="figure-table-header"]')!;
    expect(header.parentElement).toBe(tables[0]);
    const rows = [header, ...Array.from(header.nextElementSibling!.children)];
    expect(rows).toHaveLength(3); // header + data + totals rows
    for (const row of [header.nextElementSibling!, ...rows]) {
      expect(row.className).toContain("grid-cols-subgrid");
      expect(row.className).toContain("col-span-full");
    }
  });

  it("emits only static statement grid templates", () => {
    // Every class is a fixed literal the Tailwind scanner sees — one template
    // per column count (1–14), no runtime composition.
    for (let n = 1; n <= 14; n++) {
      const template = statementTemplateClass(n);
      // label: floor min(11.25rem,40cqw), grows to about a quarter (or the
      // leftover once every figure track is at 8rem)
      expect(template).toContain("grid-cols-[minmax(min(11.25rem,max(7rem,25%),40cqw),max(min(max(7rem,25%),40cqw),calc(100%_-_");
      // figure tracks: never narrower than their widest figure
      expect(template).toContain(`_repeat(${n},minmax(max-content,1fr))]`);
      // the row is a pinned-label subgrid with the 3.75rem figure floor
      expect(statementGridClass(n)).toContain("grid-cols-subgrid");
      expect(statementGridClass(n)).toContain("[&>:first-child]:sticky [&>:first-child]:left-0");
      expect(statementGridClass(n)).toContain("[&>:not(:first-child)]:min-w-[3.75rem]");
    }
    // the label's growth cap leaves every figure track at most 8rem plus gap
    expect(statementTemplateClass(12)).toContain("calc(100%_-_102rem)");
    expect(statementTemplateClass(12)).toContain("gap-x-2");
    expect(statementTemplateClass(3)).toContain("calc(100%_-_26.25rem)");
    expect(statementTemplateClass(3)).toContain("gap-x-3");
    // Past the table's realistic width there is no template to emit.
    // a rolling thirteen months plus a total: 14 figure tracks
    expect(statementTemplateClass(14)).toContain("calc(100%_-_119rem)");
    expect(statementTemplateClass(14)).toContain("gap-x-2");
    expect(statementTemplateClass(14)).toContain("_repeat(14,minmax(max-content,1fr))]");
    expect(statementGridClass(14)).toContain("grid-cols-subgrid");
    expect(() => statementTemplateClass(15)).toThrow(/no static grid template for 15 numeric columns/);
    expect(() => statementGridClass(15)).toThrow(/no static grid template for 15 numeric columns/);
  });

  it("renders a fourteen-column statement (a rolling thirteen months plus a total)", () => {
    const cols = ["Position", ...Array.from({ length: 13 }, (_, i) => `M${i + 1}`), "Total"];
    const figs = Array.from({ length: 14 }, (_, i) => `${i + 1}`);
    const { container } = render(
      <StatementTable columns={cols}>
        <StatementRow label="Leaf" cells={figs} />
      </StatementTable>,
    );
    expect(container.querySelector('[data-slot="figure-table-header"]')!.children).toHaveLength(15);
  });

  it("promotes every totals-row cell (strong emphasis)", () => {
    const { container } = render(
      <StatementTable columns={["Hive", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
        <StatementTotalRow label="Total" cells={["96.0", "22.9"]} />
      </StatementTable>,
    );

    const tinted = Array.from(container.querySelectorAll("div")).find(
      (el) => typeof el.className === "string" && el.className.includes("var(--color-muted)_40%"),
    );
    expect(tinted).not.toBeNull();
    const cells = Array.from(tinted!.children).filter(
      (el) =>
        el instanceof HTMLDivElement &&
        typeof el.className === "string" &&
        el.className.includes("tabular-nums"),
    );
    expect(cells.length).toBe(2);
    cells.forEach((cell) => {
      expect(cell.className).toContain("text-foreground");
      expect(cell.className).not.toContain("font-semibold");
    });
  });
});
