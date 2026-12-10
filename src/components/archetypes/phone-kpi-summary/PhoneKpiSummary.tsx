"use client";
import * as React from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "../../ui/button";
import { PhoneFrame, type PhoneFrameProps } from "../../layout/PhoneFrame";
import { StatTile } from "../../layout/StatTile";
import { StatTileRow } from "../../layout/StatTileRow";
import { SectionCard } from "../../layout/SectionCard";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

/** One KPI figure. Tapping it drills into that figure. */
export type PhoneKpiTile = {
  id: string;
  label: React.ReactNode;
  /** Pre-formatted display value (the tile never formats). */
  value: React.ReactNode;
  /** Context line: a comparison, period or delta. A figure never stands alone. */
  hint?: React.ReactNode;
  /** Drill-in. The consumer routes. */
  onSelect: () => void;
};

export type PhoneKpiChart = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The consumer's chart; the baseline ships no chart library. */
  children: React.ReactNode;
};

export type PhoneKpiSummaryProps = {
  title: PhoneFrameProps["title"];
  back?: PhoneFrameProps["back"];
  /** The KPI figures, most important first. */
  tiles: PhoneKpiTile[];
  /** The one chart card under the figures. */
  chart?: PhoneKpiChart;
  isLoading?: boolean;
  /** Fetch error; renders the shared error plane. */
  error?: unknown;
  onRetry?: () => void;
  /** Empty-plane text override. */
  emptyMessage?: string;
  /** Overrides for the shared state-plane copy. */
  labels?: ListStateLabels;
};

/**
 * phone-kpi-summary: a read-only phone screen of KPI tiles plus one chart card.
 * Renders through `PhoneFrame` (ADR-0019): no action bar, the tiles are the
 * navigation. Loading, error and empty render through the shared state view.
 */
export function PhoneKpiSummary({
  title,
  back,
  tiles,
  chart,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  labels,
}: PhoneKpiSummaryProps): React.ReactElement {
  const phase = resolveListState({ isLoading, error, isEmpty: tiles.length === 0 && !chart });
  return (
    <PhoneFrame title={title} back={back}>
      {phase !== "content" ? (
        <ListStateView phase={phase} error={error} onRetry={onRetry} emptyMessage={emptyMessage} labels={labels} />
      ) : (
        <div className="space-y-4">
          {tiles.length > 0 && (
            <StatTileRow>
              {tiles.map((t) => (
                <Button
                  key={t.id}
                  type="button"
                  variant="ghost"
                  onClick={t.onSelect}
                  data-slot="phone-kpi-tile"
                  className="h-auto min-h-11 w-full justify-start rounded-none p-0 text-left font-normal whitespace-normal focus-visible:ring-inset"
                >
                  <StatTile label={t.label} value={t.value} hint={t.hint} className="min-w-0 flex-1" />
                  <ChevronRight aria-hidden className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
                </Button>
              ))}
            </StatTileRow>
          )}
          {chart && (
            <SectionCard title={chart.title} description={chart.description}>
              <div data-slot="phone-kpi-chart" className="min-w-0 overflow-hidden">
                {chart.children}
              </div>
            </SectionCard>
          )}
        </div>
      )}
    </PhoneFrame>
  );
}

PhoneKpiSummary.displayName = "PhoneKpiSummary";
