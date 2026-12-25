import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { GroupedListShell } from "./GroupedListShell";
import { PageFrame } from "../../layout/PageFrame";
import { SectionCard } from "../../layout/SectionCard";

afterEach(() => {
  cleanup();
});

describe("GroupedListShell — page frame (ADR-0008)", () => {
  it("renders one h1, no on-surface title; actions in the header, toolbar in the band", () => {
    const { container } = render(
      <GroupedListShell
        title="Products"
        actions={{ primary: { label: "Add product" } }}
        toolbar={<input aria-label="Search" />}
      >
        <SectionCard title="Group">section</SectionCard>
      </GroupedListShell>,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByText("Products")).toHaveLength(1);
    expect(container.querySelector('[data-slot="surface-header"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Add product" }).closest(".bg-surface-raised")).toBeNull();
    // The band rides on the first card (ADR-0015), not a shared surface.
    const card = container.querySelector("[data-page-body='stack'] > section") as HTMLElement;
    expect(card.contains(screen.getByRole("textbox", { name: "Search" }))).toBe(true);
  });

  it("keeps the toolbar band when every child renders nothing", () => {
    render(
      <GroupedListShell title="Products" toolbar={<input aria-label="Search" />}>
        {[null, false]}
      </GroupedListShell>,
    );
    expect(screen.getByRole("textbox", { name: "Search" })).toBeTruthy();
  });

  it("renders the empty state inside one bordered card", () => {
    const { container } = render(<GroupedListShell title="Products" isEmpty emptyMessage="Nothing here" />);
    const cards = container.querySelectorAll("[data-page-body='stack'] > section");
    expect(cards).toHaveLength(1);
    expect(cards[0]!.className).toMatch(/\bborder\b/);
    expect(cards[0]!.textContent).toContain("Nothing here");
  });
});

describe("GroupedListShell — back link", () => {
  it("renders PageFrame's back link when backHref is passed", () => {
    render(
      <GroupedListShell
        title="Products"
        backHref="/workspace"
        backLabel="Workspace"
      />,
    );
    expect(screen.getByRole("link", { name: "Workspace" }).getAttribute("href")).toBe(
      "/workspace",
    );
  });

  it("renders no back link without backHref (unchanged)", () => {
    render(<GroupedListShell title="Products" />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("routes the back link through renderBackLink", () => {
    render(
      <GroupedListShell
        title="Products"
        backHref="/workspace"
        renderBackLink={(href, label) => <a data-router href={href}>{label}</a>}
      />,
    );
    expect(screen.getByText("Back").hasAttribute("data-router")).toBe(true);
  });
});

describe("GroupedListShell — page lead (ADR-0020)", () => {
  const lead = { line: "Next", title: "10:00 Jonas", action: { label: "Start" } };

  it("renders between the header and the stack; the toolbar band stays on the first card", () => {
    const { container } = render(
      <GroupedListShell title="Today" lead={lead} toolbar={<input aria-label="Search" />}>
        <SectionCard title="Morning">rows</SectionCard>
      </GroupedListShell>,
    );
    const panel = container.querySelector('[data-slot="page-lead"]') as HTMLElement;
    const stack = container.querySelector("[data-page-body='stack']") as HTMLElement;
    expect(panel.nextElementSibling).toBe(stack);
    expect(stack.querySelector(":scope > section")!.contains(screen.getByRole("textbox", { name: "Search" }))).toBe(true);
    expect(panel.contains(screen.getByRole("heading", { level: 2, name: "10:00 Jonas" }))).toBe(true);
    expect(panel.contains(screen.getByRole("heading", { level: 1 }))).toBe(false);
    expect(panel.querySelectorAll("button")).toHaveLength(1);
  });

  it("a lead with an action leaves the header no filled button", () => {
    render(<GroupedListShell title="Today" lead={lead} actions={{ primary: { label: "Add" } }} />);
    expect(screen.getByRole("button", { name: "Add" }).className).toContain("border-input");
    expect(screen.getByRole("button", { name: "Start" }).className).toContain("bg-primary");
  });

  it("renders no lead under a parent page", () => {
    const { container } = render(
      <PageFrame title="Parent">
        <GroupedListShell title="Today" lead={lead} />
      </PageFrame>,
    );
    expect(container.querySelector('[data-slot="page-lead"]')).toBeNull();
  });
});
