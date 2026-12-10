/**
 * phone-launcher demo — the phone home: header actions (a bell and a messages
 * popover) above a 2-column grid of tiles. Link tiles navigate through
 * `renderLink` (here a plain anchor to another gallery phone route); sheet
 * tiles open a bottom sheet the page owns. The "Demo state" control below the
 * frame switches the tiles, loading, empty and error planes (also reachable
 * as `#/phone/phone-launcher?state=loading|empty|error`).
 */
import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { Bell, Boxes, FileText, MessageSquare, PackagePlus, ScanLine, Search, Truck } from "lucide-react";
import { PhoneLauncher, type PhoneLauncherTile } from "@/components/archetypes/phone-launcher";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const STATES = ["tiles", "loading", "empty", "error"] as const;
type DemoState = (typeof STATES)[number];

function HeaderPopover({ icon: Icon, label, lines }: { icon: typeof Bell; label: string; lines: string[] }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon-lg" aria-label={label}>
          <Icon className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <p className="mb-2 text-sm font-semibold">{label}</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export function PhoneLauncherDemo(): React.ReactElement {
  const [params] = useSearchParams();
  const initial = STATES.find((s) => s === params.get("state")) ?? "tiles";
  const [state, setState] = React.useState<DemoState>(initial);
  const [sheet, setSheet] = React.useState<string | null>(null);

  const tiles: PhoneLauncherTile[] = [
    { id: "find", icon: Search, title: "Find item", description: "Look up an item by number or name", action: { href: "#/phone/phone-frame" } },
    { id: "scan", icon: ScanLine, title: "Scan box", description: "Open a storage box by its code", action: { onOpen: () => setSheet("Scan box") } },
    { id: "new-lot", icon: PackagePlus, title: "New lot", description: "Record an incoming lot", action: { href: "#/phone/phone-frame" } },
    { id: "boxes", icon: Boxes, title: "Boxes", description: "Check what a box holds", action: { href: "#/phone/phone-frame" } },
    { id: "shipments", icon: Truck, title: "Shipments", description: "Today's outgoing parcels", action: { href: "#/phone/phone-frame" } },
    { id: "report", icon: FileText, title: "Monthly report", description: "Open the latest report as PDF", action: { onOpen: () => setSheet("Monthly report") } },
  ];

  return (
    <>
      <PhoneLauncher
        title="Home"
        headerActions={
          <>
            <HeaderPopover icon={Bell} label="Notifications" lines={["Lot 1042 was checked in", "Box A-3 is almost full"]} />
            <HeaderPopover icon={MessageSquare} label="Messages" lines={["Anna: parcel is ready", "Ben: report sent"]} />
          </>
        }
        tiles={state === "empty" ? [] : tiles}
        renderLink={(href, children) => <a href={href}>{children}</a>}
        isLoading={state === "loading"}
        error={state === "error" ? new Error("The home tiles could not be loaded.") : undefined}
        onRetry={() => setState("tiles")}
        emptyMessage="No tools are set up for you yet."
      />
      <div className="px-4 pb-4">
        <SegmentedControl
          aria-label="Demo state"
          value={state}
          onValueChange={setState}
          options={[
            { value: "tiles", label: "Tiles" },
            { value: "loading", label: "Load" },
            { value: "empty", label: "Empty" },
            { value: "error", label: "Error" },
          ]}
        />
      </div>
      <Sheet open={sheet !== null} onOpenChange={(open) => !open && setSheet(null)}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{sheet}</SheetTitle>
            <SheetDescription>A sheet tile opens this sheet instead of navigating.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </>
  );
}
