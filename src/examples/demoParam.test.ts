import { expect, test } from "vitest";
import { demoParam } from "./demoParam";

test("demoParam reads the hash query only", () => {
  window.location.hash = "#/phone/x?state=steps&brand=clinic";
  expect(demoParam("state")).toBe("steps");
  expect(demoParam("brand")).toBe("clinic");
  expect(demoParam("variant")).toBeUndefined();
  window.location.hash = "#/phone/x";
  expect(demoParam("state")).toBeUndefined();
  window.location.hash = "";
});
