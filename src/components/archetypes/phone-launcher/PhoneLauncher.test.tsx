import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Bell, Search, ScanLine } from "lucide-react";
import { PhoneLauncher, type PhoneLauncherTile } from ".";
import { Button } from "../../ui/button";

afterEach(() => {
  cleanup();
});

const renderLink = (href: string, children: React.ReactNode) => <a href={href}>{children}</a>;

function tiles(onOpen = vi.fn()): PhoneLauncherTile[] {
  return [
    { id: "find", icon: Search, title: "Find item", description: "Look up an item", action: { href: "/find" } },
    { id: "scan", icon: ScanLine, title: "Scan box", description: "Open a box", action: { onOpen } },
  ];
}

describe("PhoneLauncher", () => {
  it("renders a 2-column grid of tiles with icon, title and description inside PhoneFrame", () => {
    const { container } = render(<PhoneLauncher title="Home" tiles={tiles()} renderLink={renderLink} />);
    expect(container.querySelector('[data-slot="phone-frame"]')).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Home" })).toBeTruthy();
    const grid = container.querySelector('[data-slot="phone-launcher-grid"]')!;
    expect(grid.className).toContain("grid-cols-2");
    expect(grid.querySelectorAll("li")).toHaveLength(2);
    expect(grid.querySelectorAll("svg")).toHaveLength(2);
    expect(screen.getByText("Look up an item")).toBeTruthy();
  });

  it("a link tile renders through renderLink; a sheet tile is a button that calls onOpen", () => {
    const onOpen = vi.fn();
    render(<PhoneLauncher title="Home" tiles={tiles(onOpen)} renderLink={renderLink} />);
    const link = screen.getByRole("link", { name: /Find item/ });
    expect(link.getAttribute("href")).toBe("/find");
    const sheetTile = screen.getByRole("button", { name: /Scan box/ });
    expect(sheetTile.closest("a")).toBeNull();
    fireEvent.click(sheetTile);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("renders header actions above the grid", () => {
    const { container } = render(
      <PhoneLauncher
        title="Home"
        tiles={tiles()}
        renderLink={renderLink}
        headerActions={<Button aria-label="Notifications"><Bell /></Button>}
      />,
    );
    const band = container.querySelector('[data-slot="phone-launcher-header-actions"]')!;
    const grid = container.querySelector('[data-slot="phone-launcher-grid"]')!;
    expect(band.contains(screen.getByRole("button", { name: "Notifications" }))).toBe(true);
    expect(band.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("loading, error and empty render through the shared state view, not the grid", () => {
    const onRetry = vi.fn();
    const { container, rerender } = render(
      <PhoneLauncher title="Home" tiles={tiles()} renderLink={renderLink} isLoading />,
    );
    const noGrid = () => expect(container.querySelector('[data-slot="phone-launcher-grid"]')).toBeNull();
    expect(screen.getByRole("status")).toBeTruthy();
    noGrid();

    rerender(<PhoneLauncher title="Home" tiles={tiles()} renderLink={renderLink} error={new Error("boom")} onRetry={onRetry} />);
    noGrid();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<PhoneLauncher title="Home" tiles={[]} renderLink={renderLink} emptyMessage="Nothing here" />);
    noGrid();
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });
});
