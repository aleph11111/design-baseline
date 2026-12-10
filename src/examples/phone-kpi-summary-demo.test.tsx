import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PhoneKpiSummaryDemo } from "./phone-kpi-summary-demo";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

const at = (state?: string) => {
  window.location.hash = state ? `#/phone/phone-kpi-summary?state=${state}` : "#/phone/phone-kpi-summary";
  return render(<PhoneKpiSummaryDemo />);
};

describe("phone-kpi-summary demo", () => {
  it("content: three tiles and the chart card", () => {
    at();
    expect(document.querySelectorAll('[data-slot="phone-kpi-tile"]').length).toBe(3);
    expect(screen.getByRole("img", { name: /Revenue per month/ })).toBeTruthy();
  });
  it("loading, empty and error render through the shared state view", () => {
    at("loading");
    expect(screen.getByText("Loading…")).toBeTruthy();
    cleanup();
    at("empty");
    expect(screen.getByText("No figures for this month yet.")).toBeTruthy();
    cleanup();
    at("error");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });
});
