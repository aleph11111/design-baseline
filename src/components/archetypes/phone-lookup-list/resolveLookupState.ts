import { resolveListState, type ListStatePhase } from "../shared/resolveListState";

/** The four query states plus error: `idle` until the operator types, then the shared list precedence. */
export type LookupPhase = "idle" | "loading" | "error" | "no-match" | "results";

export type ResolveLookupStateInput = {
  /** The current search text. Blank (after trim) is `idle`: nothing has been asked yet. */
  query: string;
  isLoading?: boolean;
  error?: unknown;
  resultCount: number;
};

const FROM_LIST: Record<ListStatePhase, LookupPhase> = {
  loading: "loading",
  error: "error",
  empty: "no-match",
  content: "results",
};

/**
 * A remote query driven by typing: a blank query is `idle` (no request, no
 * "no match"), otherwise loading → error → no-match → results, the precedence
 * every list shell shares (`resolveListState`).
 */
export function resolveLookupState({ query, isLoading, error, resultCount }: ResolveLookupStateInput): LookupPhase {
  if (query.trim() === "") return "idle";
  return FROM_LIST[resolveListState({ isLoading, error, isEmpty: resultCount === 0 })];
}
