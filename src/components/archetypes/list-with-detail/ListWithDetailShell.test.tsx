import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import {
  ListWithDetailShell,
  type ListColumn,
  type ListWithDetailShellProps,
} from "./ListWithDetailShell";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Row = { id: string; name: string };

const rows: Row[] = [{ id: "1", name: "Ada Lovelace" }];

const columns: ListColumn<Row>[] = [
  { key: "name", header: "Name", cell: (row) => row.name, isIdentifier: true },
];

describe("ListWithDetailShell", () => {
  it("table presentation: identifier cell stays a cell, is focusable, and activates on Enter/Space", () => {
    const onRowSelect = vi.fn();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={onRowSelect}
        presentation="table"
      />,
    );
    const cell = screen.getByRole("cell", { name: "Ada Lovelace" });
    expect(cell.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(cell, { key: "Enter" });
    expect(onRowSelect).toHaveBeenCalledWith(rows[0]);

    fireEvent.keyDown(cell, { key: " " });
    expect(onRowSelect).toHaveBeenCalledTimes(2);
  });

  it("card-grid presentation: row is a focusable button-role that activates on Enter/Space", () => {
    const onRowSelect = vi.fn();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={onRowSelect}
        presentation="card-grid"
      />,
    );
    const card = screen.getByRole("button", { name: "Ada Lovelace" });
    expect(card.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(card, { key: "Enter" });
    expect(onRowSelect).toHaveBeenCalledWith(rows[0]);
  });

  it("action-row presentation: row is a focusable button-role that activates on Enter/Space", () => {
    const onRowSelect = vi.fn();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={onRowSelect}
        presentation="action-row"
      />,
    );
    const row = screen.getByRole("button", { name: "Ada Lovelace" });
    expect(row.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(row, { key: "Enter" });
    expect(onRowSelect).toHaveBeenCalledWith(rows[0]);
  });

  it("exposes the selected row to assistive tech in every presentation", () => {
    for (const presentation of ["table", "card-grid", "action-row"] as const) {
      const { unmount } = render(
        <ListWithDetailShell title="T"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          onRowSelect={() => {}}
          selectedRowId="1"
          presentation={presentation}
        />,
      );
      if (presentation === "table") {
        expect(screen.getAllByRole("row", { selected: true })).toHaveLength(1);
      } else {
        expect(screen.getByRole("button", { name: "Ada Lovelace", pressed: true })).toBeTruthy();
      }
      unmount();
    }
  });

  it.each(["table", "card-grid", "action-row"] as const)(
    "%s: Enter/Space on the row menu, or on an item in it, does not open the row",
    (presentation) => {
      const onRowSelect = vi.fn();
      render(
        <ListWithDetailShell title="T"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          onRowSelect={onRowSelect}
          rowActions={[{ label: "Delete", onSelect: () => {} }]}
          presentation={presentation}
        />,
      );
      const trigger = screen.getByRole("button", { name: "Row actions" });
      fireEvent.keyDown(trigger, { key: " " });
      fireEvent.keyDown(screen.getByRole("menuitem", { name: "Delete" }), { key: "Enter" });
      fireEvent.keyDown(trigger, { key: "Enter" });
      expect(onRowSelect).not.toHaveBeenCalled();
    },
  );

  it("table: actions column header has a visually hidden accessible name", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowActions={[{ label: "Delete", onSelect: () => {} }]}
        labels={{ rowActions: "Zeilenaktionen" }}
        presentation="table"
      />,
    );
    const head = screen.getByRole("columnheader", { name: "Zeilenaktionen" });
    expect(head.firstElementChild?.className).toContain("sr-only");
  });

  it("no onRowSelect: rows are not tab stops", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        presentation="action-row"
      />,
    );
    expect(screen.queryByRole("button", { name: "Ada Lovelace" })).toBeNull();
  });

  it("detail Sheet: the Sheet's bar is the shared surface bar and inverts on solid", () => {
    // The detail surface is the overlay (Sheet), opened by `selectedRowId`;
    // its header bar must be the one shared implementation (`data-slot=
    // surface-header`) — not a hand-rolled padding + header-fill wrapper.
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={() => {}}
        selectedRowId="1"
        detail={<div>Details for Ada</div>}
        detailTitle="Ada Lovelace"
        detailActions={{ primary: { label: "Edit" } }}
      />,
    );

    const sheetTitle = screen.getByRole("heading", { name: "Ada Lovelace" });
    const bar = sheetTitle.closest(
      '[data-slot="surface-header"]',
    ) as HTMLElement;
    expect(bar).not.toBeNull();
    // the bar owns the canonical padding; the shell re-types no fill or
    // title-scale classes — the title carries only the primitive's defaults
    // plus its structural truncate
    expect(bar.className).toContain("px-5");
    expect(bar.className).toContain("py-4");
    expect(sheetTitle.className).toContain("truncate");
    expect(sheetTitle.className).not.toContain("leading-tight");
    // one fixed neutral treatment — no accent fill, no inversion (ADR-0008)
    expect(bar.className).toContain("bg-surface-raised");
    expect(bar.className).not.toContain("bg-primary");
    // the bar clears the Sheet's built-in close button on every row, so the
    // title clears it too when the actions wrap beneath it (structural)
    expect(bar.className).toContain("pr-13");
    expect(bar.textContent).toContain("Edit");
  });

  it("the detail title is never squeezed by a typed detailActions set (1 primary + 0..3 secondary)", () => {
    const title = "Maximilian Mustermann-Schulze";
    for (const n of [0, 1, 2, 3]) {
      render(
        <ListWithDetailShell title="T"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          selectedRowId="1"
          detail={<div>Details</div>}
          detailTitle={title}
          detailActions={{
            primary: { label: "Edit" },
            secondary: Array.from({ length: n }, (_, i) => ({ label: `Zum Portal einladen ${i}` })),
          }}
        />,
      );
      const sheetTitle = screen.getByRole("heading", { name: title });
      const bar = sheetTitle.closest('[data-slot="surface-header"]') as HTMLElement;
      // the actions wrap beneath the title rather than collapsing it
      expect(bar.className).toContain("flex-wrap");
      // no actions wrapper refuses to shrink (the old shrink-0 squeeze)
      expect(bar.querySelector(".shrink-0")).toBeNull();
      // the title keeps a usable basis and still never widens the sheet
      const titleBlock = bar.firstElementChild as HTMLElement;
      expect(titleBlock.contains(sheetTitle)).toBe(true);
      expect(titleBlock.className).toMatch(/\bbasis-/);
      expect(titleBlock.querySelector('[class*="contain:inline-size"]')).not.toBeNull();
      expect(sheetTitle.className).toContain("truncate");
      cleanup();
    }
  });

  it("typed detailActions: 1 primary + 2 secondary inline, the rest and the destructive in ⋯", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details</div>}
        detailTitle="Ada Lovelace"
        detailActions={{
          primary: { label: "New path" },
          secondary: [{ label: "Invite SMS" }, { label: "Invite email" }, { label: "Print" }, { label: "Export" }],
          menu: [{ label: "Archive patient", destructive: true }],
        }}
      />,
    );
    const bar = screen
      .getByRole("heading", { name: "Ada Lovelace" })
      .closest('[data-slot="surface-header"]') as HTMLElement;
    const inline = within(bar).getAllByRole("button").map((b) => b.textContent);
    // the ⋯ trigger is the last element of the actions row (clears the close button via the bar's pr-13)
    expect(inline).toEqual(["Invite SMS", "Invite email", "New path", "More actions"]);
    expect(within(bar).queryByText("Archive patient")).toBeNull();
    fireEvent.pointerDown(within(bar).getByRole("button", { name: "More actions" }), { button: 0, ctrlKey: false });
    const menu = document.querySelector<HTMLElement>('[role="menu"]');
    expect(Array.from(menu!.querySelectorAll('[role="menuitem"]')).map((i) => i.textContent)).toEqual([
      "Print",
      "Export",
      "Archive patient",
    ]);
  });

  it("typed detailActions: 1 primary + 1 secondary renders no ⋯ trigger", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details</div>}
        detailTitle="Ada Lovelace"
        detailActions={{ primary: { label: "Edit" }, secondary: [{ label: "Print" }] }}
      />,
    );
    const bar = screen
      .getByRole("heading", { name: "Ada Lovelace" })
      .closest('[data-slot="surface-header"]') as HTMLElement;
    expect(within(bar).getAllByRole("button").map((b) => b.textContent)).toEqual(["Print", "Edit"]);
  });

  const stubPhone = () =>
    vi.stubGlobal("matchMedia", (q: string) => ({
      matches: q.includes("max-width"),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

  it("typed detailActions on a phone: when ⋯ renders anyway, every secondary folds into it", () => {
    stubPhone();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details</div>}
        detailTitle="Ada Lovelace"
        detailActions={{
          primary: { label: "New path" },
          secondary: [
            { label: "Invite SMS" },
            { label: "Invite email" },
            { label: "Remove", destructive: true },
          ],
        }}
      />,
    );
    const bar = screen
      .getByRole("heading", { name: "Ada Lovelace" })
      .closest('[data-slot="surface-header"]') as HTMLElement;
    expect(within(bar).getAllByRole("button").map((b) => b.textContent)).toEqual(["New path", "More actions"]);
    fireEvent.pointerDown(within(bar).getByRole("button", { name: "More actions" }), { button: 0, ctrlKey: false });
    const menu = document.querySelector<HTMLElement>('[role="menu"]');
    expect(Array.from(menu!.querySelectorAll('[role="menuitem"]')).map((i) => i.textContent)).toEqual([
      "Invite SMS",
      "Invite email",
      "Remove",
    ]);
  });

  it("typed detailActions on a phone: 1 primary + 1 secondary renders no ⋯ trigger", () => {
    stubPhone();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details</div>}
        detailTitle="Ada Lovelace"
        detailActions={{ primary: { label: "Edit" }, secondary: [{ label: "Print" }] }}
      />,
    );
    const bar = screen
      .getByRole("heading", { name: "Ada Lovelace" })
      .closest('[data-slot="surface-header"]') as HTMLElement;
    expect(within(bar).getAllByRole("button").map((b) => b.textContent)).toEqual(["Print", "Edit"]);
  });

  it("desktop: the detail never renders in-flow beside the list — a row click opens the Sheet", () => {
    // v3.0: no rail. An in-flow panel sits at the top of the list, so a row
    // selected far down a long list showed its detail off-screen.
    const { container } = render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={() => {}}
        detail={<div>Details for Ada</div>}
        detailTitle="Ada Lovelace"
        detailActions={{ primary: { label: "Edit" } }}
      />,
    );
    expect(container.textContent).not.toContain("Details for Ada");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("cell", { name: "Ada Lovelace" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("Details for Ada");
    expect(dialog.textContent).toContain("Edit");
    expect(container.textContent).not.toContain("Details for Ada");
  });

  it("a selection set from outside (deep link) opens the Sheet on mount", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details for Ada</div>}
      />,
    );
    expect(screen.getByRole("dialog").textContent).toContain("Details for Ada");
  });

  it("no detailTitle renders only the detail in the Sheet", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details for Ada</div>}
        detailActions={{ primary: { label: "Edit" } }}
      />,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelector('[data-slot="surface-header"]')).toBeNull();
    expect(dialog.textContent).toContain("Details for Ada");
  });

  it("detail overlay is content-sized: floor, ceiling, full-screen below sm, nowrap table cells", () => {
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId="1"
        detail={<div>Details for Ada</div>}
      />,
    );
    const dialog = screen.getByRole("dialog");
    for (const c of ["w-full", "sm:w-min", "sm:min-w-md", "sm:max-w-[calc(100vw-4rem)]"]) {
      expect(dialog.className).toContain(c);
    }
    expect(dialog.className).not.toContain("sm:max-w-md");
  });

  it("dev overflow guard warns only when the detail scrolls sideways at the ceiling", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    let overflow = 0;
    const sw = vi
      .spyOn(HTMLElement.prototype, "scrollWidth", "get")
      .mockImplementation(() => 500 + overflow);
    const cw = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => 500);
    const renderAt = (id: string, title: string, body = "Details") => (
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        selectedRowId={id}
        detailTitle={title}
        detail={<div>{body}</div>}
      />
    );
    try {
      const { rerender } = render(renderAt("1", "Fits"));
      await new Promise((r) => setTimeout(r, 50));
      expect(warn).not.toHaveBeenCalled();

      // Same selection, content arrives after open (an async-loaded table) and
      // now overflows: the guard re-measures on the content change.
      overflow = 200;
      rerender(renderAt("1", "Too wide", "Loaded table"));
      await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
      const message = String(warn.mock.calls[0]?.[0]);
      expect(message).toContain('"Too wide"');
      expect(message).toContain("detail-overview");
      expect(message).not.toContain("FreeTextCell");

      // Once per opened selection: further changes don't repeat the warning.
      rerender(renderAt("1", "Too wide", "Loaded table, more rows"));
      await new Promise((r) => setTimeout(r, 50));
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
      sw.mockRestore();
      cw.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("dev overflow warning on a table names marking free-text columns first", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const sw = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => 700);
    const cw = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => 500);
    try {
      render(
        <ListWithDetailShell title="T"
          rows={rows}
          columns={columns}
          getRowId={(row) => row.id}
          selectedRowId="1"
          detailTitle="Lines"
          detail={
            <table>
              <tbody>
                <tr>
                  <td>A long description held on one line</td>
                </tr>
              </tbody>
            </table>
          }
        />,
      );
      await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
      const message = String(warn.mock.calls[0]?.[0]);
      expect(message).toContain("FreeTextCell");
      expect(message).toContain("detail-overview");
    } finally {
      warn.mockRestore();
      sw.mockRestore();
      cw.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("dismissing the Sheet (Esc) calls onDetailClose", () => {
    const onDetailClose = vi.fn();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowSelect={() => {}}
        detail={<div>Details for Ada</div>}
        onDetailClose={onDetailClose}
      />,
    );
    fireEvent.click(screen.getByRole("cell", { name: "Ada Lovelace" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onDetailClose).toHaveBeenCalledTimes(1);
  });

  it("page frame (ADR-0008): one h1, no on-surface title; actions in the header, toolbar + count in the band", () => {
    const { container } = render(
      <ListWithDetailShell
        title="People"
        actions={{ primary: { label: "Add person" } }}
        toolbar={<input aria-label="Search" />}
        count="1 result"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByText("People")).toHaveLength(1);
    expect(container.querySelector('[data-slot="surface-header"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Add person" }).closest(".bg-surface-raised")).toBeNull();
    const band = screen.getByRole("textbox", { name: "Search" }).closest(".border-b") as HTMLElement;
    expect(band.textContent).toContain("1 result");
    // One raised surface; full-bleed as the page's own frame (ADR-0007 §1).
    expect(container.querySelectorAll(".bg-surface-raised")).toHaveLength(1);
    expect((container.firstElementChild as HTMLElement).className).toContain("db-full-bleed");
  });

  it("renders the footer band below the body, and the empty-state action", () => {
    const { rerender } = render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        footer={<button type="button">Load more</button>}
      />,
    );
    expect(screen.getByRole("button", { name: "Load more" })).toBeTruthy();

    rerender(
      <ListWithDetailShell title="T"
        rows={[]}
        columns={columns}
        getRowId={(r) => r.id}
        emptyStateAction={<button type="button">Add person</button>}
      />,
    );
    expect(screen.getByText("No items yet")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add person" })).toBeTruthy();
  });

  it('hideBelow="2xl" hides a record-provenance column in a narrow container, but never the identifier', () => {
    type Wide = Row & { created: string };
    const wideColumns: ListColumn<Wide>[] = [
      { key: "name", header: "Name", cell: (r) => r.name, isIdentifier: true, hideBelow: "2xl" },
      { key: "created", header: "Created", cell: (r) => r.created, hideBelow: "2xl" },
    ];
    render(
      <ListWithDetailShell title="T"
        rows={[{ ...rows[0]!, created: "2026-01-01" }]}
        columns={wideColumns}
        getRowId={(r) => r.id}
      />,
    );
    expect(screen.getByText("Created").className).toContain("hidden @6xl:table-cell");
    expect(screen.getByText("2026-01-01").className).toContain("hidden @6xl:table-cell");
    expect(screen.getByText("Created").closest("table")!.closest(".\\@container")).not.toBeNull();
    expect(screen.getByText("Name").className).not.toContain("hidden");
  });
});

// ---------------------------------------------------------------------------
// Type-level regression guard (checked by `tsc`, not the runtime).
//
// The acceptance for closing this API is that `ListWithDetailShellProps`
// declares none of `detailPresentation` / `unstyled` / `className` — the three
// axes deleted in the archetype-convergence close-API — nor the header props
// ADR-0008 retired (`kicker`, `headerActions`) or the dropped root `ref`. If any retired axis
// leaks back into the props type, one of the `_Guard` entries collapses to
// `never` and the assignment below fails to compile — the break is caught at
// typecheck time. `presentation` and `align` stay legal (contract-keyed).
// ---------------------------------------------------------------------------
type Key<T, K extends PropertyKey> = K extends keyof T ? "present" : "absent";
type Absent<T, K extends PropertyKey> = Key<T, K> extends "absent" ? true : never;

type _ClosedAxesGuard = [
  Absent<ListWithDetailShellProps<Row>, "detailPresentation">,
  Absent<ListWithDetailShellProps<Row>, "unstyled">,
  Absent<ListWithDetailShellProps<Row>, "className">,
  Absent<ListWithDetailShellProps<Row>, "kicker">,
  Absent<ListWithDetailShellProps<Row>, "headerActions">,
  Absent<ListWithDetailShellProps<Row>, "ref">,
] extends [true, true, true, true, true, true]
  ? true
  : never;

const closedPropGuard: _ClosedAxesGuard = true;
expect(closedPropGuard).toBe(true);

// ---------------------------------------------------------------------------
// Export-contract tripwire (checked by `tsc`, not the runtime).
//
// The export is the generic function itself — no wrapper and no
// hand-written `as <Row>(…)` re-declaration (the wrapper + cast let the export
// signature drift from `ListWithDetailShellProps`, so a wrong-arity `rows`
// typechecked against the hand-written signature). If the export ever stops
// accepting `ListWithDetailShellProps<Row>` again (a reintroduced wrapper, a
// dropped generic, a prop the public type doesn't declare), this spread fails
// to compile against the component's own JSX contract.
// ---------------------------------------------------------------------------
function _exportContractTripwire(props: ListWithDetailShellProps<Row>) {
  return <ListWithDetailShell {...props} />;
}
void _exportContractTripwire;

describe("ListWithDetailShell sort header", () => {
  it("is a keyboard-operable button inside the aria-sort header cell", () => {
    const onSortChange = vi.fn();
    render(
      <ListWithDetailShell title="T"
        rows={rows}
        columns={[{ ...columns[0]!, sortable: true }]}
        getRowId={(row) => row.id}
        sortBy="name"
        sortDirection="asc"
        onSortChange={onSortChange}
      />,
    );
    const header = screen.getByRole("columnheader", { name: /name/i });
    expect(header.getAttribute("aria-sort")).toBe("ascending");

    const button = screen.getByRole("button", { name: /name/i });
    expect(header.contains(button)).toBe(true);
    // A native <button> is in the Tab order and activates on Enter/Space.
    expect(button.tagName).toBe("BUTTON");
    fireEvent.click(button);
    expect(onSortChange).toHaveBeenCalledWith("name", "desc");
  });
});

describe("ListWithDetailShell — viewOptions", () => {
  it("forwards viewOptions and its label to the toolbar band", () => {
    render(
      <ListWithDetailShell
        title="T"
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        count="1 result"
        viewOptions={<div data-testid="vo" />}
        viewOptionsLabel="Ansicht"
      />,
    );
    fireEvent.keyDown(screen.getByRole("button", { name: "Ansicht" }), { key: "Enter" });
    expect(screen.getByTestId("vo")).toBeTruthy();
  });
});

describe("ListWithDetailShell — back link", () => {
  it("renders PageFrame's back link when backHref is passed", () => {
    render(
      <ListWithDetailShell
        title="People"
        backHref="/workspace"
        backLabel="Workspace"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.getByRole("link", { name: "Workspace" }).getAttribute("href")).toBe(
      "/workspace",
    );
  });

  it("renders no back link without backHref (unchanged)", () => {
    render(
      <ListWithDetailShell
        title="People"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("routes the back link through renderBackLink", () => {
    render(
      <ListWithDetailShell
        title="People"
        backHref="/workspace"
        renderBackLink={(href, label) => <a data-router href={href}>{label}</a>}
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.getByText("Back").hasAttribute("data-router")).toBe(true);
  });
});

describe("ListWithDetailShell — onBeforeDetailClose guard", () => {
  const three: Row[] = [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Bravo" },
    { id: "c", name: "Charlie" },
  ];

  function GuardedPage({
    guard,
    onDetailClose,
  }: {
    guard?: () => boolean | Promise<boolean>;
    onDetailClose?: () => void;
  }) {
    const [sel, setSel] = React.useState<string | null>("b");
    const row = three.find((r) => r.id === sel);
    return (
      <ListWithDetailShell
        title="T"
        rows={three}
        columns={columns}
        getRowId={(r) => r.id}
        onRowSelect={(r) => setSel(r.id)}
        selectedRowId={sel}
        detailTitle={row?.name}
        detail={<input aria-label="draft" defaultValue={`draft ${row?.name}`} />}
        detailStepping
        onBeforeDetailClose={guard}
        onDetailClose={() => {
          onDetailClose?.();
          setSel(null);
        }}
      />
    );
  }

  type Trigger = "escape" | "backdrop" | "close button" | "step";
  const fire = async (trigger: Trigger) => {
    if (trigger === "escape") fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    else if (trigger === "close button") fireEvent.click(screen.getByRole("button", { name: "Close" }));
    else if (trigger === "step") fireEvent.click(screen.getByRole("button", { name: "Next" }));
    else {
      // Radix registers its outside-pointer listener a tick after mount.
      await new Promise((r) => setTimeout(r, 0));
      const overlay = document.querySelector('[data-state="open"][class*="bg-black"]') as HTMLElement;
      fireEvent.pointerDown(overlay);
    }
  };
  // Did the shell leave Bravo? A step lands on Charlie; a close unmounts the sheet.
  const left = (trigger: Trigger) =>
    trigger === "step"
      ? screen.queryByRole("heading", { name: "Charlie" }) !== null
      : screen.queryByRole("dialog") === null;

  const triggers: Trigger[] = ["escape", "backdrop", "close button", "step"];
  const verdicts = [
    ["true", () => true, true],
    ["false", () => false, false],
    ["resolved true", () => Promise.resolve(true), true],
    ["resolved false", () => Promise.resolve(false), false],
  ] as const;

  for (const trigger of triggers) {
    for (const [name, guard, proceeds] of verdicts) {
      it(`${trigger}: guard ${name} ${proceeds ? "proceeds" : "keeps the current row"}`, async () => {
        const onDetailClose = vi.fn();
        const spy = vi.fn(guard);
        render(<GuardedPage guard={spy} onDetailClose={onDetailClose} />);
        fireEvent.change(screen.getByLabelText("draft"), { target: { value: "edited" } });
        await fire(trigger);
        expect(spy).toHaveBeenCalledTimes(1);
        if (proceeds) {
          await vi.waitFor(() => expect(left(trigger)).toBe(true));
          expect(onDetailClose).toHaveBeenCalledTimes(trigger === "step" ? 0 : 1);
        } else {
          await Promise.resolve();
          await Promise.resolve();
          expect((screen.getByLabelText("draft") as HTMLInputElement).value).toBe("edited");
          expect(screen.getByRole("heading", { name: "Bravo" })).toBeTruthy();
          expect(onDetailClose).not.toHaveBeenCalled();
        }
      });
    }
  }

  it("ignores a second close attempt while an async guard is pending", async () => {
    let resolve!: (ok: boolean) => void;
    const guard = vi.fn(() => new Promise<boolean>((r) => (resolve = r)));
    const onDetailClose = vi.fn();
    render(<GuardedPage guard={guard} onDetailClose={onDetailClose} />);
    await fire("escape");
    await fire("close button");
    await fire("step");
    await fire("backdrop");
    expect(guard).toHaveBeenCalledTimes(1);
    resolve(true);
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onDetailClose).toHaveBeenCalledTimes(1);
  });
});
