import * as React from "react";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { useLabels } from "../../lib/labels";

/** One action-bar button. `type: "submit"` + `form` submits a form in the body. */
export interface PhoneAction {
  label: string;
  onClick?: () => void;
  type?: React.ButtonHTMLAttributes<HTMLButtonElement>["type"];
  form?: string;
  /** Shows a spinner and disables the button; the bar stays in place. */
  pending?: boolean;
  disabled?: boolean;
}

export interface PhoneFrameActions {
  primary: PhoneAction;
  /** At most one secondary action. */
  secondary?: PhoneAction;
  /** An action's error, shown inline above the bar (the bar never disappears). */
  error?: React.ReactNode;
  /** Content pinned in the bar above the buttons (a thread's composer field). */
  lead?: React.ReactNode;
}

/**
 * The line above the title: who this screen is from, plus small actions that
 * belong to the session, not to the page (switch person, sign out). It is part
 * of the header surface, so a consumer needs no band of its own over the frame.
 */
export interface PhoneHeaderLine {
  name: string;
  /** Text buttons at the end of the line. At most two fit a phone. */
  actions?: readonly { label: string; onClick: () => void }[];
}

export interface PhoneFrameProps {
  title: React.ReactNode;
  /** Name and session actions above the title. Scrolls away; the title row stays. */
  line?: PhoneHeaderLine;
  /** Content under the title on the same header surface; scrolls away. Chosen by the archetype. */
  band?: React.ReactNode;
  /** Someone waits for the user's decision here: the header reads the attention role. Chosen by the archetype. */
  attention?: boolean;
  /** Back control, left of the title. The consumer routes (`navigate(-1)`, `router.back()`). */
  back?: { onBack: () => void; label?: string };
  /** Icon buttons right of the title, pinned in the sticky header (a bell, a messages popover). */
  headerActions?: React.ReactNode;
  /** The sticky bottom action bar: one primary, at most one secondary. */
  actions?: PhoneFrameActions;
  /**
   * `"scroll"` (default): the page scrolls under the sticky header, above the
   * pinned action bar. `"owned"`: the frame fills the viewport above the nav and
   * the page never scrolls; the body owns its space (a full-viewport card
   * queue). Chosen by the archetype, never by the page.
   */
  viewport?: "scroll" | "owned";
  /**
   * From `md` up: `"page"` (default) lets the content use the whole centred
   * column (1040px), `"form"` keeps it to one reading column of 640px at the
   * same left edge. No effect below `md`. Chosen by the archetype.
   */
  column?: "page" | "form";
  children: React.ReactNode;
}

/** From `md` up the content sits in one centred column of 1040px; fills and lines still span the window. */
export const PHONE_COLUMN = "md:px-[max(1rem,calc((100%-65rem)/2))]";
/** The same left edge, at most 640px wide. */
const FORM_COLUMN = "md:pl-[max(1rem,calc((100%-65rem)/2))] md:pr-[max(1rem,calc(100%-40rem-max(1rem,(100%-65rem)/2)))]";

const ROLES = ["background", "foreground", "primary", "primary-foreground", "muted-foreground", "muted", "accent", "accent-foreground", "secondary", "secondary-foreground", "border", "input", "ring"] as const;

/**
 * The header surface's ink. The outer element keeps the page's roles, the
 * inner one re-reads each as `var(<header role>, <page's role>)`, so a project
 * that sets no role gets exactly the page's own look. A step such as
 * `var(--brand-header-foreground) / 0.85` is invalid while the role is unset,
 * which is what makes its fallback apply.
 */
export function headerInk(fill: string, ink: string): { keep: React.CSSProperties; turn: React.CSSProperties } {
  const page = (role: string) => `var(--page-${role})`;
  const inkOr = (role: string) => `var(${ink}, ${page(role)})`;
  return {
    keep: {
      ...Object.fromEntries(ROLES.map((r) => [`--page-${r}`, `var(--${r})`])),
      "--ink-text": `var(${ink}) / 0.85`,
      "--ink-line": `var(${ink}) / 0.7`,
      "--ink-soft": `var(${ink}) / 0.15`,
    } as React.CSSProperties,
    turn: {
      "--background": `var(${fill}, ${page("background")})`,
      "--foreground": inkOr("foreground"),
      "--primary": inkOr("primary"),
      "--primary-foreground": `var(${fill}, ${page("primary-foreground")})`,
      "--muted-foreground": `var(--ink-text, ${page("muted-foreground")})`,
      "--muted": `var(--ink-soft, ${page("muted")})`,
      "--accent": `var(--ink-soft, ${page("accent")})`,
      "--accent-foreground": inkOr("accent-foreground"),
      "--secondary": `var(--ink-soft, ${page("secondary")})`,
      "--secondary-foreground": inkOr("secondary-foreground"),
      "--border": `var(--ink-line, ${page("border")})`,
      "--input": `var(--ink-line, ${page("input")})`,
      "--ring": inkOr("ring"),
      // ProgressPath's current step: a disc in the ink with the marker on it.
      "--path-disc": `hsl(${inkOr("background")})`,
      "--path-dot": "hsl(var(--marker, var(--page-primary)))",
      "--path-surface": `hsl(var(${fill}, ${page("background")}))`,
    } as React.CSSProperties,
  };
}
const HEADER = headerInk("--brand-header", "--brand-header-foreground");
const DECISION = headerInk("--attention", "--attention-foreground");

/** One block of the header surface. `end` closes the surface: its lower edge and corners. */
function HeaderBlock({ attention, end, className, children }: { attention?: boolean; end: boolean; className?: string; children: React.ReactNode }) {
  const { keep, turn } = attention ? DECISION : HEADER;
  const corners = end && "rounded-b-[var(--brand-header-radius,0px)]";
  return (
    // The shadow carries the fill up under the device's status bar.
    <div style={keep} className={cn(attention ? "bg-[hsl(var(--attention,var(--background)))]" : "bg-[hsl(var(--brand-header,var(--background)))]", corners, attention ? "shadow-[0_calc(env(safe-area-inset-top)*-1)_0_0_hsl(var(--attention,var(--background)))]" : "shadow-[0_calc(env(safe-area-inset-top)*-1)_0_0_hsl(var(--brand-header,var(--background)))]")}>
      <div
        style={turn}
        className={cn(
          "text-foreground",
          attention ? "bg-attention" : "bg-background",
          end && "border-b",
          // A filled surface needs no line under it: the edge takes the fill.
          end && (attention ? "border-attention-border" : "border-[hsl(var(--brand-header,var(--page-border)))]"),
          corners,
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

function ActionButton({ action, variant }: { action: PhoneAction; variant: "default" | "outline" }) {
  return (
    <Button
      type={action.type ?? "button"}
      form={action.form}
      variant={variant}
      size="lg"
      className="flex-1 px-4 md:min-w-40 md:flex-none"
      onClick={action.onClick}
      disabled={action.disabled || action.pending}
      aria-busy={action.pending || undefined}
    >
      {action.pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {action.label}
    </Button>
  );
}

/**
 * The phone surface's per-page frame (ADR-0019), the twin of `PageFrame`.
 * Rendered only by `kind: "phone-page"` archetypes inside `PhoneShell`; a page
 * never imports it (RULES.md rule 12).
 */
export function PhoneFrame({ title, line, band, attention, back, headerActions, actions, viewport = "scroll", column = "page", children }: PhoneFrameProps) {
  const L = useLabels();
  const owned = viewport === "owned";
  return (
    <div
      data-slot="phone-frame"
      data-viewport={viewport}
      className={cn(
        "flex flex-col",
        owned
          ? "h-[calc(100dvh-var(--phone-nav-top,0px)-var(--phone-nav-h,0px)-env(safe-area-inset-top))] overflow-hidden"
          : "flex-1",
      )}
    >
      {line && (
        <div data-slot="phone-frame-line" className="relative z-40">
          <HeaderBlock attention={attention} end={false} className={cn("flex min-h-11 items-center gap-2 px-4", PHONE_COLUMN)}>
            <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{line.name}</p>
            {line.actions?.map((a) => (
              <Button key={a.label} type="button" variant="link" onClick={a.onClick} className="shrink-0 px-1 font-normal underline">
                {a.label}
              </Button>
            ))}
          </HeaderBlock>
        </div>
      )}
      <header
        data-slot="phone-frame-header"
        data-attention={attention || undefined}
        className={cn("z-30", !owned && "sticky top-[calc(env(safe-area-inset-top)+var(--phone-nav-top,0px))]")}
      >
        <HeaderBlock attention={attention} end className="flex min-h-14 items-center gap-1 px-2 md:px-[max(0.5rem,calc((100%-66rem)/2))]">
          {back && (
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              onClick={back.onBack}
              aria-label={back.label ?? L.back}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <h1 className={cn("min-w-0 flex-1 truncate font-display text-lg font-semibold tracking-tight", !back && "px-2")}>
            {title}
          </h1>
          {headerActions != null && (
            <div data-slot="phone-frame-header-actions" className="flex shrink-0 items-center gap-1">
              {headerActions}
            </div>
          )}
        </HeaderBlock>
      </header>
      {band != null && (
        // Tucked under the title row's corners, so both read as one surface.
        <div data-slot="phone-frame-band" className="-mt-[var(--brand-header-radius,0px)]">
          <HeaderBlock
            attention={attention}
            end
            className={cn("border-b-0 px-4 pb-[calc(0.75rem+var(--brand-header-radius,0px)/4)] pt-[calc(1rem+var(--brand-header-radius,0px)/2)]", PHONE_COLUMN)}
          >
            {band}
          </HeaderBlock>
        </div>
      )}
      <div
        data-slot="phone-frame-body"
        className={cn("flex-1 p-4", column === "form" ? FORM_COLUMN : PHONE_COLUMN, band != null && "pt-[calc(var(--brand-header-radius,0px)*0.6)]", !actions && "pb-[calc(1rem+var(--phone-edge,0px))]", owned && "min-h-0 overflow-hidden")}
      >
        {children}
      </div>
      {actions && (
        <div
          data-slot="phone-frame-action-bar"
          className={cn(
            "z-30 border-t border-border bg-background px-4 pb-[calc(0.75rem+var(--phone-edge,0px))] pt-3",
            FORM_COLUMN,
            !owned && "sticky bottom-[var(--phone-nav-h,0px)]",
          )}
        >
          {actions.error && (
            <div role="alert" className="mb-2 text-sm text-status-danger-fg">
              {actions.error}
            </div>
          )}
          {actions.lead && <div className="mb-2">{actions.lead}</div>}
          <div className="flex gap-3">
            {actions.secondary && <ActionButton action={actions.secondary} variant="outline" />}
            <ActionButton action={actions.primary} variant="default" />
          </div>
        </div>
      )}
    </div>
  );
}
