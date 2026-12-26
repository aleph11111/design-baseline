import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ListWithDetailDemo } from "./list-with-detail-demo";
import { matchMediaStub } from "../../test-support/matchMedia";

// jsdom lacks matchMedia; stub a desktop match (same stub the other demo tests set).
window.matchMedia ??= matchMediaStub();

afterEach(cleanup);

// Every shell opens its own sheet when its selectedRowId is set, so the panels
// must not share one selection: one row click opens exactly one sheet.
it("a row click in one panel opens exactly one detail sheet", () => {
  render(<ListWithDetailDemo />);
  fireEvent.click(screen.getAllByText("Riverbed")[0]!);
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
});
