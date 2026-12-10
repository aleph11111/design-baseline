import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneKpiSummary } from "./index";

afterEach(cleanup);

const tiles = [
  { id: "rev", label: "Revenue", value: "€ 1,2 Mio", hint: "+4% vs last month", onSelect: vi.fn() },
  { id: "cost", label: "Costs", value: "€ 0,8 Mio", onSelect: vi.fn() },
];

describe("PhoneKpiSummary", () => {
  it("renders the title as h1, the tiles and the chart card; tapping a tile drills in", () => {
    render(
      <PhoneKpiSummary title="KPIs" tiles={tiles} chart={{ title: "Trend", children: <p>chart</p> }} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "KPIs" })).toBeTruthy();
    expect(screen.getByText("chart")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Revenue/ }));
    expect(tiles[0]!.onSelect).toHaveBeenCalledTimes(1);
  });

  it("renders no action bar (read-only)", () => {
    const { container } = render(<PhoneKpiSummary title="KPIs" tiles={tiles} />);
    expect(container.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });

  it("renders loading, error (with retry) and empty through the shared state view", () => {
    const onRetry = vi.fn();
    const { rerender } = render(<PhoneKpiSummary title="KPIs" tiles={[]} isLoading />);
    expect(screen.getByText("Loading…")).toBeTruthy();
    rerender(<PhoneKpiSummary title="KPIs" tiles={tiles} error={new Error("boom")} onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<PhoneKpiSummary title="KPIs" tiles={[]} emptyMessage="No figures this month" />);
    expect(screen.getByText("No figures this month")).toBeTruthy();
  });
});
