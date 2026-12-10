// @vitest-environment node
// Every package.json `bin` target must be tracked as 100755: consumers install from a git
// tag, where the extracted file keeps its git mode, so 100644 breaks `npx <bin>`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));

describe("package.json bin targets", () => {
  for (const [name, target] of Object.entries(pkg.bin)) {
    it(`${name} (${target}) is tracked as 100755`, () => {
      const out = execFileSync("git", ["ls-files", "-s", target], { encoding: "utf8" });
      expect(out.split(" ")[0]).toBe("100755");
    });
  }
});
