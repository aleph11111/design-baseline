import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SearchInput } from "./search-input";
import { ControlDensityProvider } from "./toolbar-band";

afterEach(cleanup);

const box = () => screen.getByRole("searchbox");

describe("SearchInput inputSize under touch density", () => {
  it("lifts explicit sm to h-11", () => {
    render(
      <ControlDensityProvider density="touch">
        <SearchInput inputSize="sm" />
      </ControlDensityProvider>
    );
    expect(box().className).toContain("h-11");
  });
  it("keeps sm at h-8 without touch", () => {
    render(<SearchInput inputSize="sm" />);
    expect(box().className).toContain("h-8");
  });
});

describe("SearchInput clear button at touch (lg)", () => {
  it("sits beside the input as a 44px cell, not inside its box", () => {
    const onChange = vi.fn();
    render(<SearchInput clearable value="x" inputSize="lg" onChange={onChange} />);
    const btn = screen.getByRole("button", { name: /clear/i });
    expect(btn.className).toContain("h-11");
    expect(btn.className).toContain("w-11");
    expect(box().parentElement?.contains(btn)).toBe(false);
    expect(box().className).not.toContain("pr-16");
    fireEvent.click(btn);
    expect(onChange).toHaveBeenCalledWith("");
    expect(document.activeElement).toBe(box());
  });
  it("keeps the same input node and focus while typing and clearing", () => {
    function Host() {
      const [q, setQ] = React.useState("");
      return <SearchInput clearable value={q} onChange={setQ} inputSize="lg" />;
    }
    render(<Host />);
    const before = box();
    before.focus();
    fireEvent.change(before, { target: { value: "a" } });
    expect(box()).toBe(before);
    expect(document.activeElement).toBe(before);
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(box()).toBe(before);
    expect((before as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(before);
  });
  it("keeps the inline X inside the box at default size", () => {
    render(<SearchInput clearable value="x" />);
    const btn = screen.getByRole("button", { name: /clear/i });
    expect(box().parentElement?.contains(btn)).toBe(true);
  });
});
