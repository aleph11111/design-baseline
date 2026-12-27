import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { EditableTableDemo } from "./editable-table-demo";
import { EditableTableShell, parseClipboardGrid, useCellDrafts } from "@/components/archetypes/editable-table";

afterEach(cleanup);

const price = (name: string) => screen.getByLabelText(`Price of ${name}`) as HTMLInputElement;
const stock = (name: string) => screen.getByLabelText(`Stock of ${name}`) as HTMLInputElement;
const type = (el: HTMLInputElement, value: string) => fireEvent.change(el, { target: { value } });
const paste = (el: HTMLInputElement, text: string) =>
  fireEvent.paste(el, { clipboardData: { getData: () => text } });
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;

describe("EditableTableShell", () => {
  it("shows the save bar only while something is changed, and drops it when the value is typed back", () => {
    render(<EditableTableDemo />);
    expect(screen.queryByText(/not saved/)).toBeNull();
    type(price("Lavender"), "5.00");
    expect(screen.getByText("1 change not saved")).toBeTruthy();
    type(price("Lavender"), "4.50");
    expect(screen.queryByText(/not saved/)).toBeNull();
  });

  it("moves down and up the column with Enter and the arrows, skipping read-only cells", () => {
    render(<EditableTableDemo />);
    price("Japanese maple").focus();
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(document.activeElement).toBe(price("Hydrangea")); // Bonsai pine is read-only
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(document.activeElement).toBe(price("Japanese maple"));
    fireEvent.keyDown(document.activeElement!, { key: "Enter", shiftKey: true });
    expect(document.activeElement).toBe(price("Rosemary"));
  });

  it("fills down and across from a spreadsheet, keeps rows aligned, and reports what had no cell", () => {
    render(<EditableTableDemo />);
    paste(price("Japanese maple"), "90.00\t5\r\n999.00\t2\r\n15.00\t30\r\n8.00\t50\r\n1.00\t1\r\n");
    expect(price("Japanese maple").value).toBe("90.00");
    expect(stock("Bonsai pine").value).toBe("2"); // its price is read-only, its stock is not
    expect(price("Hydrangea").value).toBe("15.00");
    expect(stock("Fern").value).toBe("50");
    expect(screen.getByRole("status").textContent).toBe("7 cells filled, 3 values had no cell");
    fireEvent.click(button("Undo"));
    expect(price("Hydrangea").value).toBe("14.50");
    expect(screen.queryByText(/not saved/)).toBeNull();
  });

  it("undoes a cell's keystrokes as one step", () => {
    render(<EditableTableDemo />);
    for (const t of ["6", "6.", "6.5"]) type(price("Fern"), t);
    type(price("Lavender"), "9");
    fireEvent.click(button("Undo"));
    expect(price("Fern").value).toBe("6.5");
    fireEvent.click(button("Undo"));
    expect(price("Fern").value).toBe("7.90");
  });

  it("selects a range with shift and changes it through the same drafts", () => {
    render(<EditableTableDemo />);
    const boxes = screen.getAllByRole("checkbox", { name: "Select row" });
    fireEvent.click(boxes[0]!);
    fireEvent.click(boxes[2]!, { shiftKey: true });
    expect(screen.getByText("3 selected")).toBeTruthy();
    fireEvent.click(button("Raise price 5 %"));
    expect(price("Rosemary").value).toBe("5.15");
    expect(screen.getByText("3 changes not saved")).toBeTruthy();
  });

  it("blocks saving while a cell is invalid, and Escape restores the stored value", () => {
    render(<EditableTableDemo />);
    type(price("Fern"), "abc");
    expect(price("Fern").getAttribute("aria-invalid")).toBe("true");
    expect(button("Save").disabled).toBe(true);
    fireEvent.keyDown(price("Fern"), { key: "Escape" });
    expect(price("Fern").value).toBe("7.90");
  });

  it("keeps a change whose row a filter hides, and saves it", () => {
    render(<EditableTableDemo />);
    type(price("Fern"), "8.50");
    fireEvent.change(screen.getByPlaceholderText("Search plants"), { target: { value: "lav" } });
    expect(screen.queryByLabelText("Price of Fern")).toBeNull();
    expect(screen.getByText("1 change not saved")).toBeTruthy();
    fireEvent.click(button("Save"));
    fireEvent.change(screen.getByPlaceholderText("Search plants"), { target: { value: "" } });
    expect(price("Fern").value).toBe("8.50");
    expect(screen.queryByText(/not saved/)).toBeNull();
  });
});

it("keeps a bulk action on one row apart from the typing before it", () => {
  render(<EditableTableDemo />);
  type(price("Lavender"), "6.00");
  fireEvent.click(screen.getAllByRole("checkbox", { name: "Select row" })[0]!);
  fireEvent.click(button("Raise price 5 %"));
  fireEvent.click(button("Raise price 5 %"));
  expect(price("Lavender").value).toBe("6.62");
  fireEvent.click(button("Undo"));
  expect(price("Lavender").value).toBe("6.30");
  fireEvent.click(button("Undo"));
  expect(price("Lavender").value).toBe("6.00");
});

it("drops the paste message once something else changes the drafts", () => {
  render(<EditableTableDemo />);
  paste(price("Lavender"), "5.00\n6.00");
  expect(screen.getByRole("status").textContent).toBe("2 cells filled");
  fireEvent.click(button("Save"));
  expect(screen.getByRole("status").textContent).toBe("");
  fireEvent.click(screen.getAllByRole("checkbox", { name: "Select row" })[0]!);
  fireEvent.click(button("Raise price 5 %"));
  expect(screen.getByText("1 change not saved").textContent).toBe("1 change not saved");
});

it("keeps a draft that changed while its older text was being saved", () => {
  const { result } = renderHook(() => useCellDrafts({ stored: () => "4.50" }));
  const cell = { rowId: "p1", columnKey: "price" };
  act(() => result.current.apply([{ ...cell, text: "5.00" }]));
  const saving = result.current.changes;
  act(() => result.current.apply([{ ...cell, text: "5.25" }]));
  act(() => result.current.discard(saving));
  expect(result.current.text("p1", "price")).toBe("5.25");
  act(() => result.current.discard(result.current.changes));
  expect(result.current.changes).toEqual([]);
});

it("takes the bulk band out of reach while saving", () => {
  const Page = () => (
    <EditableTableShell
      title="Prices"
      rows={[{ id: "p1" }]}
      columns={[{ key: "name", header: "Name", cell: (r) => r.id }]}
      getRowId={(r) => r.id}
      drafts={useCellDrafts({ stored: () => "" })}
      onSave={() => {}}
      isSaving
      selectedIds={["p1"]}
      onBulkSelectChange={() => {}}
      bulkActions={<button>Raise</button>}
    />
  );
  render(<Page />);
  expect(screen.getByText("Raise").closest("[inert]")).not.toBeNull();
});

describe("parseClipboardGrid", () => {
  it("reads Windows line ends, a trailing break and empty cells", () => {
    expect(parseClipboardGrid("1\t2\r\n\t4\r\n")).toEqual([["1", "2"], ["", "4"]]);
    expect(parseClipboardGrid("12,50")).toEqual([["12,50"]]);
  });
});
