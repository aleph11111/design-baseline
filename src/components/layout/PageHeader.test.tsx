import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { HEADING_ROW_CLASSES } from "./HeadingRow";
import { PageHeader } from "./PageHeader";

const SUBTITLE = `[class="${HEADING_ROW_CLASSES.subtitle}"]`;

afterEach(() => {
  cleanup();
});

describe("PageHeader", () => {
  it("keys the side-by-side layout on its own container and never pins the actions block", () => {
    const { container } = render(
      <PageHeader
        title="SO-2026-00053 with a very long order title"
        actions={Array.from({ length: 9 }, (_, i) => (
          <button key={i}>Action {i}</button>
        ))}
      />,
    );

    const outer = container.firstElementChild as HTMLElement;
    expect(outer.className).toContain("@container");
    expect(HEADING_ROW_CLASSES.row).toContain("@xl:flex-row");
    expect(HEADING_ROW_CLASSES.row).not.toMatch(/(^|\s)sm:/);
    const actions = container.querySelector("button")!.parentElement as HTMLElement;
    expect(actions.className).toBe(HEADING_ROW_CLASSES.actions);
    expect(actions.className).not.toMatch(/(^|\s)shrink-0/); // never pinned below the wide breakpoint
    expect(actions.className).toContain("flex-wrap");
    expect(actions.className).not.toMatch(/(^|\s)min-w-0/); // floor = widest action, so a nowrap button never overflows left over the title
    // wide container: cap rises to 80%; below it the wrapping + 60% cap stay
    expect(actions.className).toContain("@3xl:max-w-[80%]");
    expect(actions.className).toContain("@3xl:shrink-0"); // the title absorbs the squeeze, so the cluster keeps its one row
    expect(actions.className).toContain("flex-wrap"); // oversized clusters wrap, never overflow the title
    expect(actions.className).toContain("@xl:max-w-[60%]");
    expect(container.querySelectorAll("button")).toHaveLength(9);
  });

  it("wraps the actions beneath the title instead of squeezing it below its longest word", () => {
    // jsdom has no layout, so pin the classes the rule is made of: the row
    // wraps, the title block's floor is its min-content (the longest word) and
    // it takes only the space the actions leave, and a wrapped cluster
    // right-aligns. Browser proof: the gallery's `?variant=worst-title`
    // document under `npm run check:viewports` (invariants `titleSqueeze`).
    expect(HEADING_ROW_CLASSES.row).toContain("@xl:flex-wrap");
    expect(HEADING_ROW_CLASSES.titleBlock).toContain("@xl:min-w-min");
    expect(HEADING_ROW_CLASSES.titleBlock).toContain("@xl:flex-1");
    expect(HEADING_ROW_CLASSES.titleBlock).toContain("@xl:basis-0");
    expect(HEADING_ROW_CLASSES.actions).toContain("@xl:ml-auto");
  });

  it("renders no back link when backHref is omitted", () => {
    const { container, queryByText } = render(<PageHeader title="Orders" />);

    expect(container.querySelector("a")).toBeNull();
    expect(queryByText("Back")).toBeNull();
  });

  it("renders a default anchor when backHref is set without renderBackLink", () => {
    const { container, getByText } = render(
      <PageHeader title="Order #1024" backHref="/orders" />,
    );

    const anchor = container.querySelector("a");
    expect(anchor).not.toBeNull();
    expect(anchor?.getAttribute("href")).toBe("/orders");
    expect(anchor?.contains(getByText("Back"))).toBe(true);
  });

  it("uses backLabel for the default anchor", () => {
    const { getByText } = render(
      <PageHeader title="Order #1024" backHref="/orders" backLabel="All orders" />,
    );

    expect(getByText("All orders")).not.toBeNull();
  });

  it("calls renderBackLink with (backHref, backLabel) and renders its result", () => {
    const renderBackLink = vi.fn((href: string, label: string) => (
      <button type="button" data-testid="router-link" data-href={href}>
        {label}
      </button>
    ));

    const { container, getByTestId } = render(
      <PageHeader
        title="Order #1024"
        backHref="/orders"
        backLabel="All orders"
        renderBackLink={renderBackLink}
      />,
    );

    expect(renderBackLink).toHaveBeenCalledWith("/orders", "All orders");

    const link = getByTestId("router-link");
    expect(link.getAttribute("data-href")).toBe("/orders");
    expect(link.textContent).toBe("All orders");
    // The default `<a>` fallback must not also render.
    expect(container.querySelector("a")).toBeNull();
  });

  it("defaults backLabel to \"Back\" when passing it to renderBackLink", () => {
    const renderBackLink = vi.fn(() => null);

    render(<PageHeader title="Order #1024" backHref="/orders" renderBackLink={renderBackLink} />);

    expect(renderBackLink).toHaveBeenCalledWith("/orders", "Back");
  });

  it("ignores renderBackLink when backHref is absent", () => {
    const renderBackLink = vi.fn(() => <span data-testid="router-link">Back</span>);

    const { queryByTestId } = render(
      <PageHeader title="Orders" renderBackLink={renderBackLink} />,
    );

    expect(renderBackLink).not.toHaveBeenCalled();
    expect(queryByTestId("router-link")).toBeNull();
  });

  it("renders icon, badges, actions and subtitle only when provided", () => {
    const Icon = ({ className }: { className?: string }) => (
      <svg data-testid="icon" className={className} />
    );

    const bare = render(<PageHeader title="Orders" />);
    expect(bare.queryByTestId("icon")).toBeNull();
    expect(bare.queryByTestId("badge")).toBeNull();
    expect(bare.queryByTestId("action")).toBeNull();
    expect(bare.container.querySelector(SUBTITLE)).toBeNull();
    cleanup();

    const full = render(
      <PageHeader
        title="Orders"
        subtitle="Updated just now"
        icon={Icon}
        badges={<span data-testid="badge">Paid</span>}
        actions={<button data-testid="action">Export</button>}
      />,
    );
    expect(full.getByTestId("icon")).not.toBeNull();
    expect(full.getByTestId("badge")).not.toBeNull();
    expect(full.getByTestId("action")).not.toBeNull();
    expect(full.container.querySelector(SUBTITLE)?.textContent).toBe("Updated just now");
  });

  it("renders block subtitle content without nesting it in a <p>", () => {
    const { container } = render(
      <PageHeader
        title="Orders"
        subtitle={
          <div>
            <div>Line one</div>
            <div>Line two</div>
          </div>
        }
      />,
    );

    expect(container.querySelector("p")).toBeNull();
    expect(container.querySelector(SUBTITLE)?.textContent).toBe("Line oneLine two");
    // The subtitle slot carries a stable marker now that it is no longer a `<p>`.
    expect(container.querySelector(SUBTITLE)?.getAttribute("data-slot")).toBe(
      "heading-subtitle",
    );
  });

  it("renders the title as an h1", () => {
    const { container } = render(<PageHeader title="Orders" />);

    expect(container.querySelector("h1")?.textContent).toBe("Orders");
  });

  it("renders badges, subtitle and actions through the shared HeadingRow structure", () => {
    // Paired structural guarantee (paired with the assertion of the same
    // name in NestedPageHeading.test.tsx): the row layout — outer wrapper,
    // row, title block, title/badges row, badges wrapper, subtitle scale and
    // actions wrapper — is pinned to HEADING_ROW_CLASSES, the single source
    // both ladder rungs compose. Any drift in one rung's row classes fails
    // here. The h1 scale is NOT part of the shared row — it is fixed in this
    // component, alongside the h2's NESTED_HEADING_CLASS (ADR-0004).
    const { getByRole, getByTestId, getByText } = render(
      <PageHeader
        title="Orders"
        subtitle="Updated just now"
        badges={<span data-testid="badge">Paid</span>}
        actions={<button data-testid="action">Export</button>}
      />,
    );

    const heading = getByRole("heading", { level: 1 });
    const headingRow = heading.parentElement!;
    const titleBlock = headingRow.parentElement!;
    const row = titleBlock.parentElement!;
    const outer = row.parentElement!;

    expect(outer.className).toBe(HEADING_ROW_CLASSES.outer);
    expect(row.className).toBe(HEADING_ROW_CLASSES.row);
    expect(titleBlock.className).toBe(HEADING_ROW_CLASSES.titleBlock);
    expect(headingRow.className).toBe(HEADING_ROW_CLASSES.titleBadges);
    // The title/badges row carries a stable slot marker the invariants'
    // titleSqueeze check (and any future tooling) targets — a heading row
    // without it would stop being measurable.
    expect(headingRow.getAttribute("data-slot")).toBe("heading-row-title");
    expect(getByTestId("badge").parentElement!.className).toBe(
      HEADING_ROW_CLASSES.badges,
    );
    expect(getByText("Updated just now").className).toBe(
      HEADING_ROW_CLASSES.subtitle,
    );
    expect(getByTestId("action").parentElement!.className).toBe(
      HEADING_ROW_CLASSES.actions,
    );
    expect(heading.className).toBe(
      "text-display-title font-display font-semibold leading-tight tracking-tight text-foreground",
    );
  });

  it("stacks the actions beneath a long title below sm", () => {
    const { getByRole, getByTestId } = render(
      <PageHeader
        title="A very long page title that would otherwise be squeezed beside the actions"
        subtitle="A long subtitle that also needs the full row width on phones"
        actions={
          <>
            <button>Export</button>
            <button data-testid="action">Edit</button>
          </>
        }
      />,
    );

    const row = getByRole("heading", { level: 1 }).parentElement!.parentElement!
      .parentElement!;
    expect(row.className).toContain("flex-col");
    expect(row.className).toContain("@xl:flex-row");
    expect(getByTestId("action").parentElement!.className).toContain("flex-wrap");
  });
});

describe("unbreakableWords", () => {
  it("wraps only hyphen/slash-breakable words and leaves other titles alone", async () => {
    const { unbreakableWords } = await import("./HeadingRow");
    const { container } = render(<h1>{unbreakableWords("Order PO-2026-1 today")}</h1>);
    const spans = container.querySelectorAll("h1 > span");
    expect(spans).toHaveLength(1);
    expect(spans[0]!.textContent).toBe("PO-2026-1");
    expect(spans[0]!.className).toContain("@xl:whitespace-nowrap");
    expect(container.textContent).toBe("Order PO-2026-1 today");
    expect(unbreakableWords("Plain title")).toBe("Plain title");
    const node = <b>x</b>;
    expect(unbreakableWords(node)).toBe(node);
  });
});
