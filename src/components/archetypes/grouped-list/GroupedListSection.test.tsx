import { afterEach, describe, expect, it } from "vitest";
import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GroupedListShell } from "./GroupedListShell";
import { GroupedListSection } from "./GroupedListSection";
import type { ListColumn } from "../list-with-detail";

// jsdom has no matchMedia; the list body reads it (via useIsMobile) on mount.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(cleanup);

type Row = { id: string; name: string };
const rows: Row[] = [{ id: "1", name: "Ada Lovelace" }];
const columns: ListColumn<Row>[] = [
  { key: "name", header: "Name", cell: (row) => row.name, isIdentifier: true },
];

describe("GroupedListSection inside the page frame", () => {
  it("each group is its own bordered, rounded card in a stack body (ADR-0015)", () => {
    const { container, getByText } = render(
      <GroupedListShell title="People">
        <GroupedListSection title="Group A" rows={rows} columns={columns} getRowId={(r) => r.id} />
        <GroupedListSection title="Group B" rows={rows} columns={columns} getRowId={(r) => r.id} />
      </GroupedListShell>,
    );
    expect(container.querySelector("[data-page-body='stack']")).not.toBeNull();
    const cards = container.querySelectorAll("[data-page-body='stack'] > section");
    expect(cards).toHaveLength(2);
    cards.forEach((c) => {
      expect(c.className).toMatch(/\bborder\b/);
      expect(c.className).toContain("rounded-surface");
    });
    expect(getByText("Group A")).toBeTruthy();
    expect(getByText("Group B")).toBeTruthy();
    // The section body is the frameless list — no page header, no second h1.
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelectorAll("table")).toHaveLength(2);
  });
});

describe("GroupedListShell — page-level detail slot", () => {
  const a: Row[] = [{ id: "a1", name: "Ada" }];
  const b: Row[] = [{ id: "b1", name: "Grace" }];
  const page = (
    selected: string | null,
    detail?: React.ReactNode,
    extra: { sa?: Row[]; sb?: Row[]; isLoading?: boolean; onRowSelect?: (r: Row) => void; onDetailClose?: () => void } = {},
  ) => (
    <GroupedListShell
      title="People"
      selectedRowId={selected}
      detail={detail}
      detailTitle="Person"
      isLoading={extra.isLoading}
      onDetailClose={extra.onDetailClose}
    >
      <GroupedListSection title="A" rows={extra.sa ?? a} columns={columns} getRowId={(r) => r.id} onRowSelect={extra.onRowSelect} />
      <GroupedListSection title="B" rows={extra.sb ?? b} columns={columns} getRowId={(r) => r.id} onRowSelect={extra.onRowSelect} />
    </GroupedListShell>
  );

  it("renders one detail overlay for the selected row, whichever section holds it", () => {
    const { rerender } = render(page("a1", <p>detail a1</p>));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog").textContent).toContain("detail a1");
    rerender(page("b1", <p>detail b1</p>));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog").textContent).toContain("detail b1");
  });

  it("a row click in any section opens the overlay; the row is highlighted there", () => {
    const picked: string[] = [];
    const { rerender } = render(page(null, undefined, { onRowSelect: (r) => picked.push(r.id) }));
    fireEvent.click(screen.getByText("Grace"));
    expect(picked).toEqual(["b1"]);
    rerender(page("b1", <p>detail b1</p>, { onRowSelect: (r) => picked.push(r.id) }));
    expect(screen.getByRole("dialog").textContent).toContain("detail b1");
    expect(screen.getByText("Grace").closest("[aria-selected='true'], [data-state='selected']")).toBeTruthy();
  });

  it("keeps the overlay and its state while the row moves sections or a refetch empties the stack", () => {
    const Counter = () => {
      const [n, setN] = React.useState(0);
      return <button onClick={() => setN(n + 1)}>count {n}</button>;
    };
    const { rerender } = render(page("a1", <Counter />));
    fireEvent.click(screen.getByText("count 0"));
    // a1 moves from section A to section B
    rerender(page("a1", <Counter />, { sa: [], sb: [...a, ...b] }));
    expect(screen.getByText("count 1")).toBeTruthy();
    rerender(page("a1", <Counter />, { isLoading: true }));
    expect(screen.getByText("count 1")).toBeTruthy();
  });

  it("closing calls onDetailClose", () => {
    let closed = 0;
    render(page("a1", <p>detail</p>, { onDetailClose: () => closed++ }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(closed).toBe(1);
  });

  it("renders unchanged without a detail prop", () => {
    const without = render(page(null)).container.innerHTML;
    cleanup();
    const plain = render(
      <GroupedListShell title="People">
        <GroupedListSection title="A" rows={a} columns={columns} getRowId={(r) => r.id} />
        <GroupedListSection title="B" rows={b} columns={columns} getRowId={(r) => r.id} />
      </GroupedListShell>,
    ).container.innerHTML;
    expect(without).toBe(plain);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
