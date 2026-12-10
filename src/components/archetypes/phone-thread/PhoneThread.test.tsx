import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PhoneThread, type PhoneThreadMessage } from "./PhoneThread";

afterEach(cleanup);

const msgs: PhoneThreadMessage[] = [
  { id: "1", own: false, author: "Team", body: "first" },
  { id: "2", own: true, body: "last" },
];
const composer = { value: "hi", onChange: () => {}, onSend: () => {} };

describe("PhoneThread", () => {
  it("renders oldest first, newest last, inside PhoneFrame", () => {
    const { container } = render(<PhoneThread title="Messages" messages={msgs} composer={composer} />);
    const items = screen.getAllByRole("listitem").map((l) => l.textContent);
    expect(items[0]).toContain("first");
    expect(items[1]).toContain("last");
    expect(container.querySelector('[data-slot="phone-frame"]')).toBeTruthy();
  });

  it("sends via the action bar and blocks a blank draft", () => {
    const onSend = vi.fn();
    const { rerender } = render(<PhoneThread title="M" messages={msgs} composer={{ ...composer, onSend }} />);
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledTimes(1);
    rerender(<PhoneThread title="M" messages={msgs} composer={{ ...composer, value: "  ", onSend }} />);
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("keeps the composer and shows the send error inline", () => {
    render(<PhoneThread title="M" messages={msgs} composer={{ ...composer, error: "Not sent" }} />);
    expect(screen.getByRole("alert").textContent).toBe("Not sent");
    expect(screen.getByRole("textbox", { name: "Message" })).toBeTruthy();
  });

  it("renders loading, empty and error through the state view with the composer still present", () => {
    const r = render(<PhoneThread title="M" messages={[]} isLoading composer={composer} />);
    expect(screen.getByText("Loading…")).toBeTruthy();
    r.rerender(<PhoneThread title="M" messages={[]} composer={composer} />);
    expect(screen.getByText("No messages yet")).toBeTruthy();
    r.rerender(<PhoneThread title="M" messages={[]} error={new Error("boom")} composer={composer} />);
    expect(screen.getByText("Something went wrong")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Message" })).toBeTruthy();
  });

  it("failed message offers a retry", () => {
    const onRetry = vi.fn();
    render(<PhoneThread title="M" messages={[{ id: "f", own: true, body: "x", failed: true, onRetry }]} composer={composer} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });
});
