import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { StatementWithFiltersShell } from "./StatementWithFiltersShell";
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
