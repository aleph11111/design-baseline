"use client";
import * as React from "react";

/** One edited cell. `text` is what the user typed; the page parses it on save. */
export type CellChange = { rowId: string; columnKey: string; text: string };

export type CellDrafts = {
  /** The cell's text: the draft when there is one, else the stored value. */
  text: (rowId: string, columnKey: string) => string;
  /** The cell's stored value as text. */
  stored: (rowId: string, columnKey: string) => string;
  /** Why the draft cannot be saved, or undefined. */
  error: (rowId: string, columnKey: string) => string | undefined;
  isDirty: (rowId: string, columnKey: string) => boolean;
  /**
   * Change cells as one undoable step. Text equal to the stored value drops the draft.
   * `typing` marks a keystroke: keystrokes in a row in one cell share a step.
   */
  apply: (changes: CellChange[], options?: { typing?: boolean }) => void;
  undo: () => void;
  canUndo: boolean;
  /**
   * Drop these drafts (after they were saved), or all of them. Clears the undo history. A cell
   * whose text changed since keeps its draft: that newer text was not saved.
   */
  discard: (changes?: CellChange[]) => void;
  /** Every open change, also on rows a filter hides. */
  changes: CellChange[];
  invalidCount: number;
  /** Goes up by one with every apply, undo and discard. */
  revision: number;
};

type Draft = ReadonlyMap<string, CellChange>;
type State = { draft: Draft; past: Draft[]; typing: string | null; revision: number };

const EMPTY: State = { draft: new Map(), past: [], typing: null, revision: 0 };
const MAX_UNDO = 100;
const keyOf = (rowId: string, columnKey: string) => JSON.stringify([rowId, columnKey]);

/**
 * The edits of an editable table before they are saved. Held outside the shell so page-level bulk
 * actions ("+5 %") write to the same drafts, and the same undo, as typing and pasting do.
 */
export function useCellDrafts({
  stored,
  validate,
}: {
  /** The stored value of a cell as text, for any row — also one a filter hides. */
  stored: (rowId: string, columnKey: string) => string;
  /** A message when the text cannot be saved. Called for drafts only. */
  validate?: (change: CellChange) => string | undefined;
}): CellDrafts {
  const [{ draft, past, revision }, setState] = React.useState<State>(EMPTY);

  const apply: CellDrafts["apply"] = (changes, { typing = false } = {}) => {
    if (changes.length === 0) return;
    setState((prev) => {
      const next = new Map(prev.draft);
      for (const change of changes) {
        const key = keyOf(change.rowId, change.columnKey);
        if (change.text === stored(change.rowId, change.columnKey)) next.delete(key);
        else next.set(key, change);
      }
      const only = typing && changes.length === 1 ? keyOf(changes[0]!.rowId, changes[0]!.columnKey) : null;
      const sameCell = only !== null && only === prev.typing;
      return {
        draft: next,
        past: sameCell ? prev.past : [...prev.past, prev.draft].slice(-MAX_UNDO),
        typing: only,
        revision: prev.revision + 1,
      };
    });
  };

  const undo = () =>
    setState((prev) =>
      prev.past.length === 0
        ? prev
        : {
            draft: prev.past[prev.past.length - 1]!,
            past: prev.past.slice(0, -1),
            typing: null,
            revision: prev.revision + 1,
          },
    );

  const discard: CellDrafts["discard"] = (changes) =>
    setState((prev) => {
      const revision = prev.revision + 1;
      if (!changes) return { ...EMPTY, revision };
      const next = new Map(prev.draft);
      for (const c of changes) {
        const key = keyOf(c.rowId, c.columnKey);
        if (next.get(key)?.text === c.text) next.delete(key);
      }
      return { draft: next, past: [], typing: null, revision };
    });

  // A refetch can bring the stored value up to a draft; that cell is no longer a change.
  const changes = [...draft.values()].filter((c) => c.text !== stored(c.rowId, c.columnKey));
  const find = (rowId: string, columnKey: string) => draft.get(keyOf(rowId, columnKey));

  return {
    stored,
    text: (rowId, columnKey) => find(rowId, columnKey)?.text ?? stored(rowId, columnKey),
    error: (rowId, columnKey) => {
      const change = find(rowId, columnKey);
      return change && validate?.(change);
    },
    isDirty: (rowId, columnKey) => {
      const change = find(rowId, columnKey);
      return change !== undefined && change.text !== stored(rowId, columnKey);
    },
    apply,
    undo,
    canUndo: past.length > 0,
    discard,
    changes,
    invalidCount: validate ? changes.filter((c) => validate(c) !== undefined).length : 0,
    revision,
  };
}

/** Clipboard text as rows of cells: what a spreadsheet copies (tabs and line breaks). */
export function parseClipboardGrid(text: string): string[][] {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => line.split("\t").map((cell) => cell.trim()));
}
