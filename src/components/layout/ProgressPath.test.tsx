import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ProgressPath, type ProgressPathStep } from "./ProgressPath";

afterEach(cleanup);

const plain = (n: number, done: number): ProgressPathStep[] =>
  Array.from({ length: n }, (_, i) => ({ state: i < done ? "done" : i === done ? "current" : "open" }));
const states = (root: Element) => Array.from(root.querySelectorAll("[data-state]")).map((e) => e.getAttribute("data-state"));

describe("ProgressPath", () => {
  it("renders nothing without steps", () => {
    expect(render(<ProgressPath steps={[]} label="No steps" />).container.innerHTML).toBe("");
  });

  it("12 unlabelled steps are the snake, 13 the plain bar, with the same role and name", () => {
    const { rerender } = render(<ProgressPath steps={plain(12, 4)} label="4 of 12 steps" />);
    const snake = screen.getByRole("progressbar", { name: "4 of 12 steps" });
    expect(snake.tagName).toBe("svg");
    expect(snake.getAttribute("aria-valuenow")).toBe("4");
    expect(snake.getAttribute("aria-valuemax")).toBe("12");
    rerender(<ProgressPath steps={plain(13, 4)} label="4 of 13 steps" />);
    const bar = screen.getByRole("progressbar", { name: "4 of 13 steps" });
    expect(bar.tagName).toBe("DIV");
    expect(bar.getAttribute("aria-valuetext")).toBe("4 of 13 steps");
  });

  it("a done step after an open one keeps its own state", () => {
    const steps: ProgressPathStep[] = [{ state: "done" }, { state: "open" }, { state: "done" }, { state: "choice" }];
    const { container } = render(<ProgressPath steps={steps} label="2 of 4" />);
    expect(states(container)).toEqual(["done", "open", "done", "choice"]);
    // Only two done neighbours share a done segment; here there are none.
    const track = Array.from(container.querySelectorAll('path[stroke-width="5"]'));
    expect(track.map((p) => p.getAttribute("stroke-opacity"))).toEqual(["0.3", "0.3", "0.3"]);
  });

  it("every second row of the snake runs back", () => {
    const { container } = render(<ProgressPath steps={plain(9, 0)} label="0 of 9" />);
    const xs = Array.from(container.querySelectorAll("g[transform]")).map((g) => Number(g.getAttribute("transform")!.match(/\d+/)![0]));
    expect(xs).toEqual([25, 125, 225, 325, 325, 225, 125, 25, 25]);
  });

  it("labelled steps are the line: a list with the current step, state words and one name per phase", () => {
    render(
      <ProgressPath
        label="1 of 4 steps"
        steps={[
          { label: "Inspect", phase: "Intake", state: "done" },
          { label: "Quote", phase: "Intake", state: "current" },
          { label: "Repair", phase: "Workshop", state: "choice" },
          { label: "Test ride", phase: "Workshop", state: "open" },
        ]}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([null, "step", null, null]);
    expect(items[2]!.textContent).toContain("(choice pending)");
    expect(screen.getAllByText("Intake")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "1 of 4 steps" })).toBeTruthy();
  });
});
