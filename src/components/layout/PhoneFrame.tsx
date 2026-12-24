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

export interface PhoneFrameProps {
  title: React.ReactNode;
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
  children: React.ReactNode;
}

function ActionButton({ action, variant }: { action: PhoneAction; variant: "default" | "outline" }) {
  return (
    <Button
      type={action.type ?? "button"}
      form={action.form}
      variant={variant}
      size="lg"
      className="flex-1 px-4"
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
export function PhoneFrame({ title, back, headerActions, actions, viewport = "scroll", children }: PhoneFrameProps) {
  const L = useLabels();
  const owned = viewport === "owned";
  return (
    <div
      data-slot="phone-frame"
      data-viewport={viewport}
      className={cn(
        "flex flex-col",
        owned
          ? "h-[calc(100dvh-var(--phone-nav-h,0px)-env(safe-area-inset-top))] overflow-hidden"
          : "flex-1",
      )}
    >
      <header
        data-slot="phone-frame-header"
        className={cn(
          "z-30 flex min-h-14 items-center gap-1 border-b border-border bg-background px-2",
          !owned && "sticky top-[env(safe-area-inset-top)]",
        )}
      >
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
      </header>
      <div data-slot="phone-frame-body" className={cn("flex-1 p-4", owned && "min-h-0 overflow-hidden")}>
        {children}
      </div>
      {actions && (
        <div
          data-slot="phone-frame-action-bar"
          className={cn(
            "z-30 border-t border-border bg-background px-4 py-3",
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
