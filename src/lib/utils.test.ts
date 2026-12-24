import { expect, it } from "vitest";
import { cn } from "./utils";

it("treats rounded-surface as a radius, so a later rounded-* replaces it", () => {
  expect(cn("rounded-surface border", "rounded-none")).toBe("border rounded-none");
  expect(cn("rounded-lg", "rounded-surface")).toBe("rounded-surface");
});
