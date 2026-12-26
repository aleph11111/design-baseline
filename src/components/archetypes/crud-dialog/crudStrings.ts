// The discard prompt of the J (crud-dialog) archetype. The constant and `confirmDiscard` are
// English presets; inside a component use `useConfirmDiscard`, which follows the label preset.

import { labelsEn, useLabels } from "../../../lib/labels";

/** English preset; pass `useLabels().discardPrompt` to `confirmDiscard` for a localized prompt. */
export const CRUD_DISCARD_PROMPT = labelsEn.discardPrompt;

/**
 * Provider-aware `confirmDiscard`: the default prompt is the active
 * `BaselineLabelsProvider`'s `discardPrompt`. Use it as `onConfirmDiscard`.
 */
export function useConfirmDiscard(): (message?: string) => boolean {
  const { discardPrompt } = useLabels();
  return (message = discardPrompt) => window.confirm(message);
}

/**
 * Shared onConfirmDiscard implementation for useCrudDialogMode and
 * useCrudDialogController. window.confirm is the simplest discard guard;
 * production consumers may replace it with a shadcn <AlertDialog> flow.
 * Pass `message` to localize the prompt without redefining the function.
 */
export function confirmDiscard(message: string = CRUD_DISCARD_PROMPT): boolean {
  return window.confirm(message);
}
