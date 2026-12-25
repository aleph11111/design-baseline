import type * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneStatusOverviewShell, type PhoneStatusCard } from "./index";

afterEach(cleanup);

const details = vi.fn();
const decide = vi.fn();
const cards: PhoneStatusCard[] = [
  {
    id: "appt",
    title: "Next appointment",
    note: "Tue 14 Jan, 09:30 — bring the X-ray.",
    actions: [{ label: "Details", onClick: details }, { label: "Reschedule" }],
  },
  { id: "decide", accent: true, title: "Choose your crown material", note: "Ceramic or zirconia?", action: { label: "Decide now", onClick: decide } },
  { id: "chart", title: "Your teeth", children: <div role="img" aria-label="Dental arch" /> },
];

const sections = (c: HTMLElement) => [...c.querySelectorAll('[data-slot="phone-status-card"]')];

describe("PhoneStatusOverviewShell", () => {
  it("renders the progress header and every card in order through PhoneFrame, with no action bar", () => {
    const { container } = render(
      <PhoneStatusOverviewShell title="My treatment" progress={{ value: 60, label: "Phase 3 of 5: treatment" }} cards={cards} />,
    );
    expect(container.querySelector('[data-slot="phone-frame"]')).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("My treatment");
    const bar = screen.getByRole("progressbar", { name: "Phase 3 of 5: treatment" });
    expect(bar.getAttribute("aria-valuetext")).toBe("Phase 3 of 5: treatment");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Next appointment",
      "Choose your crown material",
      "Your teeth",
    ]);
    expect(screen.getByRole("img", { name: "Dental arch" })).toBeTruthy();
    expect(container.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });

  it("clamps the note and gives each card its own touch-sized actions; the decision card is accented with one CTA", () => {
    const { container } = render(<PhoneStatusOverviewShell title="T" cards={cards} />);
    const [appt, decision, chart] = sections(container);
    expect(appt!.querySelector('[data-slot="phone-status-note"]')!.className).toContain("line-clamp-3");
    const apptButtons = appt!.querySelectorAll("button");
    expect([...apptButtons].map((b) => b.textContent)).toEqual(["Details", "Reschedule"]);
    for (const b of container.querySelectorAll("button")) expect(b.className).toContain("h-11");
    fireEvent.click(apptButtons[0]!);
    expect(details).toHaveBeenCalledOnce();

    expect(decision!.getAttribute("data-accent")).toBe("true");
    expect(appt!.hasAttribute("data-accent")).toBe(false);
    const cta = decision!.querySelectorAll("button");
    expect(cta).toHaveLength(1);
    fireEvent.click(cta[0]!);
    expect(decide).toHaveBeenCalledOnce();
    expect(chart!.querySelectorAll("button")).toHaveLength(0);
  });

  it("draws real steps as a path under the title, with the line's actions above it", () => {
    const signOut = vi.fn();
    const { container } = render(
      <PhoneStatusOverviewShell
        title="Hello Annika"
        line={{ name: "Birch Lane", actions: [{ label: "Sign out", onClick: signOut }] }}
        progress={{ steps: [{ state: "done" }, { state: "current" }, { state: "open" }], label: "1 of 3 steps", hint: "Next: the crown" }}
        cards={cards}
      />,
    );
    const slots = [...container.querySelector('[data-slot="phone-frame"]')!.children].map((c) => c.getAttribute("data-slot"));
    expect(slots).toEqual(["phone-frame-line", "phone-frame-header", "phone-frame-band", "phone-frame-body"]);
    const band = container.querySelector('[data-slot="phone-frame-band"]')!;
    expect(band.contains(screen.getByRole("progressbar", { name: "1 of 3 steps" }))).toBe(true);
    expect(screen.getAllByRole("progressbar")).toHaveLength(1);
    expect(band.textContent).toContain("Next: the crown");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("renders header actions inside the sticky PhoneFrame header", () => {
    const { container } = render(
      <PhoneStatusOverviewShell title="T" cards={cards} headerActions={<button aria-label="Sign out" />} />,
    );
    const header = container.querySelector('[data-slot="phone-frame-header"]')!;
    expect(header.contains(screen.getByRole("button", { name: "Sign out" }))).toBe(true);
  });

  it("renders loading, error and empty through the shared state view", () => {
    render(<PhoneStatusOverviewShell title="T" cards={cards} isLoading />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    cleanup();

    const onRetry = vi.fn();
    render(<PhoneStatusOverviewShell title="T" cards={[]} error={new Error("Offline")} onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
    cleanup();

    render(<PhoneStatusOverviewShell title="T" cards={[]} emptyMessage="Nothing yet" />);
    expect(screen.getByText("Nothing yet")).toBeTruthy();
  });
});

// The card contract is closed at the type level (checked by `tsc --noEmit`).
const a = { label: "A" };
// @ts-expect-error a plain card carries at most two actions
export const tooManyActions: PhoneStatusCard = { id: "x", actions: [a, a, a] };
// @ts-expect-error a decision card needs its one CTA
export const ctaLessDecision: PhoneStatusCard = { id: "x", accent: true, title: "Q" };
// @ts-expect-error a decision card carries one `action`, never an `actions` list
export const decisionWithList: PhoneStatusCard = { id: "x", accent: true, title: "Q", action: a, actions: [a, a] };

describe("PhoneStatusOverviewShell href actions", () => {
  it("render links via renderLink; disabled/pending ones are not navigable", () => {
    const renderLink = vi.fn((href: string, children: React.ReactNode) => (
      <a href={href} data-custom>
        {children}
      </a>
    ));
    render(
      <PhoneStatusOverviewShell
        title="T"
        renderLink={renderLink}
        cards={[
          { id: "a", actions: [{ label: "Open", href: "/x" }, { label: "Later", href: "/y", disabled: true }] },
          { id: "b", accent: true, title: "Q", action: { label: "Wait", href: "/z", pending: true } },
        ]}
      />,
    );
    const open = screen.getByRole("link", { name: "Open" });
    expect(open.getAttribute("href")).toBe("/x");
    expect(open.hasAttribute("data-custom")).toBe(true);
    expect(renderLink).toHaveBeenCalledTimes(1);
    for (const name of ["Later", "Wait"]) {
      const l = screen.getByRole("link", { name });
      expect(l.hasAttribute("href")).toBe(false);
      expect(l.getAttribute("aria-disabled")).toBe("true");
    }
  });
});
