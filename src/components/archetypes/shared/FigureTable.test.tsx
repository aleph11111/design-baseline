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
import { statementGridClass } from "./FigureTable";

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

    const reportGrid = "grid min-w-[23.75rem] grid-cols-[minmax(7rem,1fr)_3rem_5.5rem_6rem] gap-x-3";
    const statementGrid = statementGridClass(2);

    for (const [grid, container, minRows] of [
      [reportGrid, r, 2], // header + one line row
      [statementGrid, s, 3], // header + data + totals rows
    ] as const) {
      const gridRows = Array.from(container.querySelectorAll("div")).filter(
        (el) =>
          typeof el.className === "string" &&
          el.className.includes(grid.split(" ")[1] ?? ""),
      );
      // Header + every data/total row share the exact template.
      expect(gridRows.length).toBeGreaterThanOrEqual(minRows);
      // The layout tokens (min width + column template) are shared exactly;
      // a statement row may swap the grid's default background for its tier.
      const layout = grid.split(" ").filter((t) => t.startsWith("min-w-") || t.startsWith("grid-cols-"));
      for (const row of gridRows) {
        for (const token of layout) expect(row.className).toContain(token);
      }
    }
  });

  it("emits only static statement grid templates", () => {
    // Every grid class is a fixed literal the Tailwind scanner sees — one per
    // column count (1–13), no runtime composition. Label about a quarter wide
    // and pinned; twelve months fit at 68rem.
    for (let n = 1; n <= 13; n++) {
      const grid = statementGridClass(n);
      expect(grid).toContain("grid-cols-[minmax(min(max(7rem,25%),40cqw),1fr)_");
      expect(grid.match(/minmax\(3\.75rem,8rem\)/g)).toHaveLength(n);
      expect(grid).toContain("[&>:first-child]:sticky [&>:first-child]:left-0");
    }
    expect(statementGridClass(12)).toContain("min-w-[68rem] gap-x-2");
    expect(statementGridClass(3)).toContain("min-w-[20.5rem] gap-x-3");
    // Past the table's realistic width there is no template to emit.
    expect(() => statementGridClass(14)).toThrow(
      /no static grid template for 14 numeric columns/,
    );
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
