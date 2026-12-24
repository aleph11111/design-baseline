// @vitest-environment node
//
// ADR-0007 §8: the chart palette is fixed by wiring. chart-1 follows the brand
// accent; chart-2..6 read the donor's `--db-chart-*` in both themes, and nothing
// in the layer reads a brand `--chart-*`, so a brand-file declaration is dead.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layer = readFileSync(new URL("./tokens.layer.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const block = (selector: string) => layer.match(new RegExp(`^${selector} \\{([^}]*)\\}`, "m"))?.[1] ?? "";

describe("tokens.layer.css chart palette", () => {
  it("wires chart-1 to --primary and chart-2..6 to --db-chart-*", () => {
    expect(layer).toContain("--color-chart-1: hsl(var(--primary));");
    for (let n = 2; n <= 6; n++) expect(layer).toContain(`--color-chart-${n}: var(--db-chart-${n});`);
  });

  it("declares --db-chart-2..6 for both themes", () => {
    for (const selector of [":root", "\\.dark"]) {
      for (let n = 2; n <= 6; n++) expect(block(selector)).toMatch(new RegExp(`--db-chart-${n}:\\s*hsl\\(`));
    }
  });

  it("never reads a brand --chart-* variable", () => {
    expect(layer).not.toMatch(/var\(--chart-/);
  });
});

// ADR-0020 §1: a project that sets no optional role sees today's look, in both
// themes. The layer reads each role with a fallback and never declares one.
describe("tokens.layer.css optional brand roles", () => {
  const MIX = (step: number) => `color-mix(in oklab, hsl(var(--background)), hsl(var(--foreground)) ${step}%)`;

  it("falls back to today's canvas in both themes", () => {
    expect(block(":root")).toContain(`--db-surface-canvas: var(--brand-canvas, ${MIX(3)});`);
    expect(block("\\.dark")).toContain(`--db-surface-canvas: var(--brand-canvas, ${MIX(4)});`);
  });

  it.each([
    ["--color-surface-page", "var(--brand-canvas, hsl(var(--background)))"],
    ["--color-sidebar", "var(--brand-chrome, var(--db-surface-sunken))"],
    ["--color-sidebar-muted-foreground", "hsl(var(--sidebar-muted-foreground, var(--muted-foreground)))"],
    ["--color-sidebar-primary", "hsl(var(--sidebar-marker, var(--primary)))"],
    ["--color-sidebar-ring", "hsl(var(--sidebar-marker, var(--primary)))"],
    ["--color-attention", "hsl(var(--attention, var(--primary) / 0.05))"],
    ["--color-attention-border", "hsl(var(--attention, var(--primary) / 0.4))"],
    ["--color-attention-foreground", "hsl(var(--attention-foreground, var(--card-foreground)))"],
    ["--color-marker", "hsl(var(--marker, var(--primary)))"],
    ["--radius-surface", "var(--radius)"],
    ["--font-display", "var(--font-sans)"],
  ])("%s falls back to today's value", (role, value) => {
    expect(layer).toContain(`${role}: ${value};`);
  });

  it("never reads a role without a fallback and never declares one", () => {
    const role = "--(?:brand-[a-z-]+|attention|attention-foreground|marker|sidebar-marker|sidebar-muted-foreground)";
    expect(layer).not.toMatch(new RegExp(`var\\(${role}\\)`));
    expect(layer).not.toMatch(new RegExp(`^\\s*${role}:`, "m"));
  });

  // `inline` would compile `rounded-surface` to `var(--radius)` and ignore the
  // brand file's `--radius-surface`.
  it("keeps the two theme-key roles out of the inline theme block", () => {
    const inline = layer.match(/@theme inline static \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(inline).not.toBe("");
    expect(inline).not.toMatch(/--radius-surface|--font-display/);
  });
});
