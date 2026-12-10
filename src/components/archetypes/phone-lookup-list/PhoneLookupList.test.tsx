import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneLookupList, resolveLookupState, type PhoneLookupListProps } from ".";

afterEach(cleanup);

describe("resolveLookupState", () => {
  it("is idle on a blank query, whatever the fetch says", () => {
    expect(resolveLookupState({ query: "  ", isLoading: true, error: "x", resultCount: 0 })).toBe("idle");
  });
  it("follows loading > error > no-match > results once a query exists", () => {
    expect(resolveLookupState({ query: "a", isLoading: true, error: "x", resultCount: 3 })).toBe("loading");
    expect(resolveLookupState({ query: "a", error: "x", resultCount: 3 })).toBe("error");
    expect(resolveLookupState({ query: "a", resultCount: 0 })).toBe("no-match");
    expect(resolveLookupState({ query: "a", resultCount: 1 })).toBe("results");
  });
});

const onSelect = vi.fn();
const base: PhoneLookupListProps = {
  title: "Find a lot",
  query: "4x2",
  onQueryChange: () => {},
  results: [{ id: "1", title: "Lot 1040", fields: [{ label: "Box", value: "A-1" }], onSelect }],
};

function phase() {
  return document.querySelector('[data-slot="phone-lookup-results"]')?.getAttribute("data-phase");
}

describe("PhoneLookupList", () => {
  it("renders through PhoneFrame with a card row that navigates on tap", () => {
    render(<PhoneLookupList {...base} />);
    expect(screen.getByRole("heading", { level: 1, name: "Find a lot" }).closest('[data-slot="phone-frame"]')).toBeTruthy();
    const card = screen.getByRole("button", { name: /Lot 1040/ });
    expect(card.textContent).toContain("Box");
    expect(card.textContent).toContain("A-1");
    fireEvent.click(card);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("shows idle, loading, no-match and error through the shared state view", () => {
    const { rerender } = render(<PhoneLookupList {...base} query="" />);
    expect(phase()).toBe("idle");
    expect(screen.getByText("Type to search")).toBeTruthy();
    rerender(<PhoneLookupList {...base} isLoading />);
    expect(phase()).toBe("loading");
    expect(screen.getByRole("status")).toBeTruthy();
    rerender(<PhoneLookupList {...base} results={[]} labels={{ noMatch: "Nichts gefunden" }} />);
    expect(screen.getByText("Nichts gefunden")).toBeTruthy();
    const retry = vi.fn();
    rerender(<PhoneLookupList {...base} error={new Error("offline")} onRetry={retry} />);
    expect(screen.getByText("offline")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("renders the fallback panel below the results once a query exists, and not without one", () => {
    const fallback = { title: "Also found", children: <p>External hit</p> };
    const { rerender } = render(<PhoneLookupList {...base} fallback={fallback} />);
    const panel = document.querySelector('[data-slot="phone-lookup-fallback"]');
    const results = document.querySelector('[data-slot="phone-lookup-results"]');
    expect(panel?.textContent).toContain("External hit");
    expect(results!.compareDocumentPosition(panel!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    rerender(<PhoneLookupList {...base} query="" fallback={fallback} />);
    expect(document.querySelector('[data-slot="phone-lookup-fallback"]')).toBeNull();
    rerender(<PhoneLookupList {...base} />);
    expect(document.querySelector('[data-slot="phone-lookup-fallback"]')).toBeNull();
  });

  it("reports typing and type-filter changes to the consumer", () => {
    const onQueryChange = vi.fn();
    const onChange = vi.fn();
    render(
      <PhoneLookupList
        {...base}
        onQueryChange={onQueryChange}
        typeFilter={{ value: "lots", onChange, label: "Type", options: [{ value: "lots", label: "Lots" }, { value: "items", label: "Items" }] }}
      />,
    );
    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "4x2 brick" } });
    expect(onQueryChange).toHaveBeenCalledWith("4x2 brick");
    fireEvent.click(screen.getByRole("radio", { name: "Items" }));
    expect(onChange).toHaveBeenCalledWith("items");
  });
});
