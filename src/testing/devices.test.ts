import { describe, expect, it } from "vitest";
// through the package's own export, as a consumer imports it
import { devices, laptop14Window, playwrightProjects, widthSweep, type DeviceName } from "design-baseline/testing/devices";

describe("devices", () => {
  it("pins the four devices (STYLE.md 'The devices')", () => {
    expect(devices).toEqual({
      desk27: { viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
      laptop14: { viewport: { width: 1512, height: 982 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false },
      tablet: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
      phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
    });
  });

  it("ships one Playwright project per device", () => {
    const names: DeviceName[] = playwrightProjects.map((p) => p.name);
    expect(names).toEqual(["desk27", "laptop14", "tablet", "phone"]);
    for (const p of playwrightProjects) expect(p.use).toBe(devices[p.name]);
  });

  it("pins the real-window sweep outside the device set", () => {
    const win = { deviceScaleFactor: 2, isMobile: false, hasTouch: false };
    expect(laptop14Window).toEqual({ viewport: { width: 1133, height: 739 }, ...win });
    expect(widthSweep).toEqual([1024, 1133, 1280].map((width) => ({ viewport: { width, height: 739 }, ...win })));
    expect(Object.keys(devices)).toEqual(["desk27", "laptop14", "tablet", "phone"]);
  });
});
