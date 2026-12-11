import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ControlDensityProvider } from "../../ui/toolbar-band";
import { LedgerTable } from "./LedgerTable";
import type { LedgerColumn, LedgerRow } from "./ledger";

afterEach(cleanup);

const columns: LedgerColumn[] = [
  { key: "price", label: "Price", kind: "currency", priority: 1, editable: true },
  { key: "total", label: "Total", kind: "currency", priority: 1 },
];
const rows: LedgerRow[] = [
  { id: "a", label: "Line", values: { price: 10, total: 10 } },
  { id: "b", label: "Locked", values: { price: 5, total: 5 }, locks: { price: { reason: "Posted" } } },
];

function ledger() {
  return <LedgerTable columns={columns} rows={rows} locale="en-US" onCellChange={() => {}} compactRowLocks />;
}
const input = () => screen.getByLabelText(/price/i, { selector: "input" });
const trigger = () => screen.getByRole("button", { name: /Posted/ });

describe("LedgerTable 44pt targets are density-keyed, not breakpoint-keyed", () => {
  it("without a density provider keeps the default step (consumer must mount one on phones)", () => {
    render(ledger());
    expect(input().className).not.toContain("min-h-11");
    expect(trigger().className).not.toContain("size-11");
    expect(trigger().className).toContain("size-6");
  });

  it('density="default" opts out on purpose', () => {
    render(<ControlDensityProvider density="default">{ledger()}</ControlDensityProvider>);
    expect(input().className).not.toContain("min-h-11");
    expect(trigger().className).not.toContain("size-11");
  });

  it('density="touch" lifts the figure input and the lock trigger to 44pt', () => {
    render(<ControlDensityProvider density="touch">{ledger()}</ControlDensityProvider>);
    expect(input().className).toContain("min-h-11");
    expect(trigger().className).toContain("size-11");
  });
});
