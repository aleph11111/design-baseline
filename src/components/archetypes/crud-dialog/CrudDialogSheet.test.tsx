import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { CrudDialogSheet } from "./CrudDialogSheet";
import { matchMediaStub } from "../../../../test-support/matchMedia";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function sheetStyle(width?: "sm" | "md" | "lg" | "xl"): CSSStyleDeclaration {
  render(
    <CrudDialogSheet open onOpenChange={() => {}} width={width}>
      <div>body</div>
    </CrudDialogSheet>,
  );
  return (document.querySelector("[role='dialog']") as HTMLElement).style;
}

describe("CrudDialogSheet — desktop width steps", () => {
  it.each([
    ["sm", "22rem"],
    ["md", "30rem"],
    ["lg", "40rem"],
    ["xl", "54rem"],
  ] as const)("width=%s renders at %s", (width, rem) => {
    const style = sheetStyle(width);
    expect(style.width).toBe(rem);
    expect(style.maxWidth).toBe("100vw");
  });

  it("defaults to md", () => {
    expect(sheetStyle().width).toBe("30rem");
  });
});

describe("CrudDialogSheet — mobile", () => {
  it("is full-viewport at xl (no inline width)", () => {
    vi.stubGlobal("innerWidth", 500);
    vi.stubGlobal("matchMedia", matchMediaStub((query) => 500 <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? -1)));
    expect(sheetStyle("xl").width).toBe("");
  });
});
