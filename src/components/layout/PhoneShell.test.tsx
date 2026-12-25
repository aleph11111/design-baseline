import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { PhoneShell } from "./PhoneShell";
import { PhoneFrame } from "./PhoneFrame";
import { Button } from "../ui/button";

afterEach(() => {
  cleanup();
});

const nav = {
  items: [{ path: "/", title: "Home", icon: Home }],
  pathname: "/",
  renderLink: (item: { path: string }, children: React.ReactNode) => <a href={item.path}>{children}</a>,
};

const shell = (frame: React.ReactNode) => render(<PhoneShell nav={nav}>{frame}</PhoneShell>);

describe("PhoneShell", () => {
  it('marks its root data-slot="phone-shell" and renders the shipped BottomNav, no sidebar', () => {
    const { container } = shell(<p>body</p>);
    const root = container.firstElementChild!;
    expect(root.getAttribute("data-slot")).toBe("phone-shell");
    const navEl = screen.getByRole("navigation", { name: "Bottom navigation" });
    expect(root.contains(navEl)).toBe(true);
    expect(container.querySelector("[data-sidebar]")).toBeNull();
  });

  it("applies touch density: a default-size control in the body is a 44pt target", () => {
    shell(<Button>Body action</Button>);
    expect(screen.getByRole("button", { name: "Body action" }).className).toContain("h-11");
  });

  it("honours all four safe-area insets and pads the column by the nav height", () => {
    const { container } = shell(<p>body</p>);
    const cls = container.firstElementChild!.className;
    for (const side of ["top", "right", "left"]) expect(cls).toContain(`p${side[0]}-[env(safe-area-inset-${side})]`);
    expect(cls).toContain("pb-[var(--phone-nav-h)]");
    expect(cls).toContain("[--phone-nav-h:calc(3.5rem+env(safe-area-inset-bottom))]");
    const navCls = screen.getByRole("navigation").className;
    expect(navCls).toContain("pb-[env(safe-area-inset-bottom)]");
    // kept visible at every width: the phone surface has no sidebar to fall back to
    expect(navCls).toContain("md:flex");
    expect(navCls).not.toContain("md:hidden");
  });
});

describe("PhoneShell by width", () => {
  const atWidth = (mobile: boolean) =>
    vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: mobile, addEventListener: () => {}, removeEventListener: () => {} }));
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [true, "Bottom navigation", ["page", "nav"]],
    [false, "Main navigation", ["nav", "page"]],
  ])("phone width %s: one landmark named %s in document order %j", (mobile, name, order) => {
    atWidth(mobile);
    const { container } = shell(<p>body</p>);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(screen.getByRole("navigation", { name })).toBeTruthy();
    expect([...container.firstElementChild!.children].map((c) => (c.tagName === "NAV" ? "nav" : "page"))).toEqual(order);
  });
});

describe("PhoneFrame", () => {
  it("renders header (back + h1 title), body and the action bar after the body", () => {
    const onBack = vi.fn();
    const { container } = shell(
      <PhoneFrame
        title="Lot 42"
        back={{ onBack }}
        actions={{ primary: { label: "Save" }, secondary: { label: "Cancel" } }}
      >
        <p>content</p>
      </PhoneFrame>,
    );
    const frame = container.querySelector('[data-slot="phone-frame"]')!;
    const slots = [...frame.children].map((c) => c.getAttribute("data-slot"));
    expect(slots).toEqual(["phone-frame-header", "phone-frame-body", "phone-frame-action-bar"]);
    expect(screen.getByRole("heading", { level: 1, name: "Lot 42" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onBack).toHaveBeenCalledOnce();
    const bar = frame.querySelector('[data-slot="phone-frame-action-bar"]')!;
    expect(bar.className).toContain("sticky");
    expect(bar.className).toContain("bottom-[var(--phone-nav-h,0px)]");
    const buttons = [...bar.querySelectorAll("button")].map((b) => b.textContent);
    expect(buttons).toEqual(["Cancel", "Save"]);
  });

  it("every action-bar and back button is a 44px touch target (h-11)", () => {
    shell(
      <PhoneFrame title="T" back={{ onBack: () => {} }} actions={{ primary: { label: "Go" } }}>
        x
      </PhoneFrame>,
    );
    for (const name of ["Back", "Go"]) expect(screen.getByRole("button", { name }).className).toContain("h-11");
  });

  it("a pending action shows busy and disabled; its error renders inline above the bar", () => {
    shell(
      <PhoneFrame title="T" actions={{ primary: { label: "Send", pending: true }, error: "Network down" }}>
        x
      </PhoneFrame>,
    );
    const btn = screen.getByRole("button", { name: "Send" }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Network down");
    expect(alert.closest('[data-slot="phone-frame-action-bar"]')).toBeTruthy();
  });

  it('viewport="owned" fills the viewport above the nav with no page scroll; default scrolls', () => {
    const { container } = shell(
      <PhoneFrame title="Queue" viewport="owned" actions={{ primary: { label: "Undo" } }}>
        card
      </PhoneFrame>,
    );
    const frame = container.querySelector('[data-slot="phone-frame"]')!;
    expect(frame.getAttribute("data-viewport")).toBe("owned");
    expect(frame.className).toContain("overflow-hidden");
    expect(frame.className).toContain("h-[calc(100dvh-var(--phone-nav-top,0px)-var(--phone-nav-h,0px)-env(safe-area-inset-top))]");
    expect(frame.querySelector('[data-slot="phone-frame-body"]')!.className).toContain("overflow-hidden");
    expect(frame.querySelector('[data-slot="phone-frame-action-bar"]')!.className).not.toContain("sticky");
    cleanup();
    const { container: c2 } = shell(<PhoneFrame title="T">x</PhoneFrame>);
    const f2 = c2.querySelector('[data-slot="phone-frame"]')!;
    expect(f2.getAttribute("data-viewport")).toBe("scroll");
    expect(f2.className).not.toContain("overflow-hidden");
    expect(f2.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });
});
