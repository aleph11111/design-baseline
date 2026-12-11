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

describe("PhoneDocumentView upload, status, read-only", () => {
  const cats = [{ value: "lab", label: "Lab" }];
  const up = (o = {}) => ({
    categories: cats,
    category: "",
    onCategoryChange: () => {},
    file: null,
    onFileChange: () => {},
    onSubmit: () => {},
    ...o,
  });
  const submit = () => screen.getByRole("button", { name: /Upload/ }) as HTMLButtonElement;
  const file = new File(["x"], "a.pdf");

  it("renders no form and no action bar without upload", () => {
    const { container } = render(<PhoneDocumentView {...base} />);
    expect(container.querySelector('[data-slot="phone-document-upload"]')).toBeNull();
    expect(container.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });

  it("renders the form with the submit pinned in the bar, disabled until complete", () => {
    const { container, rerender } = render(<PhoneDocumentView {...base} upload={up()} />);
    expect(container.querySelector('[data-slot="phone-document-upload"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="phone-frame-action-bar"]')!.contains(submit())).toBe(true);
    expect(submit().disabled).toBe(true);
    rerender(<PhoneDocumentView {...base} upload={up({ category: "lab" })} />);
    expect(submit().disabled).toBe(true);
    rerender(<PhoneDocumentView {...base} upload={up({ category: "lab", file })} />);
    expect(submit().disabled).toBe(false);
  });

  it("disables the submit while pending and shows the error above the action", () => {
    render(<PhoneDocumentView {...base} upload={up({ category: "lab", file, pending: true, error: "Failed" })} />);
    expect(screen.getByRole("button", { name: /Uploading/ })).toHaveProperty("disabled", true);
    expect(screen.getByRole("alert").textContent).toBe("Failed");
  });

  it("renders intro only with upload", () => {
    const { container, rerender } = render(<PhoneDocumentView {...base} upload={up()} intro="Reviewed first" />);
    expect(container.querySelector('[data-slot="phone-document-intro"]')?.textContent).toBe("Reviewed first");
    rerender(<PhoneDocumentView {...base} intro="Reviewed first" />);
    expect(container.querySelector('[data-slot="phone-document-intro"]')).toBeNull();
  });

  it("shows success as a status, absent when unset, and error wins over success", () => {
    const { rerender } = render(<PhoneDocumentView {...base} upload={up()} />);
    expect(screen.queryByRole("status")).toBeNull();
    rerender(<PhoneDocumentView {...base} upload={up({ success: "Done" })} />);
    expect(screen.getByRole("status").textContent).toBe("Done");
    rerender(<PhoneDocumentView {...base} upload={up({ success: "Done", error: "Failed" })} />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("alert").textContent).toBe("Failed");
  });

  it("calls onChange handlers and onSubmit", () => {
    const onSubmit = vi.fn();
    const onCategoryChange = vi.fn();
    render(<PhoneDocumentView {...base} upload={up({ category: "lab", file, onSubmit, onCategoryChange })} />);
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "lab" } });
    expect(onCategoryChange).toHaveBeenCalledWith("lab");
    fireEvent.click(submit());
    expect(onSubmit).toHaveBeenCalled();
  });

  it("shows a status badge by its text", () => {
    render(
      <PhoneDocumentView {...base} documents={[{ id: "a", title: "T", status: { label: "In review", tone: "info" } }]} />,
    );
    expect(screen.getByText("In review")).toBeTruthy();
  });

  it("clears the native file input when the consumer resets file to null", () => {
    const { container, rerender } = render(<PhoneDocumentView {...base} upload={up({ category: "lab", file })} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const clear = vi.spyOn(input, "value", "set");
    rerender(<PhoneDocumentView {...base} upload={up({ category: "", file: null })} />);
    expect(clear).toHaveBeenCalledWith("");
  });

  it("a read-only list with open set renders no viewer and no action bar", () => {
    const { container } = render(<PhoneDocumentView documents={docs} open={open} />);
    expect(container.querySelector("object")).toBeNull();
    expect(container.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });

  it("without onOpen rows are not tappable", () => {
    render(<PhoneDocumentView documents={docs} />);
    expect(screen.queryByRole("button", { name: /March report/ })).toBeNull();
    expect(screen.getByText("March report")).toBeTruthy();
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
