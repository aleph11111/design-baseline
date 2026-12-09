import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { LedgerTable } from "./LedgerTable";
import type { LedgerColumn, LedgerRow } from "./ledger";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "fonts");
});

const columns: LedgerColumn[] = [{ key: "total", label: "Total", kind: "currency", priority: 1 }];
const rows: LedgerRow[] = [{ id: "a", label: "Line", values: { total: 1234567.89 } }];
const head = () => document.querySelector("thead th:last-child") as HTMLElement;

describe("LedgerTable — re-measure when a web font loads", () => {
  it("recomputes the figure column width on `loadingdone`", () => {
    const font = { width: 40 }; // the fallback font measures narrow
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ font: "", measureText: () => ({ width: font.width }) } as unknown as CanvasRenderingContext2D);
    const fonts = new EventTarget() as EventTarget & { ready: Promise<unknown> };
    fonts.ready = new Promise(() => {}); // never resolves here: only the event is under test
    Object.defineProperty(document, "fonts", { value: fonts, configurable: true });

    const add = vi.spyOn(fonts, "addEventListener");
    const remove = vi.spyOn(fonts, "removeEventListener");
    render(<LedgerTable columns={columns} rows={rows} locale="en-US" />);
    expect(head().style.width).toBe("112px"); // the standard floor
    const handler = add.mock.calls.find(([type]) => type === "loadingdone")![1];

    font.width = 200; // the web font is wider
    act(() => {
      fonts.dispatchEvent(new Event("loadingdone"));
    });
    expect(head().style.width).toBe("232px"); // 200 + 32

    // unmount removes the very listener it added
    cleanup();
    expect(remove).toHaveBeenCalledWith("loadingdone", handler);
  });

  it("renders unchanged where document.fonts is undefined (jsdom)", () => {
    expect("fonts" in document).toBe(false);
    render(<LedgerTable columns={columns} rows={rows} locale="en-US" />);
    expect(head().style.width).toBe("112px");
  });
});
