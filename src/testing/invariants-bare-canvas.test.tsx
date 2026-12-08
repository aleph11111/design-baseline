import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { checkPageInvariants } from "design-baseline/testing/invariants";
import { devices } from "design-baseline/testing/devices";
import { DashboardShell } from "../components/archetypes/analytics-dashboard/DashboardShell";
import { SectionCard } from "../components/layout/SectionCard";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// Real shell + real SectionCard; jsdom has no layout, so every box gets a size.
const bareFailures = async (body: React.ReactNode) => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0, top: 0, width: 300, height: 20, right: 300, bottom: 20, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
  render(
    <DashboardShell
      title="Übersicht"
      subtitle="Beschreibung der Seite"
      toolbar={<button>Zeitraum</button>}
      count={<span>12 Einträge</span>}
    >
      {body}
    </DashboardShell>,
  );
  const r = await checkPageInvariants(
    { evaluate: async (fn, a) => (fn as (a: unknown) => unknown)(a) as never },
    devices.laptop14,
  );
  return r.failures.filter((f: string) => f.startsWith("bareCanvas"));
};

const table = <table><tbody><tr><td>Zeile</td></tr></tbody></table>;

describe("bareCanvas on the real DashboardShell", () => {
  it("fails a table that is a direct child of the shell body", async () => {
    expect(await bareFailures(table)).toHaveLength(1);
  });
  it("passes the same table inside SectionCard; title, subtitle, band and count are never flagged", async () => {
    expect(await bareFailures(<SectionCard title="Status">{table}<ul><li>x</li></ul><p>t</p></SectionCard>)).toEqual([]);
  });
});
