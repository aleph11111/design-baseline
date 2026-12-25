import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { PageFrame } from "../../layout/PageFrame";
import { DetailSection } from "./DetailSection";
import {
  DetailOverviewShell,
  UnifiedSurfaceContext,
  type DetailOverviewShellProps,
  type StatItem,
} from "./DetailOverviewShell";

afterEach(() => {
  cleanup();
});

/** Renders the current `UnifiedSurfaceContext` value so a slot can assert on it. */
function SurfaceProbe({ label }: { label: string }): React.ReactElement {
  const unified = React.useContext(UnifiedSurfaceContext);
  return <div data-testid={label}>{String(unified)}</div>;
}

const slots = {
  title: "Order #1042",
  summary: <div>summary-slot</div>,
  content: <div>content-slot</div>,
  references: <div>references-slot</div>,
};

const sectioned = {
  title: "Order #1042",
  summary: (
    <>
      <DetailSection title="Details">summary-a</DetailSection>
      <DetailSection title="Customer">summary-b</DetailSection>
    </>
  ),
  content: (
    <>
      <DetailSection title="Lines">content-a</DetailSection>
      <DetailSection title="Notes">content-b</DetailSection>
    </>
  ),
  references: <DetailSection title="Documents">refs</DetailSection>,
};

/** The `<section>` a DetailSection rendered, found by its body text. */
function sectionOf(container: HTMLElement, text: string): HTMLElement {
  const el = Array.from(container.querySelectorAll("section")).find((s) => s.textContent?.includes(text));
  if (!el) throw new Error(`no section holding ${text}`);
  return el as HTMLElement;
}

describe("DetailOverviewShell — section-card stack (ADR-0015)", () => {
  it.each(["vertical", "rail"] as const)("%s: renders a stack body, one bordered card per main section", (layout) => {
    const { container } = render(<DetailOverviewShell {...sectioned} layout={layout} />);
    const stack = container.querySelector('[data-page-body="stack"]');
    expect(stack).not.toBeNull();
    for (const text of ["content-a", "content-b"]) {
      const card = sectionOf(container, text);
      expect(card.className).toMatch(/(^|\s)border(\s|$)/);
      expect(card.className).toContain("rounded-surface");
    }
  });

  it("vertical: summary is one card of chromeless sections; references is a card in the main column", () => {
    const { container } = render(<DetailOverviewShell {...sectioned} />);
    const stack = container.querySelector('[data-page-body="stack"]') as HTMLElement;
    const band = container.querySelector('[data-slot="detail-summary"]') as HTMLElement;
    expect(band.parentElement).toBe(stack);
    expect(band.className).toMatch(/(^|\s)border(\s|$)/);
    expect(band.className).toContain("rounded-surface");
    for (const text of ["summary-a", "summary-b"]) {
      expect(sectionOf(container, text).className).not.toMatch(/(^|\s)border(\s|$)/);
    }
    // every slot is a direct stack item, so the canvas gap separates the cards
    expect(sectionOf(container, "content-a").parentElement).toBe(stack);
    expect(sectionOf(container, "refs").parentElement).toBe(stack);
    expect(sectionOf(container, "refs").className).toMatch(/(^|\s)border(\s|$)/);
  });

  it("rail: the rail is one card (at @4xl) whose inner sections carry no border", () => {
    const { container } = render(<DetailOverviewShell {...sectioned} layout="rail" />);
    const rail = container.querySelector('[data-slot="detail-rail"]') as HTMLElement;
    expect(rail.className).toContain("@4xl:border");
    expect(rail.className).toContain("@4xl:rounded-surface");
    expect(rail.className).toContain("@4xl:bg-surface-raised");
    for (const text of ["summary-a", "summary-b", "refs"]) {
      const section = sectionOf(container, text);
      expect(rail.contains(section)).toBe(true);
      expect(section.className).not.toMatch(/(^|\s)border(\s|$)/);
    }
    // below @4xl the rail dissolves and each slot is its own card
    for (const slot of Array.from(rail.children) as HTMLElement[]) {
      expect(slot.className).toContain("@max-4xl:border");
      expect(slot.className).toContain("@max-4xl:rounded-surface");
    }
  });

  it("rail: root is a @container so the rail keys on content width, not viewport", () => {
    const { container } = render(<DetailOverviewShell {...sectioned} layout="rail" />);
    const rail = container.querySelector('[data-slot="detail-rail"]') as HTMLElement;
    expect(rail.closest(".\\@container")).not.toBeNull();
  });

  it("nested under a parent frame: no cards of its own (the flat look)", () => {
    const { container } = render(
      <PageFrame title="Customer">
        <DetailOverviewShell {...sectioned} layout="rail" />
      </PageFrame>,
    );
    const rail = container.querySelector('[data-slot="detail-rail"]') as HTMLElement;
    expect(rail.className).not.toContain("@4xl:rounded-surface");
    expect(sectionOf(container, "content-a").className).not.toMatch(/(^|\s)border(\s|$)/);
  });

  it("uses the two-column rail grid only for layout=rail", () => {
    const railGrid = "@4xl:grid-cols-[300px_minmax(0,1fr)]";

    const rail = render(<DetailOverviewShell {...slots} layout="rail" />);
    expect(rail.container.querySelector(`[class*="${railGrid}"]`)).not.toBeNull();
    cleanup();

    const vertical = render(<DetailOverviewShell {...slots} layout="vertical" />);
    expect(
      vertical.container.querySelector(`[class*="${railGrid}"]`),
    ).toBeNull();
  });

  it("rail layout: references sorts after main below @4xl (narrow order), one mount per slot", () => {
    const { container, getAllByText } = render(
      <DetailOverviewShell
        {...slots}
        layout="rail"
        stats={[{ label: "s", value: "v" }]}
      />,
    );
    const rail = container.querySelector('[class*="@4xl:sticky"]') as HTMLElement;
    // the rail dissolves below @4xl so its children join the body's flex flow
    expect(rail.className).toContain("@max-4xl:contents");
    // narrow-only flex column: at lg+ the body stays a grid (or a block), so
    // the rail's `@4xl:self-start` never shrink-wraps it horizontally
    expect((rail.parentElement as HTMLElement).className).toContain("@max-4xl:flex-col");
    expect((rail.parentElement as HTMLElement).className).not.toMatch(/(^|\s)flex(\s|$)/);
    const summary = getAllByText("summary-slot")[0]!.parentElement as HTMLElement;
    const refs = getAllByText("references-slot")[0]!.parentElement as HTMLElement;
    expect(getAllByText("summary-slot")).toHaveLength(1);
    expect(getAllByText("references-slot")).toHaveLength(1);
    expect(summary.className).not.toContain("@max-4xl:order-last");
    expect(refs.className).toContain("@max-4xl:order-last");
    // wide order unchanged: rail holds summary then references
    expect(Array.from(rail.children)).toEqual([summary, refs]);
    // no main (summary/references only): still no @4xl-wide flex column
    cleanup();
    const bare = render(
      <DetailOverviewShell title="T" layout="rail" summary={<div>s</div>} references={<div>r</div>} />,
    );
    const bareRail = bare.container.querySelector('[class*="@4xl:sticky"]') as HTMLElement;
    expect(bareRail.parentElement!.className).not.toMatch(/(^|\s)flex(\s|$)/);
    // vertical keeps references last in main, no order utilities
    cleanup();
    const v = render(<DetailOverviewShell {...slots} layout="vertical" />);
    expect(v.container.querySelector('[class*="@max-4xl:order-last"]')).toBeNull();
  });

  it("clamps the rail's sticky top by its published height so a tall rail's foot stays reachable", () => {
    const observed: Element[] = [];
    const saved = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      observe(el: Element) { observed.push(el); }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const { container } = render(<DetailOverviewShell {...slots} layout="rail" />);
      const rail = container.querySelector('[class*="@4xl:sticky"]') as HTMLElement;
      // jsdom has no layout, so the measured height is 0 — the wiring is what's under test.
      expect(rail.style.getPropertyValue("--db-rail-h")).toBe("0px");
      expect(observed[0]).toBe(rail);
      expect(rail.className).toContain(
        "@4xl:top-[min(var(--db-sticky-top,0px),calc(100dvh_-_var(--db-rail-h,0px)))]",
      );
      // no inner scroll box: the page scrolls, never the rail
      expect(rail.className).not.toMatch(/overflow-(y-)?(auto|scroll)|max-h-/);
    } finally {
      globalThis.ResizeObserver = saved;
    }
  });

  it("provides UnifiedSurfaceContext=true in the rail, not the main (rail)", () => {
    const { getByTestId } = render(
      <DetailOverviewShell
        layout="rail"
        title="Record"
        summary={<SurfaceProbe label="rail-summary" />}
        references={<SurfaceProbe label="rail-references" />}
        content={<SurfaceProbe label="main-content" />}
        stats={[{ label: "s", value: "v" }]}
      />,
    );

    expect(getByTestId("rail-summary").textContent).toBe("true");
    expect(getByTestId("rail-references").textContent).toBe("true");
    expect(getByTestId("main-content").textContent).toBe("false");
  });

  it("scopes UnifiedSurfaceContext to summary only in the vertical layout", () => {
    const { getByTestId } = render(
      <DetailOverviewShell
        layout="vertical"
        title="Record"
        summary={<SurfaceProbe label="rail-summary" />}
        content={<SurfaceProbe label="main-content" />}
        // vertical puts references in the MAIN column, so it stays carded
        references={<SurfaceProbe label="main-references" />}
      />,
    );

    expect(getByTestId("rail-summary").textContent).toBe("true");
    expect(getByTestId("main-content").textContent).toBe("false");
    expect(getByTestId("main-references").textContent).toBe("false");
  });
});

describe("DetailOverviewShell — one header path (PageFrame, ADR-0008)", () => {
  it("renders the title once, as the page h1, with no on-surface title", () => {
    const { container, getByRole, getAllByText } = render(
      <DetailOverviewShell
        title="Order #1042"
        subtitle="Parent entity"
        badges={<span>badge</span>}
        actions={{ primary: { label: "action" } }}
        backHref="/orders"
        backLabel="Orders"
        content={<div>content-slot</div>}
      />,
    );

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(getByRole("heading", { level: 1 }).textContent).toBe("Order #1042");
    expect(getAllByText("Order #1042")).toHaveLength(1);
    expect(container.querySelector('[data-slot="surface-header"]')).toBeNull();
    // header data renders above the body, not in it
    const frame = container.querySelector('[data-page-body="stack"]') as HTMLElement;
    for (const text of ["Parent entity", "badge", "action", "Orders"]) {
      expect(container.textContent).toContain(text);
      expect(frame.textContent).not.toContain(text);
    }
  });

  it("nests under a parent PageFrame: an h2, no second h1, no second surface", () => {
    const { container, getByRole } = render(
      <PageFrame title="Customer">
        <DetailOverviewShell title="Devices" content={<div>body</div>} />
      </PageFrame>,
    );

    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(getByRole("heading", { level: 2, name: "Devices" })).toBeTruthy();
    expect(container.querySelectorAll(".bg-surface-raised")).toHaveLength(1);
  });
});

describe("DetailOverviewShell — stats as StatItem[]", () => {
  it("renders a stat strip with one tile per item and no columns passed at the site", () => {
    const { container, getByText } = render(
      <DetailOverviewShell
        title="T"
        content={<div>content-slot</div>}
        stats={[
          { label: "Revenue", value: "€120" },
          { label: "Orders", value: "3" },
          { label: "Margin", value: "34%", hint: "net" },
        ]}
      />,
    );

    // The strip is a grid that collapses to columns matching the data length.
    const tileRow = container.querySelector(".grid") as HTMLElement;
    expect(tileRow).not.toBeNull();
    expect(tileRow.className).toContain("@4xl:grid-cols-3");
    // every cell renders; the hint lands too
    expect(getByText("Revenue")).toBeTruthy();
    expect(getByText("€120")).toBeTruthy();
    expect(getByText("net")).toBeTruthy();
  });

  it("caps the strip at 4 columns and floors at 2 for a single item", () => {
    const four = render(
      <DetailOverviewShell
        title="T"
        stats={[
          { label: "a", value: "1" },
          { label: "b", value: "2" },
          { label: "c", value: "3" },
          { label: "d", value: "4" },
        ]}
      />,
    );
    expect((four.container.querySelector(".grid") as HTMLElement).className).toContain(
      "@4xl:grid-cols-4",
    );
    cleanup();

    const one = render(
      <DetailOverviewShell title="T" stats={[{ label: "a", value: "1" }]} />,
    );
    expect((one.container.querySelector(".grid") as HTMLElement).className).toContain(
      "@4xl:grid-cols-2",
    );
  });

  it("renders no strip when stats is omitted", () => {
    const { container } = render(
      <DetailOverviewShell title="T" content={<div>content-slot</div>} />,
    );
    expect(container.querySelector(".grid")).toBeNull();
  });
});

describe("DetailOverviewShell — width map", () => {
  it.each([
    ["md", "max-w-3xl"],
    ["lg", "max-w-4xl"],
    ["xl", "max-w-6xl"],
  ] as const)("maps width=%s to %s", (width, expected) => {
    const { container } = render(<DetailOverviewShell {...slots} width={width} />);

    expect((container.firstElementChild as HTMLElement).className).toContain(
      expected,
    );
  });

  it("applies the contained md column by default (the record-page default)", () => {
    const { container } = render(<DetailOverviewShell {...slots} />);

    expect((container.firstElementChild as HTMLElement).className).toContain(
      "max-w-3xl",
    );
  });

  it("drops the width constraint on a rail frame", () => {
    const { container } = render(
      <DetailOverviewShell {...slots} layout="rail" width="md" />,
    );

    expect((container.firstElementChild as HTMLElement).className).not.toContain(
      "max-w-3xl",
    );
  });

  it("keeps the width constraint on a vertical frame", () => {
    const { container } = render(
      <DetailOverviewShell {...slots} layout="vertical" width="md" />,
    );

    expect((container.firstElementChild as HTMLElement).className).toContain(
      "max-w-3xl",
    );
  });
});

describe("DetailOverviewShell — closed prop surface", () => {
  it("the closed prop type renders (a smoke over the whole API)", () => {
    const { getByText } = render(
      <DetailOverviewShell
        title="Record"
        subtitle="parent"
        badges={<span>paid</span>}
        actions={{ primary: { label: "invoice" } }}
        layout="rail"
        width="md"
        summary={slots.summary}
        stats={[{ label: "Revenue", value: "€120" }, { label: "Orders", value: "3" }]}
        content={slots.content}
        references={slots.references}
      />,
    );
    expect(getByText("Record")).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Type-level regression guard (checked by `tsc`, not the runtime).
//
// The acceptance for closing this API is that `DetailOverviewShellProps`
// declares none of `surface` / `rhythm` / `headerFill` / `className` (and no
// appearance-bearing `header` slot, no `kicker` / `headerActions`), and that `stats` is typed data
// (`StatItem[]`), not a `ReactNode`. A bare grep for `surface` still matches
// the internal `UnifiedSurfaceContext`, so the guard is written against the
// TYPE, not the file: if any retired axis leaks back into `DetailOverviewShellProps`,
// one of the `_Guard` types below collapses to `never` and the following
// assignment fails to compile — the break is caught at typecheck time.
// ---------------------------------------------------------------------------
type Key<T, K extends PropertyKey> = K extends keyof T ? "present" : "absent";
type Absent<T, K extends PropertyKey> = Key<T, K> extends "absent" ? true : never;

type _RetiredAxesGuard = [
  Absent<DetailOverviewShellProps, "surface">,
  Absent<DetailOverviewShellProps, "rhythm">,
  Absent<DetailOverviewShellProps, "headerFill">,
  Absent<DetailOverviewShellProps, "className">,
  Absent<DetailOverviewShellProps, "header">,
  Absent<DetailOverviewShellProps, "kicker">,
  Absent<DetailOverviewShellProps, "headerActions">,
] extends [true, true, true, true, true, true, true]
  ? true
  : never;

// `stats` must be the typed strip (StatItem[]), not an appearance-bearing node.
type _StatsDataGuard = NonNullable<DetailOverviewShellProps["stats"]> extends StatItem[]
  ? true
  : never;

const closedPropGuard: _RetiredAxesGuard = true;
const statsDataGuard: _StatsDataGuard = true;
expect(closedPropGuard).toBe(true);
expect(statsDataGuard).toBe(true);

describe("DetailOverviewShell — empty body slots", () => {
  it("vertical: summary-only renders the summary card alone", () => {
    const { container } = render(
      <DetailOverviewShell title="T" summary={<div>summary-slot</div>} />,
    );
    expect(container.querySelector('[data-page-body="stack"]')!.children).toHaveLength(1);
    cleanup();
    const filled = render(<DetailOverviewShell title="T" summary={<div>s</div>} content={<div>c</div>} />);
    expect(filled.container.querySelector('[data-page-body="stack"]')!.children).toHaveLength(2);
  });

  it("rail: summary/references-only renders no main column or grid", () => {
    const { container } = render(
      <DetailOverviewShell
        title="T"
        layout="rail"
        summary={<div>summary-slot</div>}
        references={<div>references-slot</div>}
      />,
    );
    expect(container.querySelector(".py-5")).toBeNull();
    expect(container.querySelector('[class*="@4xl:grid-cols-"]')).toBeNull();
  });
});

/**
 * The horizontal-padding classes in a className — any `p-`/`px-`/`pl-`/`pr-`/
 * `ps-`/`pe-` utility, with or without a variant prefix (`sm:px-5`,
 * `hover:pl-2`) or `!` modifier.
 */
function horizontalPadding(className: string): string[] {
  return className
    .split(/\s+/)
    .filter((c) => /^!?(p|px|pl|pr|ps|pe)-/.test(c.slice(c.lastIndexOf(":") + 1)));
}

describe("DetailOverviewShell — body inset", () => {
  it("the horizontal-padding matcher catches every form, including prefixed ones", () => {
    expect(horizontalPadding("p-5 px-4 pl-2 pr-2 ps-3 pe-3 sm:px-5 lg:!pl-1")).toHaveLength(8);
    expect(horizontalPadding("py-5 pt-2 pb-2 space-y-4 border-t lg:border-t-0")).toEqual([]);
  });

  it.each(["vertical", "rail"] as const)(
    "%s: the body wrapper pads vertically only, so sections own the one horizontal gutter",
    (layout) => {
      const { getByText } = render(
        <DetailOverviewShell title="T" layout={layout} summary={<div>s</div>} content={<div>content-slot</div>} />,
      );
      const body = getByText("content-slot").parentElement as HTMLElement;
      expect(horizontalPadding(body.className)).toEqual([]);
    },
  );
});

describe("DetailOverviewShell — page lead (ADR-0020)", () => {
  const props = {
    ...slots,
    backHref: "/orders",
    backLabel: "Orders",
    badges: <span>Paid</span>,
    actions: { primary: { label: "Ship" }, secondary: [{ label: "Invoice" }, { label: "Print" }] },
    lead: { line: "Order", content: <div>path</div> },
  };

  it("holds the record's header: one h1, the badges, the primary and the ⋯ menu; the back link stays above", () => {
    const { container } = render(<DetailOverviewShell {...props} />);
    const panel = container.querySelector('[data-slot="page-lead"]') as HTMLElement;
    const h1s = container.querySelectorAll("h1");
    expect(h1s).toHaveLength(1);
    expect(panel.contains(h1s[0]!)).toBe(true);
    for (const text of ["Order", "Paid", "path"]) expect(panel.textContent).toContain(text);
    expect(Array.from(panel.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Ship", expect.any(String)]);
    expect(container.textContent).not.toContain("Invoice"); // in the closed menu
    expect(panel.contains(container.querySelector('a[href="/orders"]'))).toBe(false);
  });

  it("nested under a parent page there is no lead, only the nested heading", () => {
    const { container } = render(
      <PageFrame title="Customer">
        <DetailOverviewShell {...props} />
      </PageFrame>,
    );
    expect(container.querySelector('[data-slot="page-lead"]')).toBeNull();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h2")!.textContent).toContain("Order #1042");
  });
});
