export interface Device {
  readonly viewport: { readonly width: number; readonly height: number };
  readonly deviceScaleFactor: number;
  readonly isMobile: boolean;
  readonly hasTouch: boolean;
}
export type DeviceName = "desk27" | "laptop14" | "tablet" | "phone";
export declare const desk27: Device;
export declare const laptop14: Device;
export declare const tablet: Device;
export declare const phone: Device;
export declare const laptop14Window: Device;
export declare const widthSweep: ReadonlyArray<Device>;
export declare const devices: Readonly<Record<DeviceName, Device>>;
export declare const playwrightProjects: ReadonlyArray<{ readonly name: DeviceName; readonly use: Device }>;
