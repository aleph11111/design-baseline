import * as React from "react";
import { LogOut, Users } from "lucide-react";
import { PhoneStatusOverviewShell, type PhoneStatusCard } from "@/components/archetypes/phone-status-overview";
import { Button } from "@/components/ui/button";

/**
 * phone-status-overview demo: a patient portal home. Progress header, a
 * next-appointment card whose long note clamps above its two actions, an
 * accented decision card with one CTA, a free-body card (a compact dental
 * arch) and a closing info card, so the stack scrolls under the pinned header
 * actions (switch person, sign out). Every documented state loads from the
 * hash: `#/phone/phone-status-overview` (content), `?state=loading`,
 * `?state=empty`, `?state=error`, `?state=links` (an `href` action as a link), `?state=steps` (the line above the title and the real steps as a path). Actions only report the tap; the consumer routes.
 */

type DemoState = "content" | "steps" | "loading" | "empty" | "error" | "links";

function stateFromHash(): DemoState {
  const h = window.location.hash;
  return h.includes("state=loading") ? "loading" : h.includes("state=empty") ? "empty" : h.includes("state=error") ? "error" : h.includes("state=links") ? "links" : h.includes("state=steps") ? "steps" : "content";
}

const STEPS = Array.from({ length: 10 }, (_, i) => ({ state: i < 4 ? "done" : i === 4 ? "current" : "open" }) as const);

const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const TREATED = new Set([16, 26]);
const PLANNED = new Set([14]);

function DentalArch(): React.ReactElement {
  return (
    <div role="img" aria-label="Upper jaw: teeth 16 and 26 treated, tooth 14 planned" className="space-y-2">
      <div className="grid grid-cols-8 gap-1">
        {UPPER.map((t) => (
          <div
            key={t}
            className={
              "flex h-8 items-center justify-center rounded text-[11px] tabular-nums " +
              (TREATED.has(t) ? "bg-primary text-primary-foreground" : PLANNED.has(t) ? "border border-primary text-primary" : "bg-muted text-muted-foreground")
            }
          >
            {t}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Filled: treated · Outlined: planned</p>
    </div>
  );
}

export function PhoneStatusOverviewDemo(): React.ReactElement {
  const state = stateFromHash();
  const [tapped, setTapped] = React.useState<string | null>(null);
  const tap = (what: string) => () => setTapped(what);
  const cards: PhoneStatusCard[] =
    state === "empty"
      ? []
      : [
          {
            id: "appointment",
            title: "Next appointment",
            note:
              "Tuesday 14 January, 09:30 with Dr. Weber, room 2. Please bring your new X-ray and the signed consent form, arrive ten minutes early for the check-in, and do not eat for two hours before the treatment because local anaesthesia is planned for the upper left molar.",
            actions: [
              { label: "Details", onClick: tap("details") },
              { label: "Reschedule", onClick: tap("reschedule") },
            ],
          },
          {
            id: "crown",
            accent: true,
            title: "Choose your crown material",
            note: "Ceramic matches your other teeth; zirconia lasts longer. Your practice needs your choice before the next appointment.",
            action: { label: "Decide now", onClick: tap("decide") },
          },
          { id: "teeth", title: "Your teeth", children: <DentalArch /> },
          {
            id: "costs",
            title: "Cost plan",
            note: "Approved by your insurer on 2 December. Your share: € 412,00.",
            actions: [{ label: "Open cost plan", onClick: tap("costs") }],
          },
          ...(state === "links"
            ? [
                {
                  id: "links",
                  title: "Documents",
                  note: "Actions that navigate are real links next to a button action.",
                  actions: [
                    { label: "Consent form", href: "#/phone/phone-status-overview?state=links" },
                    { label: "Reminder", onClick: tap("reminder") },
                  ],
                } as PhoneStatusCard,
              ]
            : []),
        ];
  return (
    <>
      <PhoneStatusOverviewShell
        title={state === "steps" ? "Hello Annika" : "My treatment"}
        line={
          state === "steps"
            ? {
                name: "Birch Lane Dental Practice",
                actions: [
                  { label: "Switch person", onClick: tap("switch") },
                  { label: "Sign out", onClick: tap("sign-out") },
                ],
              }
            : undefined
        }
        headerActions={
          state === "steps" ? undefined :
          <>
            <Button type="button" variant="ghost" size="icon-lg" aria-label="Switch person" onClick={tap("switch")}>
              <Users className="h-5 w-5" />
            </Button>
            <Button type="button" variant="ghost" size="icon-lg" aria-label="Sign out" onClick={tap("sign-out")}>
              <LogOut className="h-5 w-5" />
            </Button>
          </>
        }
        progress={state === "empty" ? undefined : state === "steps" ? { steps: STEPS, label: "4 of 10 steps", hint: "Next: remove the wisdom tooth, 29 December" } : { value: 60, label: "Phase 3 of 5: treatment", hint: "Next phase: aftercare, from February" }}
        cards={cards}
        isLoading={state === "loading"}
        error={state === "error" ? new Error("Your treatment status could not be loaded.") : undefined}
        onRetry={tap("retry")}
        emptyMessage="No treatment started yet."
      />
      {tapped && <p className="sr-only" role="status">Tapped: {tapped}</p>}
    </>
  );
}
