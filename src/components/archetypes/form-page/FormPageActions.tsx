"use client";
import * as React from "react";
import { ActionFooterBar, type ActionFooterBarProps } from "../shared/ActionFooterBar";
import { cn } from "../../../lib/utils";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type FormPageMode = "create" | "edit";

export type FormPageActionsProps = Pick<
  ActionFooterBarProps,
  | "primaryLabel"
  | "onPrimary"
  | "primaryDisabled"
  | "isSubmitting"
  | "submittingLabel"
  | "isDeleting"
  | "secondaryLabel"
  | "onSecondary"
  | "destructiveLabel"
  | "onDestructive"
  | "overflowMenu"
  | "className"
> & {
  /**
   * Mode determines which buttons are visible. In "create" mode the
   * destructive (Delete) button is hidden regardless of `canDelete`.
   */
  mode: FormPageMode;

  /**
   * Hide the destructive button entirely (e.g. for read-only users). Defaults
   * to `true`. The Delete button is still hidden in create mode regardless.
   */
  canDelete?: boolean;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * FormPageActions — mode-aware footer for B (form-page) dialogs.
 *
 * Layout:
 *   [destructive (left)] ... [overflowMenu] [secondary] [primary]
 *
 * Mode mapping:
 *
 *   Create:
 *     (no destructive)  | secondary="Cancel" primary="Create"
 *
 *   Edit:
 *     Delete (if canDelete)  | secondary="Cancel" primary="Save"
 *
 * When isSubmitting=true, the primary button shows a spinner + "Saving…" /
 * "Creating…" text derived from primaryLabel (appends "…") and is disabled.
 * The derivation is English-only; pass `submittingLabel` explicitly for
 * non-English UIs.
 *
 * The destructive button calls `onDestructive` directly. Consumers must
 * wrap their delete mutation in a confirm flow (shadcn <AlertDialog>
 * recommended) before invoking it — the primitive does not provide one.
 */
export function FormPageActions({
  mode,
  canDelete = true,
  className,
  ...bar
}: FormPageActionsProps): React.ReactElement {
  // Thin wrapper over the shared ActionFooterBar core. B's distinct surface:
  // the sticky-on-mobile container, `mode`/`canDelete` gating of the
  // destructive button, and freezing every action while a delete is in
  // flight — hence `disableActionsWhileDeleting`. Omitting `onPrimary` keeps
  // the primary `type="submit"` so it submits the surrounding native <form>.
  return (
    <ActionFooterBar
      {...bar}
      // Bleed = the surface padding, published by the surface as --form-inset
      // (unset on the stack canvas: no bleed, 0.75rem side padding like Td's next-step bar).
      // Sticky-on-mobile is unconditional: form-page.md L11 states the
      // primitive "handles this automatically" (:284) and L359 states it as the
      // primitive's behaviour, not a per-form choice — so there is no flag to
      // contradict the contract with.
      className={cn(
        "pt-2",
        "sticky bottom-0 -mx-[var(--form-inset,0px)] border-t bg-background/95 px-[var(--form-inset,0.75rem)] py-3 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none",
        className,
      )}
      showDestructive={mode === "edit" && canDelete}
      disableActionsWhileDeleting
    />
  );
}

FormPageActions.displayName = "FormPageActions";
