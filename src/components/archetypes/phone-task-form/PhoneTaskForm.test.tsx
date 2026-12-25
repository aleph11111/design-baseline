import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { PhoneShell } from "../../layout/PhoneShell";
import { PhoneTaskForm, type PhoneTaskFormProps } from "./index";

afterEach(cleanup);

const nav = {
  items: [{ path: "/", title: "Home", icon: Home }],
  pathname: "/",
  renderLink: (item: { path: string }, children: React.ReactNode) => <a href={item.path}>{children}</a>,
};

const renderForm = (props: Partial<PhoneTaskFormProps> = {}) =>
  render(
    <PhoneShell nav={nav}>
      <PhoneTaskForm title="New lot" back={{ onBack: () => {} }} onSubmit={(e) => e.preventDefault()} submit={{ label: "Save" }} {...props}>
        <label>
          Box code <input name="box" />
        </label>
      </PhoneTaskForm>
    </PhoneShell>,
  );

const bar = (c: HTMLElement) => c.querySelector('[data-slot="phone-frame-action-bar"]');

describe("PhoneTaskForm", () => {
  it("As an operator, I open a phone route on my phone and it renders through one phone archetype with a back header, bottom nav and a sticky action bar", () => {
    const { container } = renderForm();
    expect(container.querySelector('[data-slot="phone-shell"] [data-slot="phone-frame"]')).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "New lot" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Bottom navigation" })).toBeTruthy();
    expect(bar(container)?.contains(screen.getByRole("button", { name: "Save" }))).toBe(true);
  });

  it("only a decision's header asks for attention", () => {
    const attention = (c: HTMLElement) => c.querySelector('[data-slot="phone-frame-header"]')!.hasAttribute("data-attention");
    expect(attention(renderForm().container)).toBe(false);
    cleanup();
    expect(attention(renderForm({ task: "decision" }).container)).toBe(true);
  });

  it("the pinned primary submits the single-column form in the body", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container } = renderForm({ onSubmit });
    const form = container.querySelector("form")!;
    const save = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(form.contains(save)).toBe(false);
    expect(save.type).toBe("submit");
    expect(save.getAttribute("form")).toBe(form.id);
    fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("pending shows on the button with a derived or explicit label; the bar stays", () => {
    const { container, rerender } = renderForm({ submit: { label: "Save", pending: true } });
    const btn = screen.getByRole("button", { name: "Saving…" }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(bar(container)).not.toBeNull();
    rerender(
      <PhoneShell nav={nav}>
        <PhoneTaskForm title="t" onSubmit={() => {}} submit={{ label: "Speichern", pending: true, pendingLabel: "Wird gespeichert…" }}>
          <input aria-label="x" />
        </PhoneTaskForm>
      </PhoneShell>,
    );
    expect(screen.getByRole("button", { name: "Wird gespeichert…" })).toBeTruthy();
  });

  it("a submit error renders inline above the bar and the bar does not disappear", () => {
    const { container } = renderForm({ error: "Box A-99 not found" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Box A-99 not found");
    const b = bar(container)!;
    expect(b.contains(alert)).toBe(true);
    expect(b.contains(screen.getByRole("button", { name: "Save" }))).toBe(true);
    expect(container.querySelector("form")).not.toBeNull();
  });

  it.each(["loading", "empty", "error"] as const)("%s load state replaces the fields; the bar stays with the primary disabled", (phase) => {
    const onRetry = vi.fn();
    const { container } = renderForm({ state: { phase, error: new Error("offline"), onRetry, emptyMessage: "No lot selected" } });
    expect(container.querySelector("form")).toBeNull();
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    if (phase === "error") {
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(onRetry).toHaveBeenCalledOnce();
    }
    if (phase === "empty") expect(screen.getByText("No lot selected")).toBeTruthy();
  });
});
