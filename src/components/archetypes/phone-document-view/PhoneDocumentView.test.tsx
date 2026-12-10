import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneDocumentView, shareOrDownload } from "./PhoneDocumentView";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Object.assign(navigator, { share: undefined });
});

const docs = [{ id: "a", title: "March report", meta: "PDF · 1.2 MB" }];
const base = { documents: docs, onOpen: () => {}, onClose: () => {} };
const open = { title: "March report", url: "/a.pdf" };

describe("PhoneDocumentView", () => {
  it("lists documents and opens one", () => {
    const onOpen = vi.fn();
    render(<PhoneDocumentView {...base} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: /March report/ }));
    expect(onOpen).toHaveBeenCalledWith("a");
  });

  it("renders list loading, error and empty through the shared state view", () => {
    const { rerender } = render(<PhoneDocumentView {...base} isLoading />);
    expect(screen.getByText("Loading…")).toBeTruthy();
    rerender(<PhoneDocumentView {...base} error={new Error("boom")} onRetry={() => {}} />);
    expect(screen.getByText("Something went wrong")).toBeTruthy();
    rerender(<PhoneDocumentView {...base} documents={[]} />);
    expect(screen.getByText("No items yet")).toBeTruthy();
  });

  it("renders the open PDF inline with Share and Download in the action bar", () => {
    const { container } = render(<PhoneDocumentView {...base} open={open} />);
    expect(container.querySelector('object[type="application/pdf"]')).toBeTruthy();
    const bar = container.querySelector('[data-slot="phone-frame-action-bar"]')!;
    expect(bar.textContent).toContain("Share");
    expect(bar.textContent).toContain("Download");
  });

  it("shows document loading and error and disables the actions", () => {
    const { container, rerender } = render(<PhoneDocumentView {...base} open={{ ...open, isLoading: true }} />);
    expect(screen.getByText("Loading…")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Share" }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<PhoneDocumentView {...base} open={{ ...open, error: new Error("x") }} />);
    expect(screen.getByText("Something went wrong")).toBeTruthy();
    expect(container.querySelector("object")).toBeNull();
  });

  it("the back control closes the open document", () => {
    const onClose = vi.fn();
    render(<PhoneDocumentView {...base} onClose={onClose} open={open} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("shareOrDownload", () => {
  it("uses the Web Share API when present", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    await shareOrDownload(open);
    expect(share).toHaveBeenCalledWith({ title: "March report", url: "/a.pdf" });
  });

  it("falls back to a download link when sharing is unavailable", async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await shareOrDownload(open);
    expect(click).toHaveBeenCalled();
  });
});

describe("download anchor", () => {
  const capture = () => {
    let a!: HTMLAnchorElement;
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      a = this;
    });
    return () => a;
  };

  it("uses downloadUrl without a target", async () => {
    const get = capture();
    await shareOrDownload({ ...open, url: "https://cdn.example/a.pdf", downloadUrl: "https://cdn.example/a.pdf?dl=1" });
    expect(get().href).toBe("https://cdn.example/a.pdf?dl=1");
    expect(get().target).toBe("");
  });

  it("opens a cross-origin url in a new tab, for Download and the Share fallback", async () => {
    const get = capture();
    const cross = { ...open, url: "https://cdn.example/a.pdf" };
    render(<PhoneDocumentView {...base} open={cross} />);
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(get().target).toBe("_blank");
    expect(get().rel).toBe("noopener");
    const get2 = capture();
    await shareOrDownload(cross);
    expect(get2().target).toBe("_blank");
  });

  it("names a same-origin download with the filename", async () => {
    const get = capture();
    await shareOrDownload({ ...open, filename: "report.pdf" });
    expect(get().download).toBe("report.pdf");
    expect(get().target).toBe("");
  });
});
