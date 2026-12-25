import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneDetailStackShell, type PhoneDetailCard } from "./index";

afterEach(cleanup);

const cards: PhoneDetailCard[] = [
  {
    id: "lot",
    title: "Lot 1042",
    status: { label: "Blocked", tone: "danger" },
    facts: [
      { label: "Box", value: "A-12" },
      { label: "Items", value: 12 },
    ],
  },
  { id: "notes", title: "Notes", facts: [{ label: "Owner", value: "Kim" }] },
];

const bar = (c: HTMLElement) =>
  c.querySelector('[data-slot="phone-frame-action-bar"]');

describe("PhoneDetailStackShell", () => {
  it("puts the line above the title", () => {
    const { container } = render(<PhoneDetailStackShell title="Lot 1042" line={{ name: "Harbour Street" }} cards={cards} />);
    const line = container.querySelector('[data-slot="phone-frame-line"]')!;
    expect(line.textContent).toBe("Harbour Street");
    expect(line.nextElementSibling?.getAttribute("data-slot")).toBe("phone-frame-header");
  });

  it("renders each card with its title, status chip and label/value facts through PhoneFrame", () => {
    const { container } = render(
      <PhoneDetailStackShell
        title="Lot 1042"
        back={{ onBack: () => {} }}
        cards={cards}
      />,
    );
    expect(container.querySelector('[data-slot="phone-frame"]')).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Lot 1042",
    );
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
    ).toEqual(["Lot 1042", "Notes"]);
    expect(screen.getByText("Blocked").className).toContain(
      "bg-status-danger-bg",
    );
    expect(screen.getByText("Box").tagName).toBe("DT");
    expect(screen.getByText("A-12").tagName).toBe("DD");
    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
  });

  it("renders no action bar when no action is passed", () => {
    const { container } = render(
      <PhoneDetailStackShell title="T" cards={cards} />,
    );
    expect(bar(container)).toBeNull();
  });

  it("renders exactly one primary action, and its error inline above it", () => {
    const onClick = vi.fn();
    const { container } = render(
      <PhoneDetailStackShell
        title="T"
        cards={cards}
        action={{ label: "Move lot", onClick }}
        actionError="Move failed"
      />,
    );
    const buttons = bar(container)!.querySelectorAll("button");
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]!);
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert").textContent).toBe("Move failed");
  });

  it("renders loading, error and empty through the shared state view, with no action bar", () => {
    const action = { label: "Move lot" };
    const loading = render(
      <PhoneDetailStackShell
        title="T"
        cards={cards}
        action={action}
        isLoading
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    expect(bar(loading.container)).toBeNull();
    cleanup();

    const onRetry = vi.fn();
    const failed = render(
      <PhoneDetailStackShell
        title="T"
        cards={[]}
        action={action}
        error={new Error("Offline")}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("Offline")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(bar(failed.container)).toBeNull();
    cleanup();

    const empty = render(
      <PhoneDetailStackShell
        title="T"
        cards={[]}
        action={action}
        emptyMessage="Nothing stored here"
      />,
    );
    expect(screen.getByText("Nothing stored here")).toBeTruthy();
    expect(bar(empty.container)).toBeNull();
    // the header title renders in every state
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("T");
  });

  it("announces a link row's status exactly once, whether or not secondary repeats it", () => {
    render(
      <PhoneDetailStackShell
        title="Plan"
        cards={[
          {
            id: "p",
            title: "Phase",
            rows: [
              { id: "a", label: "Echoed", secondary: <span>Done · Dec 12</span>, status: { label: "Done", tone: "success" }, href: "/a" },
              { id: "b", label: "Dated", secondary: "Dec 19", status: { label: "Done", tone: "success" }, href: "/b" },
              { id: "c", label: "Bare", status: { label: "Done", tone: "success" }, href: "/c" },
            ],
          },
        ]}
      />,
    );
    for (const name of [/Echoed/, /Dated/, /Bare/]) {
      const text = screen.getByRole("link", { name }).textContent ?? "";
      expect(text.split("Done").length - 1).toBe(1);
    }
  });

  it("renders link rows with status icons and toggles a collapsible card via aria-expanded", () => {
    const grouped: PhoneDetailCard[] = [
      {
        id: "p1",
        title: "Phase 1",
        collapsible: true,
        defaultOpen: false,
        rows: [
          {
            id: "s1",
            label: "Step one",
            status: { label: "Done", tone: "success" },
            href: "/step/1",
          },
        ],
      },
      {
        id: "p2",
        title: "Phase 2",
        collapsible: true,
        rows: [
          {
            id: "s2",
            label: "Step two",
            secondary: "Due soon",
            href: "/step/2",
          },
        ],
      },
    ];
    render(<PhoneDetailStackShell title="Plan" cards={grouped} />);
    const [closed, open] = screen
      .getAllByRole("button")
      .filter((b) => b.hasAttribute("aria-expanded"));
    // the title stays a heading; the toggle button sits inside it
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Phase 1", "Phase 2"]);
    expect(closed!.getAttribute("aria-expanded")).toBe("false");
    expect(open!.getAttribute("aria-expanded")).toBe("true");
    expect(
      screen.getByRole("link", { name: /Step two/ }).getAttribute("href"),
    ).toBe("/step/2");
    expect(screen.queryByRole("link", { name: /Step one/ })).toBeNull();
    fireEvent.click(closed!);
    expect(closed!.getAttribute("aria-expanded")).toBe("true");
    expect(
      screen.getByRole("link", { name: /Step one/ }).getAttribute("href"),
    ).toBe("/step/1");
    fireEvent.click(open!);
    expect(open!.getAttribute("aria-expanded")).toBe("false");
  });

  it("renders prose content cards and a closed-by-default disclosure that reports open changes", () => {
    const onOpenChange = vi.fn();
    render(
      <PhoneDetailStackShell
        title="Step"
        cards={[
          { id: "hint", title: "Good to know", content: <p>Short hint</p> },
          {
            id: "more",
            title: "Read more",
            collapsible: true,
            defaultOpen: false,
            onOpenChange,
            content: <p>Long-form text</p>,
          },
        ]}
      />,
    );
    expect(screen.getByText("Short hint").parentElement!.className).toContain("break-words");
    const toggle = screen.getByRole("button", { name: "Read more" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByText("Long-form text").closest("[hidden]")).toBeTruthy();
    fireEvent.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Long-form text").closest("[hidden]")).toBeNull();
    fireEvent.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
