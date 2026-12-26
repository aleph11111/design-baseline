"use client";
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { PhoneFrame, type PhoneFrameActions } from "../../layout/PhoneFrame";
import { Button } from "../../ui/button";
import { SearchInput } from "../../ui/search-input";
import { SegmentedControl } from "../../ui/segmented-control";
import { StateView } from "../../ui/state-view";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { useLabels } from "../../../lib/labels";
import { resolveLookupState } from "./resolveLookupState";

/** One label/value pair on a result card. */
export type PhoneLookupField = { label: string; value: React.ReactNode };

/** One tappable result card: a title, its label/value fields, and where a tap goes. */
export type PhoneLookupRow = {
  id: string;
  title: React.ReactNode;
  fields: PhoneLookupField[];
  /** Navigates to the result's detail (the consumer routes). */
  onSelect: () => void;
};

/** The optional type filter beside the search: a closed set of result types. */
export type PhoneLookupTypeFilter<T extends string = string> = {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  /** Accessible name of the filter group. */
  label: string;
};

/** The optional secondary panel below the results ("also found", an external lookup). */
export type PhoneLookupFallback = {
  title: React.ReactNode;
  children: React.ReactNode;
};

/** Every string the archetype renders on its own; defaults come from the label preset. */
export type PhoneLookupListLabels = ListStateLabels & {
  /** Accessible name of the search input. Default "Search". */
  search?: string;
  /** Idle plane (no query yet). Default "Type to search". */
  idle?: string;
  /** No-match plane. Default "No matches". */
  noMatch?: string;
};

export type PhoneLookupListProps<T extends string = string> = {
  title: React.ReactNode;
  back?: { onBack: () => void; label?: string };
  /** PhoneFrame's sticky action bar (one primary, at most one secondary). */
  actions?: PhoneFrameActions;
  /** The search text. The consumer runs the remote query (and any debounce). */
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  typeFilter?: PhoneLookupTypeFilter<T>;
  /** True while the query for the current text is in flight. */
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  results: PhoneLookupRow[];
  /** Rendered below the results once a query exists; absent when not passed. */
  fallback?: PhoneLookupFallback;
  labels?: PhoneLookupListLabels;
};

function ResultCard({ row }: { row: PhoneLookupRow }) {
  return (
    <li>
      <Button
        type="button"
        variant="outline"
        onClick={row.onSelect}
        className="h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-surface bg-card p-4 text-left font-normal text-card-foreground"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{row.title}</span>
          <span className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
            {row.fields.map((f, i) => (
              <React.Fragment key={`${i}-${f.label}`}>
                <span className="text-muted-foreground">{f.label}</span>
                <span className="min-w-0 truncate">{f.value}</span>
              </React.Fragment>
            ))}
          </span>
        </span>
        <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Button>
    </li>
  );
}

/**
 * Archetype phone-lookup-list (`kind: "phone-page"`): a pinned search with an
 * optional type filter, a stack of tappable multi-field result cards, the
 * remote-query states (idle, loading, error, no-match, results) through the
 * shared state view, and an optional fallback panel below the results.
 * Renders through `PhoneFrame` (scroll mode); the search stays pinned under
 * the frame header while the results scroll.
 */
export function PhoneLookupList<T extends string = string>({
  title,
  back,
  actions,
  query,
  onQueryChange,
  placeholder,
  typeFilter,
  isLoading,
  error,
  onRetry,
  results,
  fallback,
  labels,
}: PhoneLookupListProps<T>): React.ReactElement {
  const L = useLabels();
  const phase = resolveLookupState({ query, isLoading, error, resultCount: results.length });
  return (
    <PhoneFrame title={title} back={back} actions={actions}>
      <div
        data-slot="phone-lookup-search"
        data-phone-pinned
        className="sticky top-[calc(env(safe-area-inset-top)+var(--phone-nav-top,0px)+3.5rem)] z-20 -mx-4 -mt-4 space-y-2 border-b border-border bg-background px-4 py-3 md:mx-0 md:bg-surface-page md:px-0"
      >
        <SearchInput
          type="search"
          value={query}
          onChange={onQueryChange}
          clearable
          placeholder={placeholder}
          aria-label={labels?.search ?? L.search}
          className="max-w-none"
        />
        {typeFilter && (
          <SegmentedControl
            value={typeFilter.value}
            onValueChange={typeFilter.onChange}
            options={typeFilter.options}
            aria-label={typeFilter.label}
            className="w-full"
          />
        )}
      </div>
      <div data-slot="phone-lookup-results" data-phase={phase} className="pt-4">
        {phase === "idle" && <StateView variant="empty" message={labels?.idle ?? L.lookupIdle} />}
        {phase === "results" ? (
          <ul className="space-y-3">
            {results.map((row) => (
              <ResultCard key={row.id} row={row} />
            ))}
          </ul>
        ) : (
          phase !== "idle" && (
            <ListStateView
              phase={phase === "no-match" ? "empty" : phase}
              error={error}
              onRetry={onRetry}
              labels={labels}
              emptyMessage={labels?.noMatch ?? L.noMatches}
            />
          )
        )}
      </div>
      {fallback && phase !== "idle" && (
        <section data-slot="phone-lookup-fallback" className="mt-6 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">{fallback.title}</h2>
          {fallback.children}
        </section>
      )}
    </PhoneFrame>
  );
}
