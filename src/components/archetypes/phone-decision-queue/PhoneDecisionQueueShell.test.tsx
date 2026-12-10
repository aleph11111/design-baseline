import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Button } from "../../ui/button";
import { PhoneDecisionQueueShell, type QueueDecision } from "./PhoneDecisionQueueShell";

afterEach(cleanup);

const decisions: [QueueDecision, QueueDecision] = [
  { id: "skip", label: "Skip", swipe: "left" },
  { id: "keep", label: "Keep", swipe: "right" },
];
const items = [{ id: "a", name: "Lot A" }, { id: "b", name: "Lot B" }];

function setup(over: Partial<React.ComponentProps<typeof PhoneDecisionQueueShell<(typeof items)[number]>>> = {}) {
  const onDecide = vi.fn(async () => {});
  render(
    <PhoneDecisionQueueShell
      title="Triage"
      items={items}
      getKey={(i) => i.id}
      renderCard={(i) => <p>{i.name}</p>}
      decisions={decisions}
      onDecide={onDecide}
      {...over}
    />,
  );
  return onDecide;
}

function gesture(dx: number, dy = 0, end: "pointerup" | "pointercancel" = "pointerup") {
  const card = document.querySelector('[data-slot="decision-card"]') as HTMLElement;
  const ev = (type: string, x: number, y: number) => {
    const e = new Event(type, { bubbles: true });
    Object.assign(e, { clientX: x, clientY: y, pointerId: 1 });
    card.dispatchEvent(e);
  };
  ev("pointerdown", 0, 0);
  ev("pointermove", dx, dy);
  ev(end, dx, dy);
}
const swipe = (dx: number) => gesture(dx);
const hold: QueueDecision = { id: "hold", label: "Hold", swipe: "up" };

describe("PhoneDecisionQueueShell", () => {
  it("renders through PhoneFrame in owned mode with one active card and progress", () => {
    setup({ total: 5 });
    expect(document.querySelector('[data-slot="phone-frame"]')?.getAttribute("data-viewport")).toBe("owned");
    expect(screen.getByText("Lot A")).toBeTruthy();
    expect(screen.queryByText("Lot B")).toBeNull();
    expect(screen.getByText("2 of 5 left")).toBeTruthy();
  });

  it("decides by tap", async () => {
    const onDecide = setup();
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    await waitFor(() => expect(onDecide).toHaveBeenCalledWith(items[0], decisions[1]));
  });

  it("decides by swipe past the threshold, in the decision's direction", async () => {
    const onDecide = setup();
    swipe(-150);
    await waitFor(() => expect(onDecide).toHaveBeenCalledWith(items[0], decisions[0]));
  });

  it("ignores a short swipe", () => {
    const onDecide = setup();
    swipe(30);
    expect(onDecide).not.toHaveBeenCalled();
  });

  it("shows pending on the button and blocks a second decision", async () => {
    let release!: () => void;
    const onDecide = vi.fn(() => new Promise<void>((r) => (release = r)));
    setup({ onDecide });
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    const keep = await screen.findByRole("button", { name: "Keep" });
    await waitFor(() => expect(keep.getAttribute("aria-busy")).toBe("true"));
    expect((screen.getByRole("button", { name: "Skip" }) as HTMLButtonElement).disabled).toBe(true);
    release();
  });

  it("keeps the card and shows the error inline when the decision rejects", async () => {
    setup({ onDecide: vi.fn(async () => { throw new Error("Server said no"); }) });
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Server said no");
    expect(screen.getByText("Lot A")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Keep" })).toBeTruthy();
  });

  it("offers undo only when the consumer passes onUndo", () => {
    const onUndo = vi.fn();
    cleanup();
    setup();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    cleanup();
    setup({ onUndo });
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalled();
  });

  it("shows the empty state, with no action bar, when the queue is done", () => {
    setup({ items: [] });
    expect(screen.getByText("All caught up")).toBeTruthy();
    expect(document.querySelector('[data-slot="phone-frame-action-bar"]')).toBeNull();
  });

  it("renders emptyAction in the empty state only", () => {
    setup({ items: [], emptyAction: <Button>Check again</Button> });
    expect(screen.getByText("Check again")).toBeTruthy();
    cleanup();
    setup({ items: [] });
    expect(screen.queryByText("Check again")).toBeNull();
    cleanup();
    setup({ items: [], loading: true, emptyAction: <Button>Check again</Button> });
    expect(screen.queryByText("Check again")).toBeNull();
    cleanup();
    setup({ emptyAction: <Button>Check again</Button> });
    expect(screen.queryByText("Check again")).toBeNull();
  });

  it("renders loading and error through the shared state view", () => {
    setup({ error: new Error("boom"), onRetry: () => {} });
    expect(screen.getByText("boom")).toBeTruthy();
    cleanup();
    setup({ loading: true });
    expect(screen.getByText("Loading…")).toBeTruthy();
  });

  it("does not capture the pointer on a tap, so a control inside the card still gets its click", () => {
    const onOpen = vi.fn();
    setup({ renderCard: () => <Button onClick={onOpen}>Open listing</Button> });
    const card = document.querySelector('[data-slot="decision-card"]') as HTMLElement;
    const capture = vi.fn();
    card.setPointerCapture = capture;
    gesture(2, 2);
    fireEvent.click(screen.getByRole("button", { name: "Open listing" }));
    expect(onOpen).toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
    gesture(40);
    expect(capture).toHaveBeenCalled();
  });

  it("a cancelled touch never decides", () => {
    const onDecide = setup();
    gesture(-200, 0, "pointercancel");
    expect(onDecide).not.toHaveBeenCalled();
  });

  it("supports a third decision: swipe up and a tap control under the card", async () => {
    const onDecide = setup({ decisions: [decisions[0], decisions[1], hold] });
    gesture(0, -150);
    await waitFor(() => expect(onDecide).toHaveBeenCalledWith(items[0], hold));
    onDecide.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Hold" }));
    await waitFor(() => expect(onDecide).toHaveBeenCalledWith(items[0], hold));
    // the bar still carries exactly the left and right decisions
    const bar = document.querySelector('[data-slot="phone-frame-action-bar"]')!;
    expect(Array.from(bar.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Skip", "Keep"]);
  });

  it("shows a failed undo inline instead of throwing", async () => {
    setup({ onUndo: vi.fn(async () => { throw new Error("Nothing to undo"); }) });
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Nothing to undo");
  });
});
