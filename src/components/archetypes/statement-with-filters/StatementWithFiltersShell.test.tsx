import { afterEach, describe, expect, it } from "vitest";
import * as React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { StatementWithFiltersShell } from "./StatementWithFiltersShell";
import { ControlDensityProvider } from "../../ui/toolbar-band";
import { StatementTable, StatementRow, StatementTotalRow } from "./StatementTable";

afterEach(() => {
  cleanup();
});

describe("StatementWithFiltersShell", () => {
  it("titles the page once, as the h1, with no on-surface title", () => {
    const { container } = render(
      <StatementWithFiltersShell title="Yield 2026">
        <div>body</div>
      </StatementWithFiltersShell>,
    );

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Yield 2026");
    expect(screen.getAllByText("Yield 2026")).toHaveLength(1);
    expect(container.querySelector('[data-slot="surface-header"]')).toBeNull();
  });

  it("puts selectors in the toolbar band, verbs in the header, toggles in the View menu", () => {
    render(
      <StatementWithFiltersShell
        title="Yield 2026"
        toolbar={<button type="button">Season</button>}
        actions={{ primary: { label: "Export" } }}
        viewOptions={<div />}
      >
        <div>body</div>
      </StatementWithFiltersShell>,
    );

    const band = screen.getByText("Season").closest(".border-b") as HTMLElement;
    expect(band).not.toBeNull();
    expect(band.textContent).toContain("View");
    expect(band.contains(screen.getByText("Export"))).toBe(false);
  });
});

describe("StatementWithFiltersShell — back link", () => {
  it("renders PageFrame's back link when backHref is passed", () => {
    render(
      <StatementWithFiltersShell
        title="Yield 2026"
        backHref="/workspace"
        backLabel="Workspace"
      >
        <div>body</div>
      </StatementWithFiltersShell>,
    );
    expect(screen.getByRole("link", { name: "Workspace" }).getAttribute("href")).toBe(
      "/workspace",
    );
  });

  it("renders no back link without backHref (unchanged)", () => {
    render(
      <StatementWithFiltersShell title="Yield 2026">
        <div>body</div>
      </StatementWithFiltersShell>,
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("routes the back link through renderBackLink", () => {
    render(
      <StatementWithFiltersShell
        title="Yield 2026"
        backHref="/workspace"
        renderBackLink={(href, label) => <a data-router href={href}>{label}</a>}
      >
        <div>body</div>
      </StatementWithFiltersShell>,
    );
    expect(screen.getByText("Back").hasAttribute("data-router")).toBe(true);
  });
});

describe("StatementTable", () => {
  it("renders the column header row automatically from `columns`", () => {
    const { container } = render(
      <StatementTable columns={["Row", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
      </StatementTable>,
    );

    ["Row", "Honey", "Wax"].forEach((label) => {
      expect(container.textContent).toContain(label);
    });
    expect(container.textContent).toContain("Meadow hive");
    expect(container.textContent).toContain("12.4");
  });

  it("renders a tinted totals row distinct from data rows", () => {
    const { container } = render(
      <StatementTable columns={["Row", "Honey", "Wax"]}>
        <StatementRow label="Meadow hive" cells={["12.4", "3.1"]} />
        <StatementTotalRow label="Total" cells={["96.0", "22.9"]} />
      </StatementTable>,
    );

    const tintedTotal = Array.from(
      container.querySelectorAll("div"),
    ).find((el) => el.className.includes("var(--color-muted)_40%"));
    expect(tintedTotal?.textContent).toContain("Total");
    expect(tintedTotal?.textContent).toContain("96.0");
  });
});

/** The grid row (a FigureRow) whose label reads `text`. */
function rowOf(container: HTMLElement, text: string): HTMLElement {
  const label = screen.getByText(text);
  const row = label.closest(".grid") as HTMLElement | null;
  expect(row).not.toBeNull();
  expect(container.contains(row)).toBe(true);
  return row!;
}

describe("StatementTable — one-line rows with tiers", () => {
  const LONG = "1. Technical equipment and machinery for honey extraction, filtering and bottling";

  function renderTiers() {
    return render(
      <StatementTable columns={["Position", "Jan", "Feb"]}>
        <StatementRow tier="group" label="A. Fixed assets" cells={["10", "11"]} />
        <StatementRow tier="subgroup" label="I. Tangible assets" cells={["10", "11"]} />
        <StatementRow tier="leaf" label={LONG} code="0400" cells={["10", null]} indent={2} />
        <StatementTotalRow tier="grand-total" label="Total assets" cells={["10", "11"]} />
      </StatementTable>,
    );
  }

  it("renders every row on one fixed-height line with a truncating, unindented label", () => {
    const { container } = renderTiers();
    for (const text of ["A. Fixed assets", "I. Tangible assets", LONG, "Total assets"]) {
      const row = rowOf(container, text);
      expect(row.className).toContain("h-8");
      expect(row.className).toContain("whitespace-nowrap");
      expect(screen.getByText(text).className).toContain("truncate");
      // No indentation tier survives, even for the deprecated `indent` prop.
      const labelCell = row.firstElementChild as HTMLElement;
      expect(labelCell.className).not.toMatch(/\bpl-\d/);
      expect(labelCell.className).not.toContain("border-l");
    }
    // The account code is never in the row itself.
    expect(rowOf(container, LONG).textContent).not.toContain("0400");
  });

  it("keys weight and whole-row background to the tier; the grand total is dark", () => {
    const { container } = renderTiers();
    const group = rowOf(container, "A. Fixed assets");
    expect(group.className).toContain("bg-muted");
    expect(group.className).toContain("border-t");
    expect((group.firstElementChild as HTMLElement).className).toContain("font-bold");

    const sub = rowOf(container, "I. Tangible assets");
    expect(sub.className).toContain("var(--color-muted)_40%");
    expect((sub.firstElementChild as HTMLElement).className).toContain("font-semibold");

    const leaf = rowOf(container, LONG);
    expect(leaf.className).toContain("bg-card");
    expect((leaf.firstElementChild as HTMLElement).className).toContain("font-normal");

    const grand = rowOf(container, "Total assets");
    expect(grand.className).toContain("bg-foreground");
    const figures = Array.from(grand.children).slice(1) as HTMLElement[];
    figures.forEach((cell) => {
      expect(cell.className).toContain("text-background");
      expect(cell.className).not.toContain("font-semibold");
    });
  });

  it("pins the label column and renders a null figure as a muted dash", () => {
    const { container } = renderTiers();
    const leaf = rowOf(container, LONG);
    expect(leaf.className).toContain("[&>:first-child]:sticky");
    expect(leaf.className).toContain("[&>:first-child]:bg-inherit");
    const dash = Array.from(leaf.children)[2] as HTMLElement;
    expect(dash.textContent).toBe("—");
    expect(dash.querySelector(".text-muted-foreground\\/60")).not.toBeNull();
  });

  it("shows the full label and the account code in a tooltip on keyboard focus", async () => {
    renderTiers();
    const trigger = screen.getByText(LONG);
    expect(trigger.getAttribute("tabindex")).toBe("0");
    act(() => {
      trigger.focus();
    });
    const tip = await screen.findByRole("tooltip");
    expect(tip.textContent).toContain(LONG);
    expect(tip.textContent).toContain("0400");
  });
});

describe("StatementRow — disclosure, trailing markers and row kinds", () => {
  const LONG = "3. Year-end valuation adjustment on doubtful receivables from the autumn market";

  function Harness() {
    const [open, setOpen] = React.useState(true);
    return (
      <StatementTable columns={["Position", "Jan"]}>
        <StatementRow
          tier="group"
          label="B. Current assets"
          disclosure={{ expanded: open, onToggle: () => setOpen((v) => !v), label: "Children of B. Current assets" }}
          cells={["10"]}
        />
        {open ? (
          <StatementRow
            kind="adjustment"
            label={LONG}
            code="1249"
            trailing={<a href="#rule">Rule</a>}
            cells={["-4"]}
          />
        ) : null}
        <StatementRow kind="kpi" label="Equity ratio" cells={["77 %"]} />
      </StatementTable>
    );
  }

  it("toggles aria-expanded and the child rows through the disclosure button", () => {
    render(<Harness />);
    const btn = screen.getByRole("button", { name: "Children of B. Current assets" });
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.queryByText(LONG)).not.toBeNull();
    act(() => {
      btn.click();
    });
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(LONG)).toBeNull();
  });

  it("keeps the button and the trailing link out of the tooltip and out of the focusable label", async () => {
    render(<Harness />);
    const trigger = screen.getByText(LONG);
    // Tab order: the label trigger contains no interactive descendant.
    expect(trigger.querySelector("a,button")).toBeNull();
    act(() => {
      trigger.focus();
    });
    const tip = await screen.findByRole("tooltip");
    expect(tip.textContent).toContain(LONG);
    expect(tip.textContent).toContain("1249");
    expect(tip.textContent).not.toContain("Rule");
    // Each interactive node exists exactly once in the DOM with the tooltip open.
    expect(screen.getAllByRole("link", { name: "Rule" })).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: "Children of B. Current assets" })).toHaveLength(1);
  });

  it("renders the trailing markers after the label, never truncating, on the one-line row", () => {
    const { container } = render(<Harness />);
    const trailing = container.querySelector('[data-slot="statement-row-trailing"]') as HTMLElement;
    expect(trailing.className).toContain("shrink-0");
    expect(trailing.className).not.toContain("truncate");
    const label = screen.getByText(LONG);
    expect(label.className).toContain("truncate");
    // Order inside the pinned cell: label, then markers.
    expect(label.compareDocumentPosition(trailing) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(rowOf(container, LONG).className).toContain("h-8");
  });

  it("keys the adjustment tint and the KPI italic to the row kind", () => {
    const { container } = render(<Harness />);
    expect(rowOf(container, LONG).className).toContain("var(--color-warning)_14%");
    const kpi = rowOf(container, "Equity ratio");
    expect((kpi.firstElementChild as HTMLElement).className).toContain("italic");
  });

  it("keeps the one 32px row height under touch density; hit areas overhang instead", () => {
    const { container } = render(
      <ControlDensityProvider density="touch">
        <Harness />
      </ControlDensityProvider>,
    );
    expect(rowOf(container, LONG).className).toContain("h-8");
    expect(rowOf(container, LONG).className).not.toContain("h-11");
    const btn = screen.getByRole("button", { name: "Children of B. Current assets" });
    expect(btn.className).toContain("after:min-h-11");
    expect(btn.className).toContain("h-4");
    const trailing = container.querySelector('[data-slot="statement-row-trailing"]') as HTMLElement;
    expect(trailing.className).toContain("[&_a]:after:min-h-11");
  });
});

describe("StatementTable — highlighted period columns", () => {
  afterEach(cleanup);
  const cols = ["Position", ...Array.from({ length: 13 }, (_, i) => `M${i + 1}`)];
  const figs = Array.from({ length: 13 }, (_, i) => `${i + 1}`);
  const TINT = "var(--color-status-info-bg)";
  const tinted = (el: Element) => el.className.includes(TINT);
  function table(highlight?: number[]) {
    return render(
      <StatementTable columns={cols} highlightColumns={highlight}>
        <StatementRow tier="group" label="Group" cells={figs} />
        <StatementRow label="Leaf" cells={figs} />
        <StatementTotalRow tier="grand-total" label="Grand total" cells={figs} />
      </StatementTable>,
    );
  }
  const header = (c: HTMLElement) => c.querySelector('[data-slot="figure-table-header"]')!;
  const rows = (c: HTMLElement) => [...header(c).nextElementSibling!.children];

  it("tints column 10 in the header and every row, with a labelled dot, and nothing else", () => {
    const { container } = table([10]);
    const hcells = [...header(container).children];
    expect(hcells.map(tinted)).toEqual(cols.map((_, i) => i === 10));
    expect(screen.getByLabelText("Different source than base period")).toBeTruthy();
    for (const row of rows(container)) {
      expect([...row.children].map(tinted)).toEqual(cols.map((_, i) => i === 10));
    }
    // the grand total's dark row keeps a readable figure on the light tint
    const grand = rows(container)[2]!.children[10]!;
    expect(grand.className).toContain("text-foreground");
    expect(grand.className).not.toContain("text-background");
  });

  it("ignores index 0 and out-of-range indices, and renders unchanged markup when omitted", () => {
    const plain = table().container.innerHTML;
    cleanup();
    const { container } = table([0, 14, -1, 2.5]);
    expect(container.innerHTML).toBe(plain);
    expect(screen.queryByRole("img")).toBeNull();
  });
});

describe("StatementTotalRow — trailing markers", () => {
  afterEach(cleanup);
  const LABEL = "Total current assets including the year-end valuation adjustments";
  for (const tier of ["total", "grand-total"] as const) {
    it(`renders the marker after the label, never truncating, once, outside the tooltip (${tier})`, async () => {
      const { container } = render(
        <StatementTable columns={["Position", "Jan"]}>
          <StatementTotalRow
            tier={tier}
            label={LABEL}
            code="1999"
            cells={["1"]}
            trailing={<span role="img" aria-label="Includes adjusted figures" />}
          />
        </StatementTable>,
      );
      const trailing = container.querySelector('[data-slot="statement-row-trailing"]') as HTMLElement;
      expect(trailing.className).toContain("shrink-0");
      const trigger = screen.getByText(LABEL);
      expect(trigger.compareDocumentPosition(trailing) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      act(() => {
        trigger.focus();
      });
      const tip = await screen.findByRole("tooltip");
      expect(tip.textContent).toContain("1999");
      expect(tip.querySelector('[aria-label="Includes adjusted figures"]')).toBeNull();
      expect(screen.getAllByRole("img", { name: "Includes adjusted figures" })).toHaveLength(1);
      // the marker inherits the row's label colour: on the dark grand total that is the light text
      if (tier === "grand-total") expect(trailing.closest(".text-background")).not.toBeNull();
    });
  }

  it("renders a total row without trailing unchanged (no marker slot)", () => {
    const { container } = render(
      <StatementTable columns={["Position", "Jan"]}>
        <StatementTotalRow label="Total" cells={["1"]} />
      </StatementTable>,
    );
    expect(container.querySelector('[data-slot="statement-row-trailing"]')).toBeNull();
  });
});
