"use client";
import * as React from "react";
import { PhoneFrame, type PhoneAction, type PhoneFrameProps } from "../../layout/PhoneFrame";
import { useLabels } from "../../../lib/labels";
import { ListStateView, type ListStateViewProps } from "../shared/ListStateView";
import { resolveSubmittingLabel } from "../shared/submittingLabel";

/**
 * `"entry"`: the user enters or edits data. `"decision"`: submitting records
 * the user's choice between offered options, and someone waits for it.
 */
export type PhoneTaskKind = "entry" | "decision";

export interface PhoneTaskFormProps {
  /** The task, as the header title ("New lot", "Check box"). */
  title: React.ReactNode;
  /** What kind of task this is; default `"entry"`. A decision's header asks for attention. */
  task?: PhoneTaskKind;
  /** Name and session actions above the title. Scrolls away. */
  line?: PhoneFrameProps["line"];
  /** Back control in the header. The consumer routes (`navigate(-1)`, `router.back()`). */
  back?: { onBack: () => void; label?: string };
  /** Native form submit. Call `event.preventDefault()` and run the mutation. */
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  /** The primary action, pinned in the action bar; it submits the form. */
  submit: {
    label: string;
    /** In-flight: the button shows a spinner and the pending label, and stays in the bar. */
    pending?: boolean;
    /** Label while pending. Default derives from `label` in English ("Save" → "Saving…"); pass it in any other language. */
    pendingLabel?: string;
    disabled?: boolean;
  };
  /** At most one secondary action beside the primary (cancel, skip). */
  secondary?: PhoneAction;
  /**
   * The submit's error, shown inline above the action bar. The bar never
   * disappears on error; clear it when the user edits or resubmits.
   */
  error?: React.ReactNode;
  /**
   * The form's own load state (an edit form fetching its record, a task whose
   * input is missing). `"loading"` / `"error"` / `"empty"` replace the fields
   * with the shared state view; the action bar stays, its primary disabled.
   * Omit (or `phase: "content"`) for a form with nothing to load.
   */
  state?: Omit<ListStateViewProps, "className">;
  /** The fields, one column, in reading order. */
  children: React.ReactNode;
}

/**
 * Phone archetype `phone-task-form` (ADR-0019): a single-column form whose
 * primary action is pinned in the phone frame's sticky action bar, above the
 * bottom nav. Submit shows pending on the button; a submit error renders
 * inline above the bar. Render it as the one shell of a phone-surface page.
 */
export function PhoneTaskForm({ title, task = "entry", line, back, onSubmit, submit, secondary, error, state, children }: PhoneTaskFormProps) {
  const L = useLabels();
  const formId = React.useId();
  const loaded = !state || state.phase === "content";
  return (
    <PhoneFrame
      title={title}
      line={line}
      attention={task === "decision"}
      column="form"
      back={back}
      actions={{
        primary: {
          label: submit.pending ? resolveSubmittingLabel(submit.label, submit.pendingLabel, L.saving) : submit.label,
          type: "submit",
          form: formId,
          pending: submit.pending,
          disabled: submit.disabled || !loaded,
        },
        secondary,
        error,
      }}
    >
      {loaded ? (
        <form id={formId} data-slot="phone-task-form" onSubmit={onSubmit} className="flex flex-col gap-4">
          {children}
        </form>
      ) : (
        <ListStateView {...state} />
      )}
    </PhoneFrame>
  );
}
