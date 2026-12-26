import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SettingsTableBody, SettingsTableShell, type SettingsColumn } from "./SettingsTableShell";
import { PageFrame } from "../../layout/PageFrame";

type Row = { id: string; name: string };

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `row-${i}`,
    name: `Row ${i}`,
  }));
}

const columns: SettingsColumn<Row>[] = [
  { key: "name", header: "Name", cell: (row) => row.name, isIdentifier: true },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("SettingsTableShell selection membership", () => {
  it("checks row/header selection membership via a Set, not Array#includes", () => {
    const rows = makeRows(30);
    const selectedIds = rows.map((r) => r.id);

    // Spy on the `selectedIds` array instance only (not Array.prototype) so
    // every other `.includes()` call made by React/jsdom/testing-library
    // during render stays native — patching the global prototype made this
    // test's timing depend on unrelated render work and flaked under load.
    const includesSpy = vi.spyOn(selectedIds, "includes");

    render(
      <SettingsTableShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedIds}
        onBulkSelectChange={() => {}}
      />,
    );

    // `selectedIds` itself must never be scanned via `.includes` — membership
    // checks should go through the memoized Set instead. The Set instance is
    // internal (useMemo), so we don't assert on it directly; its use is
    // covered by the behavioral assertions below.
    expect(includesSpy).not.toHaveBeenCalled();

    // Behavior is unchanged: every row renders selected and the header
    // checkbox reflects "all selected".
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(rows.length + 1);
    for (const checkbox of checkboxes) {
      expect(checkbox.getAttribute("data-state")).toBe("checked");
    }
  });

  it("identifier cell is a focusable cell that activates onRowEdit on Enter/Space", () => {
    const onRowEdit = vi.fn();
    const rows = makeRows(1);

    render(
      <SettingsTableShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        onRowEdit={onRowEdit}
      />,
    );

    const cell = screen.getByRole("cell", { name: "Row 0" });
    expect(cell.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(cell, { key: "Enter" });
    expect(onRowEdit).toHaveBeenCalledWith(rows[0]);

    fireEvent.keyDown(cell, { key: " " });
    expect(onRowEdit).toHaveBeenCalledTimes(2);
  });

  it("no onRowEdit: the identifier cell is not a tab stop", () => {
    render(
      <SettingsTableShell title="T"
        rows={makeRows(1)}
        columns={columns}
        getRowId={(row) => row.id}
      />,
    );
    expect(screen.queryByRole("button", { name: "Row 0" })).toBeNull();
  });

  it("still resolves the correct rows on bulk delete", () => {
    const rows = makeRows(5);
    const selectedIds = ["row-1", "row-3"];
    const onBulkDelete = vi.fn();
    const onBulkSelectChange = vi.fn();

    render(
      <SettingsTableShell title="T"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedIds}
        onBulkSelectChange={onBulkSelectChange}
        onBulkDelete={onBulkDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete 2 selected" }));

    expect(onBulkDelete).toHaveBeenCalledWith([rows[1], rows[3]]);
    expect(onBulkSelectChange).toHaveBeenCalledWith([]);
  });

  it("renders the result-count line from rowLabel (string and count function)", () => {
    const { rerender } = render(
      <SettingsTableShell title="T" rows={makeRows(3)} columns={columns} getRowId={(r) => r.id} rowLabel="suppliers" />,
    );
    expect(screen.getByText("3 suppliers")).toBeTruthy();

    rerender(
      <SettingsTableShell title="T"
        rows={makeRows(1)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel={(n) => (n === 1 ? "agent" : "agents")}
      />,
    );
    expect(screen.getByText("1 agent")).toBeTruthy();
  });
});

describe("SettingsTableShell empty-state CTA", () => {
  const empty = (isFiltered: boolean) => (
    <SettingsTableShell title="T"
      rows={[]}
      columns={columns}
      getRowId={(r) => r.id}
      onAddNew={() => {}}
      addNewLabel="Add thing"
      isFiltered={isFiltered}
    />
  );

  it("offers the Add CTA in the body only when the list is truly empty", () => {
    const { rerender } = render(empty(false));
    // header create action + empty-state CTA
    expect(screen.getAllByRole("button", { name: "Add thing" })).toHaveLength(2);

    rerender(empty(true));
    expect(screen.getAllByRole("button", { name: "Add thing" })).toHaveLength(1);
  });
});

// The ticket scenario: the consumer owns `selectedIds` and filters `rows`
// independently. The shell must never show or act on an id the filter hid —
// hidden rows drop out of the count, the destructive path, and re-selection.
describe("SettingsTableShell filter-safe bulk selection", () => {
  const rows: Row[] = [
    { id: "row-0", name: "Row 0" },
    { id: "row-1", name: "Row 1" },
    { id: "row-2", name: "Row 2" },
    { id: "row-3", name: "Row 3" },
    { id: "row-4", name: "Row 4" },
  ];
  // 3 rows were ticked while all five were visible; the consumer then filtered
  // the list down to just row-0 and row-4 (2 of the 5 shown).
  const visible: Row[] = [rows[0]!, rows[4]!];
  const selectedIds = ["row-0", "row-1", "row-2"];

  it("counts only the visible selected rows in the selection caption", () => {
    render(
      <SettingsTableShell title="T"
        rows={visible}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedIds}
        onBulkSelectChange={() => {}}
        onBulkDelete={() => {}}
      />,
    );
    // row-1 and row-2 are hidden by the filter — the caption shows 1, not 3.
    expect(screen.getByText("1 selected")).toBeTruthy();
    expect(screen.queryByText("3 selected")).toBeNull();
  });

  it("the destructive bulk button names only the visible selected count", () => {
    render(
      <SettingsTableShell title="T"
        rows={visible}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedIds}
        onBulkSelectChange={() => {}}
        onBulkDelete={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Delete 1 selected" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Delete 3 selected" })).toBeNull();
  });

  it("bulk delete resolves only the visible selected rows", () => {
    const onBulkDelete = vi.fn();
    const onBulkSelectChange = vi.fn();

    render(
      <SettingsTableShell title="T"
        rows={visible}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedIds}
        onBulkSelectChange={onBulkSelectChange}
        onBulkDelete={onBulkDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete 1 selected" }));

    // Only row-0 (visible AND selected) is deleted. row-1/row-2 (hidden by the
    // filter) and row-4 (visible but not selected) are untouched.
    expect(onBulkDelete).toHaveBeenCalledWith([rows[0]]);
    expect(onBulkSelectChange).toHaveBeenCalledWith([]);
  });

  it("does not show bulk actions when only hidden rows are selected", () => {
    const allHidden: Row[] = [rows[0]!, rows[4]!];
    const selectedHidden = ["row-1", "row-2"];

    render(
      <SettingsTableShell title="T"
        rows={allHidden}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        selectedIds={selectedHidden}
        onBulkSelectChange={() => {}}
        onBulkDelete={() => {}}
      />,
    );
    // No visible selected row -> no bulk-mode caption or delete button; the
    // result-count line shows instead.
    expect(screen.queryByRole("button", { name: "Delete 2 selected" })).toBeNull();
    expect(screen.queryByText("2 selected")).toBeNull();
  });
});

describe("SettingsTableShell row-checkbox accessible names", () => {
  it("names each row checkbox after its identifier column", () => {
    render(
      <SettingsTableShell title="T"
        rows={makeRows(2)}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
      />,
    );
    // The identifier cell for Row 0/Row 1 is the name — the checkbox names it.
    expect(screen.getByRole("checkbox", { name: "Select row: Row 0" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Select row: Row 1" })).toBeTruthy();
    // The header checkbox keeps its own, non-row-specific name.
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeTruthy();
    expect(screen.queryAllByRole("checkbox", { name: /\[object Object\]/ })).toHaveLength(0);
  });

  it("a function selectRow override customises the row name", () => {
    render(
      <SettingsTableShell title="T"
        rows={makeRows(2)}
        columns={columns}
        getRowId={(row) => row.id}
        bulkSelectable
        labels={{ selectRow: (row) => `Wähle ${row.name}` }}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Wähle Row 0" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Wähle Row 1" })).toBeTruthy();
    expect(screen.queryAllByRole("checkbox", { name: /\[object Object\]/ })).toHaveLength(0);
  });

  it("a JSX identifier cell falls back to the flat default, not [object Object]", () => {
    // A consumer whose identifier cell renders a React element (e.g. a styled
    // name or a link) must not get "Select row: [object Object]" — the shell
    // falls back to the flat "Select row" rather than interpolating a node.
    const jsxColumns: SettingsColumn<Row>[] = [
      {
        key: "name",
        header: "Name",
        isIdentifier: true,
        cell: (row) => <span className="font-medium">{row.name}</span>,
      },
    ];
    render(
      <SettingsTableShell title="T"
        rows={makeRows(2)}
        columns={jsxColumns}
        getRowId={(row) => row.id}
        bulkSelectable
      />,
    );
    // Both row checkboxes carry the flat default (the header keeps its own).
    expect(screen.getAllByRole("checkbox", { name: "Select row" })).toHaveLength(2);
    expect(screen.queryAllByRole("checkbox", { name: /\[object Object\]/ })).toHaveLength(0);
  });

  it("getRowLabel names JSX-identifier rows distinctly", () => {
    const jsxColumns: SettingsColumn<Row>[] = [
      {
        key: "name",
        header: "Name",
        isIdentifier: true,
        cell: (row) => <span>{row.name}</span>,
      },
    ];
    render(
      <SettingsTableShell title="T"
        rows={makeRows(2)}
        columns={jsxColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        bulkSelectable
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Select row: Row 0" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Select row: Row 1" })).toBeTruthy();
    expect(screen.queryAllByRole("checkbox", { name: /\[object Object\]/ })).toHaveLength(0);
  });
});

describe("SettingsTableShell — page frame (ADR-0008)", () => {
  it("renders one h1, no on-surface title; the shell's create action is the header's typed primary, the consumer's primary demotes to secondary, count in the band", () => {
    const { container } = render(
      <SettingsTableShell
        title="Suppliers"
        rows={makeRows(3)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel="suppliers"
        onAddNew={() => {}}
        addNewLabel="Add supplier"
        actions={{ primary: { label: "Export" } }}
        toolbar={<input aria-label="Search" />}
      />,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getAllByText("Suppliers")).toHaveLength(1);
    expect(container.querySelector('[data-slot="surface-header"]')).toBeNull();
    // The shell's create action is the page's one primary verb (ADR-0008: create
    // included), so it owns the header's primary slot; the consumer's primary
    // demotes to a secondary inline button. Both are header buttons.
    const add = screen.getByRole("button", { name: "Add supplier" });
    const exp = screen.getByRole("button", { name: "Export" });
    const band = screen.getByRole("textbox", { name: "Search" }).closest(".border-b") as HTMLElement;
    expect(band.contains(add)).toBe(false);
    expect(band.contains(exp)).toBe(false);
    // Nothing rides the band when no row is selected: no trailing cluster at all.
    expect(band.textContent).toContain("3 suppliers");
    expect(band.querySelector("[data-band-trailing]")).toBeNull();
  });

  it("bulk mode: '{n} selected' replaces the count; bulk delete rides the band's trailing cluster", () => {
    render(
      <SettingsTableShell
        title="Suppliers"
        rows={makeRows(3)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel="suppliers"
        bulkSelectable
        selectedIds={["row-0"]}
        onBulkSelectChange={() => {}}
        onBulkDelete={() => {}}
        toolbar={<input aria-label="Search" />}
      />,
    );
    const band = screen.getByRole("textbox", { name: "Search" }).closest(".border-b") as HTMLElement;
    expect(band.textContent).toContain("1 selected");
    expect(band.textContent).not.toContain("3 suppliers");
    const bulk = screen.getByRole("button", { name: "Delete 1 selected" });
    expect(band.contains(bulk)).toBe(true);
  });

  it("a falsy bulkActions node (e.g. `canArchive && <Button/>`) is no bulk action: the count stays", () => {
    const { container } = render(
      <SettingsTableShell
        title="Suppliers"
        rows={makeRows(3)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel="suppliers"
        bulkSelectable
        selectedIds={["row-0"]}
        onBulkSelectChange={() => {}}
        bulkActions={false}
        toolbar={<input aria-label="Search" />}
      />,
    );
    expect(container.textContent).toContain("3 suppliers");
    expect(container.textContent).not.toContain("1 selected");
  });

  it("a consumer's menu items and renderLink survive the shell's create-primary merge", () => {
    const onDelete = vi.fn();
    render(
      <SettingsTableShell
        title="Suppliers"
        rows={makeRows(3)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel="suppliers"
        onAddNew={() => {}}
        actions={{
          menu: [{ label: "Delete all", destructive: true, onSelect: onDelete }],
        }}
      />,
    );
    // "Delete all" is destructive: menu-only, so no inline button for it — the
    // ⋯ trigger exists because the consumer's menu (plus nothing else) feeds it.
    expect(screen.queryByRole("button", { name: "Delete all" })).toBeNull();
    const trigger = screen.getByRole("button", { name: "More actions" });
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
    const menu = document.querySelector<HTMLElement>('[role="menu"]');
    if (!menu) throw new Error("menu did not open");
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]')).map((i) => i.textContent);
    expect(items).toEqual(["Delete all"]);
    // renderLink survives the merge too: an href secondary renders through the
    // consumer's link renderer, not the default <a>.
    render(
      <SettingsTableShell
        title="Suppliers"
        rows={makeRows(3)}
        columns={columns}
        getRowId={(r) => r.id}
        rowLabel="suppliers"
        actions={{
          secondary: [{ label: "Report", href: "/r" }],
          renderLink: (href, children) => <a href={href} data-router-link="">{children}</a>,
        }}
      />,
    );
    const link = screen.getByRole("link", { name: "Report" });
    expect(link.getAttribute("href")).toBe("/r");
    expect(link.hasAttribute("data-router-link")).toBe(true);
  });
});

describe("SettingsTableShell — split-pane variant (editPane)", () => {
  it("renders the consumer's edit form inside the one page frame, with a hairline divider and no second raised surface", () => {
    const { container } = render(
      <SettingsTableShell
        title="Numbering series"
        rows={makeRows(2)}
        columns={columns}
        getRowId={(r) => r.id}
        onRowEdit={() => {}}
        editPane={<form aria-label="Edit series"><input aria-label="Prefix" /></form>}
      />,
    );
    // The form is present…
    const form = screen.getByRole("form", { name: "Edit series" });
    // …inside the single raised surface, not a second one.
    expect(form.closest(".bg-surface-raised")).not.toBeNull();
    expect(container.querySelectorAll(".bg-surface-raised")).toHaveLength(1);
    // Table and form are both descendants of that one surface.
    const table = container.querySelector("table")!;
    expect(table.closest(".bg-surface-raised")?.contains(form)).toBe(true);
    // ADR-0008 §3: the panes divide by a hairline, never a second card — the
    // pane wrapper (the form's parent) carries the left hairline.
    const pane = form.parentElement!;
    expect(pane.className).toContain("@4xl:border-l");
    // the body root is the container the pane queries (not a viewport media query)
    expect(pane.parentElement!.parentElement!.className).toContain("@container");
    // …so exactly one bordered pane node exists, sitting beside the table.
    expect(container.querySelectorAll("[class*='@4xl:border-l']")).toHaveLength(1);
    expect(screen.getByRole("cell", { name: "Row 0" })).toBeTruthy();
  });

  it("no editPane: single-pane layout, no second pane node or divider", () => {
    const { container } = render(
      <SettingsTableShell
        title="Numbering series"
        rows={makeRows(2)}
        columns={columns}
        getRowId={(r) => r.id}
      />,
    );
    // No divider node at all — the pane wrapper is simply not rendered.
    expect(container.querySelectorAll("[class*='@4xl:border-l']")).toHaveLength(0);
    // The frame body is the flex wrapper holding only the table region (one
    // child), not a table region plus an empty bordered pane (two children).
    const table = container.querySelector("table")!;
    const flex = table.closest('[data-slot="settings-table-region"]')!.parentElement as HTMLElement;
    expect(flex.children).toHaveLength(1);
  });
});

describe("SettingsTableBody — flush placement", () => {
  // The v3.3 rule: `flush` defaults to the `SettingsPageShell` tab placement; any other
  // frame (a bare `PageFrame` body, a detail pane) must pass `flush={false}`. These
  // tests assert the bleed classes ride the prop, not the placement.
  it("flush={false} in a bare PageFrame renders no bleed class on the band, the row wrapper, or the body root", () => {
    const { container } = render(
      <PageFrame title="Suppliers">
        <SettingsTableBody
          rows={makeRows(2)}
          columns={columns}
          getRowId={(r) => r.id}
          onAddNew={() => {}}
          addNewLabel="Add supplier"
          flush={false}
        />
      </PageFrame>,
    );
    // The body still renders its own band here (the create action is present)…
    const band = container.querySelector('[data-slot="settings-table-band"]') as HTMLElement;
    expect(band).toBeTruthy();
    // …with no horizontal bleed: the frame surface never pads its body, so there is
    // no inset to negate and the explicit `-mx-5` must be absent.
    expect(band.className).not.toContain("-mx-5");
    // …and the table row wrapper (the flex row) carries no horizontal bleed either.
    const rowWrapper = (container.querySelector('[data-slot="settings-table-region"]') as HTMLElement)
      .parentElement as HTMLElement;
    expect(rowWrapper.className).toContain("flex");
    expect(rowWrapper.className).not.toContain("-mx-5");
    // …and the body root carries no top bleed (the `-mt-5` only exists when `flush`).
    const bodyRoot = band.parentElement as HTMLElement;
    expect(bodyRoot.firstElementChild).toBe(band);
    expect(bodyRoot.className).not.toContain("-mt-5");
    // Sanity: nothing anywhere in the body bleeds.
    expect(container.querySelector("[class*='-mx-5']")).toBeNull();
    expect(container.querySelector("[class*='-mt-5']")).toBeNull();
  });

  it("the default flush (direct tab placement) carries the bleed classes — the gate is on the prop, not the placement", () => {
    const { container } = render(
      <PageFrame title="Suppliers">
        <SettingsTableBody
          rows={makeRows(2)}
          columns={columns}
          getRowId={(r) => r.id}
          onAddNew={() => {}}
          addNewLabel="Add supplier"
          rowLabel="suppliers"
        />
      </PageFrame>,
    );
    // Proves the flush={false} test above is not vacuous: with the default the same
    // body DOES bleed (band + row wrapper horizontally, body root vertically). In a
    // bare PageFrame that bleed is wrong out of the box — which is why the docs
    // narrow the default to a `SettingsPageShell` tab and require flush={false} here.
    const band = container.querySelector('[data-slot="settings-table-band"]') as HTMLElement;
    expect(band.className).toContain("-mx-5");
    const rowWrapper = (container.querySelector('[data-slot="settings-table-region"]') as HTMLElement)
      .parentElement as HTMLElement;
    expect(rowWrapper.className).toContain("-mx-5");
    expect(band.parentElement?.className).toContain("-mt-5");
  });
});

describe("SettingsTableBody — phone toolbar band", () => {
  const realMatchMedia = window.matchMedia;
  const realWidth = window.innerWidth;
  afterEach(() => {
    window.matchMedia = realMatchMedia;
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: realWidth });
  });

  it("collapses the toolbar into the Filter sheet like a PageFrame page, keeping the add action", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 390 });
    window.matchMedia = ((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
    const { container } = render(
      <SettingsTableBody
        rows={makeRows(2)}
        columns={columns}
        getRowId={(r) => r.id}
        toolbar={<input aria-label="Search" />}
        onAddNew={() => {}}
        addNewLabel="Add supplier"
      />,
    );
    const band = container.querySelector('[data-slot="settings-table-band"]') as HTMLElement;
    expect(band.hasAttribute("data-toolbar-band")).toBe(true);
    expect(screen.getByRole("button", { name: /^Filter/ })).toBeTruthy();
    expect(screen.queryByLabelText("Search")).toBeNull();
    const add = screen.getByRole("button", { name: /Add supplier/ });
    // Actions sit on their own wrapping line, so a wide bulk+add cluster cannot overflow the phone.
    expect((add.closest("[data-band-trailing]") as HTMLElement).className).toContain("flex-wrap");
  });
});

describe("SettingsTableShell body prop pass-through", () => {
  it("delivers a body prop (emptyMessage) to the body with no per-prop forward", () => {
    render(
      <SettingsTableShell
        title="T"
        rows={[]}
        columns={columns}
        getRowId={(row) => row.id}
        emptyMessage="Nothing here yet"
      />,
    );
    expect(screen.getByText("Nothing here yet")).toBeTruthy();
  });
});

describe("SettingsTableShell — container-keyed column tiers", () => {
  it("hideBelow tiers key on the table region's @container, not the viewport", () => {
    const cols: SettingsColumn<Row>[] = [
      ...columns,
      { key: "a", header: "A", cell: (r) => r.id, hideBelow: "md" },
      { key: "b", header: "B", cell: (r) => r.id, hideBelow: "2xl" },
    ];
    const { container } = render(
      <SettingsTableShell title="T" rows={[{ id: "1", name: "n" }]} columns={cols} getRowId={(r) => r.id} />,
    );
    expect(screen.getByText("A").className).toContain("@4xl:table-cell");
    expect(screen.getByText("B").className).toContain("@6xl:table-cell");
    expect(container.innerHTML).not.toMatch(/(^|[ "])(md|2xl):table-cell/);
    expect(container.querySelector('[data-slot="settings-table-region"]')!.className).toContain("@container");
  });
});

describe("SettingsTableShell — editDialog follows the pane's visibility", () => {
  // jsdom lays nothing out: stub the body's box and the observer, and stand in for the pane's
  // container query with an inline display.
  const pane = () => document.querySelector('[data-slot="settings-table-pane"]') as HTMLElement;
  const observers = new Set<() => void>(); // every live one: ScrollCue observes too
  let bodyWidth: number;
  beforeEach(() => {
    bodyWidth = 780;
    observers.clear();
    vi.stubGlobal("ResizeObserver", class {
      constructor(private cb: () => void) {}
      observe() { observers.add(this.cb); }
      disconnect() { observers.delete(this.cb); }
    });
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() => bodyWidth);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  function resize(width: number, display: "none" | "block") {
    bodyWidth = width;
    pane().style.display = display;
    act(() => observers.forEach((cb) => cb()));
  }
  function Page({ withPane = true }: { withPane?: boolean }) {
    const [row, setRow] = React.useState<Row | null>(null);
    return (
      <SettingsTableShell
        title="T"
        rows={[{ id: "1", name: "Acme" }]}
        columns={columns}
        getRowId={(r) => r.id}
        onRowEdit={setRow}
        editPane={withPane ? <form>pane form</form> : undefined}
        editDialog={row && <div role="dialog">Edit {row.name}</div>}
      />
    );
  }

  it("narrow container: the pane is absent and a row click opens the dialog", () => {
    render(<Page />);
    resize(780, "none");
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByText("Acme"));
    expect(screen.getByRole("dialog").textContent).toBe("Edit Acme");
  });

  it("wide container: the pane shows and a row click opens no dialog; resizing swaps the surface", () => {
    render(<Page />);
    resize(1200, "block");
    fireEvent.click(screen.getByText("Acme"));
    expect(screen.queryByRole("dialog")).toBeNull();
    resize(780, "none");
    expect(screen.getByRole("dialog")).toBeTruthy();
    resize(1200, "block");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a body with no box (hidden tab) does not pop the dialog", () => {
    render(<Page />);
    resize(1200, "block");
    fireEvent.click(screen.getByText("Acme"));
    resize(0, "none");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("without an editPane the dialog always renders", () => {
    render(<Page withPane={false} />);
    fireEvent.click(screen.getByText("Acme"));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("the pane keys on the body's container, never the viewport", () => {
    render(<Page />);
    expect(pane().className).toContain("hidden w-1/2 @4xl:block @4xl:border-l");
    expect(pane().closest('[data-slot="settings-table-body"]')!.className).toContain("@container");
  });
});

describe("SettingsTableShell actions column", () => {
  it("names the header cell, from the preset or from labels.rowActions", () => {
    const base = { title: "T", rows: makeRows(1), columns, getRowId: (row: Row) => row.id, rowActions: [{ label: "Edit", onSelect: () => {} }] };
    const { rerender } = render(<SettingsTableShell {...base} />);
    expect(screen.getByRole("columnheader", { name: "Row actions" })).toBeTruthy();
    rerender(<SettingsTableShell {...base} labels={{ rowActions: "Aktionen" }} />);
    expect(screen.getByRole("columnheader", { name: "Aktionen" })).toBeTruthy();
  });
});
