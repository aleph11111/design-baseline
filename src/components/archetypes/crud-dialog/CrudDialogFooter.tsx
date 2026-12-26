"use client";
import * as React from "react";
import { ActionFooterBar, type ActionFooterBarProps } from "../shared/ActionFooterBar";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type CrudDialogFooterProps = Pick<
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
  | "destructiveDisabled"
  | "overflowMenu"
>;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * CrudDialogFooter — mode-aware footer for J (crud-dialog) dialogs.
 *
 * Layout:
 *   [destructive (left)] ... [overflowMenu] [secondary] [primary]
 *
 * Mode mapping (consumer is responsible for passing the right labels):
 *
 *   View mode:
 *     destructiveLabel="Delete" (disabled) | secondary="Close" primary="Edit"
 *
 *   Edit mode:
 *     destructiveLabel="Delete" (enabled) | secondary="Cancel" primary="Save"
 *
 *   Create mode:
 *     (no destructive)                    | secondary="Cancel" primary="Create"
 *
 * When isSubmitting=true, the primary button shows a spinner + "Saving…" /
 * "Creating…" text derived from primaryLabel (appends "…") and is disabled.
 * The derivation is English-only; pass `submittingLabel` explicitly for
 * non-English UIs.
 *
 * The consumer is responsible for opening a <ConfirmationDialog> or
 * <AlertDialog> before calling the delete mutation — onDestructive should
 * trigger that confirm flow, not the mutation directly.
 */
export function CrudDialogFooter(props: CrudDialogFooterProps): React.ReactElement {
  // Thin wrapper over the shared ActionFooterBar core: J's distinct surface is
  // just the bordered `px-6 py-4` container. Destructive gating is the plain
  // "label + handler present" check (no mode), and a delete in flight leaves
  // the secondary/primary actions enabled — so `disableActionsWhileDeleting`
  // stays off. The core renders destructive and secondary as `type="button"`
  // (safe whether or not the dialog wraps a <form>); the primary only
  // submits a native form when it is `type="submit"`, which it is only when
  // no `onPrimary` is passed — and a dialog primary is always wired to one.
  return <ActionFooterBar {...props} className="border-t px-6 py-4 shrink-0" />;
}

CrudDialogFooter.displayName = "CrudDialogFooter";
