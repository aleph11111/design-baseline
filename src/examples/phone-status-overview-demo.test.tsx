import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PhoneStatusOverviewDemo } from "./phone-status-overview-demo";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

const at = (state?: string) => {
  window.location.hash = state ? `#/phone/phone-status-overview?state=${state}` : "#/phone/phone-status-overview";
  return render(<PhoneStatusOverviewDemo />);
};

describe("phone-status-overview demo", () => {
  it("content: progress, a two-action card, one accented decision card and a free-body card", () => {
    at();
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="phone-status-card"]').length).toBe(4);
    expect(document.querySelectorAll('[data-slot="phone-status-card"][data-accent]').length).toBe(1);
    expect(screen.getByRole("button", { name: "Reschedule" })).toBeTruthy();
    expect(screen.getByRole("img", { name: /Upper jaw/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy();
  });
  it("loading, empty and error render through the shared state view", () => {
    at("loading");
    expect(screen.getByText("Loading…")).toBeTruthy();
    cleanup();
    at("empty");
    expect(screen.getByText("No treatment started yet.")).toBeTruthy();
    cleanup();
    at("error");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });
  it("links: an href action is a link, an onClick action stays a button", () => {
    at("links");
    expect(screen.getByRole("link", { name: "Consent form" }).getAttribute("href")).toContain("state=links");
    expect(screen.getByRole("button", { name: "Reminder" })).toBeTruthy();
  });
});
