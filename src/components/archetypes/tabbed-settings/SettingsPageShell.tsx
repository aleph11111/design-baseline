"use client";
import * as React from "react";
import { ErrorBoundary } from "../../ui/error-boundary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { ScrollCue } from "../shared/ScrollCue";
import { PageFrame, type PageFrameProps } from "../../layout/PageFrame";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** One settings category: its tab trigger and the body it reveals. */
export type SettingsTab = {
  value: string;
  /** Trigger label (an icon may lead it). It is the body's heading. */
  label: React.ReactNode;
  /** The tab body — a list-with-detail, settings-form or settings-table body. */
  content: React.ReactNode;
};

/**
 * The page header — passed once, rendered by `PageFrame` (ADR-0008). No
 * `actions`: a tabbed-settings page has no page-level verbs; actions are per
 * tab and live in each tab body.
 */
type SettingsPageTitleProps = Pick<PageFrameProps, "title" | "subtitle">;

export type SettingsPageShellProps = SettingsPageTitleProps & {
  /** The settings categories, in tab order. The tab strip is the frame's `viewSwitch`. */
  tabs: SettingsTab[];
  /** Initially selected tab (uncontrolled). Defaults to the first tab. */
  defaultTab?: string;
  /** Selected tab (controlled) — for a page that syncs the tab to the URL. */
  tab?: string;
  onTabChange?: (value: string) => void;
  /** Persistent section below every tab body (applies to all tabs); the shell
   *  divides it from the tab body. */
  belowTabs?: React.ReactNode;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * SettingsPageShell — the tabbed-settings (F2) archetype shell. Renders
 * through `PageFrame` (ADR-0008): the page header (title once) above the
 * page's one raised surface, whose view-switch band is the tab strip and whose
 * body is the selected tab. Rendered inside another `PageFrame` (a settings
 * sub-route under a layout that owns the page) it nests automatically.
 *
 * Wraps everything in an `<ErrorBoundary>`; adds no page inset (the app
 * shell's main region owns it).
 */
export function SettingsPageShell({
  tabs,
  defaultTab = tabs[0]?.value,
  tab,
  onTabChange,
  belowTabs,
  ...header
}: SettingsPageShellProps): React.ReactElement {
  return (
    <ErrorBoundary>
      <Tabs value={tab} defaultValue={defaultTab} onValueChange={onTabChange}>
        <PageFrame
          {...header}
          viewSwitch={
            <ScrollCue className="max-w-full" cueClassName="from-surface-canvas">
              <TabsList className="w-max justify-start">
                {tabs.map((t) => (
                  <TabsTrigger key={t.value} value={t.value}>
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </ScrollCue>
          }
        >
          {/* Pad the panel; an edge-to-edge tab body bleeds out of it itself:
              the frameless D2 `SettingsTableBody` passes `flush` so its band
              and its flex-row wrapper negate the panel's horizontal pad (its outer
              wrapper the top pad) and run at the surface edge, exactly as on a standalone page (a
              surface frame never pads its body, ADR-0008). Every other body
              sits in the `p-5` pad. */}
          <div data-slot="settings-page-tab-panel" className="p-5">
            {tabs.map((t) => (
              <TabsContent key={t.value} value={t.value} className="mt-0">
                {t.content}
              </TabsContent>
            ))}
            {belowTabs != null && (
              <div className="mt-5 border-t pt-4">{belowTabs}</div>
            )}
          </div>
        </PageFrame>
      </Tabs>
    </ErrorBoundary>
  );
}

SettingsPageShell.displayName = "SettingsPageShell";
