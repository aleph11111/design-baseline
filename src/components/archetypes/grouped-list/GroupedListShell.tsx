"use client";
import * as React from "react";
import { ListStateView, resolveListState, type ListStateLabels } from "../shared";
import { SectionCard } from "../../layout/SectionCard";
import { PageFrame, type PageFrameProps, type PageShellFrameProps } from "../../layout/PageFrame";
import type { PageLead } from "../../layout/LeadPanel";
import type { ListWithDetailBodyProps } from "../list-with-detail";
import { DetailOverlay, useDetailOverlay } from "../list-with-detail/DetailOverlay";

/**
 * The page-level detail slot: one selected row shared by every section, one
 * detail overlay for it. Same names as `list-with-detail`'s detail props.
 */
export type GroupedListDetailProps = Pick<
  ListWithDetailBodyProps<unknown>,
  "selectedRowId" | "detail" | "detailTitle" | "detailActions" | "onDetailClose" | "onBeforeDetailClose"
>;

// Read by `GroupedListSection`: the page's one selected row (highlighted in
// whichever section holds it), and `openDetail` for a row click.
export const GroupedListDetailContext = React.createContext<{
  selectedRowId?: string | null;
  openDetail?: () => void;
} | null>(null);

// The shared renderer's own labels type — one owner of the key set, so the
// three list shells' `labels` props can't drift. Re-exported under the shell's
// name for existing import sites.
export type GroupedListShellLabels = ListStateLabels;

/**
 * The page header's back-link slot — `GroupedListShell` opts into the
 * back-link header chrome that `PageShellFrameProps` omits (a grouped-list
 * page can sit under a parent). Same three props, same names as
 * `list-with-detail`, `detail-overview` and `form-page`.
 */
export type GroupedListShellProps = Pick<
  PageFrameProps,
  "backHref" | "backLabel" | "renderBackLink"
> & PageShellFrameProps & GroupedListDetailProps & {
  /** True while the initial fetch is in flight. */
  isLoading?: boolean;
  /** Fetch error; null/undefined when healthy. */
  error?: unknown;
  /** Called by the error panel's "Try again" button. */
  onRetry?: () => void;
  /** True when there are zero sections and zero ungrouped rows. */
  isEmpty?: boolean;
  /** Copy shown in the page-level empty state. */
  emptyMessage?: string;
  /** Overrides for the page-level state-plane copy (loading, error title, retry). */
  labels?: GroupedListShellLabels;
  /**
   * The page's one lead (ADR-0020 §2): the one thing that counts now, between
   * the page header and the section cards. Never a collection of metrics.
   * Not rendered under a parent page.
   */
  lead?: PageLead;
  /** `<GroupedListSection>` instances. */
  children?: React.ReactNode;
};

/**
 * Page-level wrapper for an Archetype K (grouped-list) page (ADR-0008): the
 * page title on the canvas, then a section-card stack (ADR-0015): one raised
 * card per `<GroupedListSection>`, the toolbar band on the first. Handles the
 * page-level loading, empty, and error planes inside one card.
 *
 * With `detail`, the page has one detail overlay for `selectedRowId` — the
 * list-with-detail overlay — opened by a row click in any section (row ids are
 * unique across sections).
 *
 * The inner table chrome is delegated to the list-with-detail body inside each
 * `<GroupedListSection>`; this component does not render any table itself.
 */
export function GroupedListShell({
  isLoading,
  error,
  onRetry,
  isEmpty,
  emptyMessage,
  labels,
  children,
  selectedRowId,
  detail,
  detailTitle,
  detailActions,
  onDetailClose,
  onBeforeDetailClose,
  ...frame
}: GroupedListShellProps): React.ReactElement {
  // One overlay for the page, owned here, not by a section: it stays open while
  // the selected row moves between sections or a refetch empties the stack.
  const { setOpen, overlayProps } = useDetailOverlay({ selectedRowId, onDetailClose, onBeforeDetailClose });
  const openDetail = React.useCallback(() => setOpen(true), [setOpen]);
  const detailContext = React.useMemo(() => ({ selectedRowId, openDetail }), [selectedRowId, openDetail]);
  const listState = resolveListState({ isLoading, error, isEmpty: isEmpty === true });
  const showSections = listState === "content";

  return (
    // The provider sits outside the frame: the stack hands the toolbar band to
    // its first child, so the cards must stay its direct children.
    <GroupedListDetailContext.Provider value={detailContext}>
      <PageFrame {...frame} body="stack">
        {/* Each group is its own raised card; the stack gap separates them (ADR-0015). */}
        {showSections ? (
          children
        ) : (
          // Loading / empty / error: one bounded card, so the page never has a bare body.
          <SectionCard data-slot="grouped-list-state">
            <ListStateView
              phase={listState}
              error={error}
              onRetry={onRetry}
              labels={labels}
              emptyMessage={emptyMessage}
            />
          </SectionCard>
        )}
      </PageFrame>
      {detail !== undefined ? (
        <DetailOverlay
          {...overlayProps}
          detail={detail}
          detailTitle={detailTitle}
          detailActions={detailActions}
        />
      ) : null}
    </GroupedListDetailContext.Provider>
  );
}

GroupedListShell.displayName = "GroupedListShell";
