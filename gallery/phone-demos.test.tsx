import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PhoneRoute } from "./phone-demos";
import type { ArchetypeEntry } from "./registry";

afterEach(() => {
  cleanup();
});

const fixture: ArchetypeEntry = {
  key: "Px",
  slug: "phone-fixture",
  displayName: "Phone fixture",
  version: "1.0.0",
  spec: "docs/archetypes/phone-fixture.md",
  kind: "phone-page",
  Demo: () => <h1>fixture demo</h1>,
};

function at(path: string, archetypes: ArchetypeEntry[] = [fixture]) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/phone/:slug" element={<PhoneRoute archetypes={archetypes} />} />
        <Route path="/" element={<p>overview</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("gallery phone route", () => {
  it("renders a phone-page demo inside PhoneShell", async () => {
    at("/phone/phone-fixture");
    const h1 = await screen.findByRole("heading", { name: "fixture demo" });
    expect(h1.closest('[data-slot="phone-shell"]')).toBeTruthy();
  });

  it("renders PhoneFrame's own demos inside PhoneShell", async () => {
    at("/phone/phone-frame-owned");
    const h1 = await screen.findByRole("heading", { level: 1, name: "Triage" });
    expect(h1.closest('[data-slot="phone-frame"]')?.getAttribute("data-viewport")).toBe("owned");
    expect(h1.closest('[data-slot="phone-shell"]')).toBeTruthy();
  });

  it("does not render a work-surface page on the phone route", async () => {
    at("/phone/phone-fixture", [{ ...fixture, kind: "page" }]);
    expect(await screen.findByText("overview")).toBeTruthy();
  });
});
