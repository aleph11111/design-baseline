"use client";
import * as React from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../../ui/sheet";
import { DETAIL_OVERLAY_CLASS } from "../shared/detailOverlay";
import { SurfaceHeaderBar } from "../../layout/SurfaceHeaderBar";
import { renderHeaderActions, splitHeaderActions, type HeaderActions } from "../../layout/HeaderActions";
import { isDevBuild } from "../../../lib/env";

// The detail overlay — list-with-detail's only detail surface, on every width.
// Shared with grouped-list's page-level detail, so both render one overlay with
// the same sizing, header and close guard.

const PHONE_QUERY = "(max-width: 639px)"; // below `sm`: the sheet is full-screen
const subscribePhone = (onChange: () => void) => {
  const mql = window.matchMedia?.(PHONE_QUERY);
  mql?.addEventListener("change", onChange);
  return () => mql?.removeEventListener("change", onChange);
};
const isPhone = () => window.matchMedia?.(PHONE_QUERY).matches ?? false;

/**
 * Typed detail actions in the overlay header. From `sm` up the capped row
 * (≤ 1 primary + 2 secondary + `⋯`) stays on one line and widens the overlay
 * like a table row (ADR-0010 rule 2). Below `sm` the sheet is full-screen and
 * cannot widen: when a `⋯` menu renders anyway, every secondary folds into
 * it too (primary + `⋯`); when none would, the secondaries stay inline.
 */
function DetailHeaderActions({ value }: { value: HeaderActions }): React.ReactNode {
  const phone = React.useSyncExternalStore(subscribePhone, isPhone, () => false);
  if (!phone || splitHeaderActions(value).menu.length === 0) return renderHeaderActions(value);
  const secondary = value.secondary ?? [];
  return renderHeaderActions({
    ...value,
    // destructive ones stay in `secondary` so the hierarchy still sorts them last
    secondary: secondary.filter((a) => a.destructive),
    menu: [...secondary.filter((a) => !a.destructive), ...(value.menu ?? [])],
  });
}

/**
 * Dev-only: warn when the open detail overlay scrolls sideways — its body, or
 * any scroll container inside it (a nested table), is wider than it can show.
 * The sheet already grows to its content up to the ceiling, so this only fires
 * when the content outgrows the ceiling: the detail belongs on its own route.
 * Skipped below `sm`, where the sheet is full-screen and a wide table scrolling
 * inside its own container is accepted. Returns whether it warned.
 */
function warnIfDetailOverflows(body: HTMLElement, detailTitle: React.ReactNode): boolean {
  if (!window.matchMedia?.("(min-width: 640px)").matches) return false;
  const scrollers = [body, ...Array.from(body.querySelectorAll<HTMLElement>("*"))].filter(
    (el) => el === body || /auto|scroll/.test(getComputedStyle(el).overflowX),
  );
  if (!scrollers.some((el) => el.scrollWidth > el.clientWidth + 1)) return false;
  const name =
    typeof detailTitle === "string" || typeof detailTitle === "number"
      ? `"${detailTitle}"`
      : "(untitled)";
  // A table usually overflows through a free-text column held on one line —
  // marking it is the fix to try before escalating.
  const tableHint = body.querySelector("table")
    ? "If a table column holds free text (a description, a long value), render those cells " +
      "with FreeTextCell so they wrap; if it still does not fit, the detail " +
      "belongs on its own detail-overview route "
    : "A detail that cannot fit belongs on its own detail-overview route ";
  console.warn(
    `[list-with-detail] detail ${name} is wider than the overlay's ceiling and scrolls sideways. ` +
      tableHint +
      "(list-with-detail contract, Layer 11 — detail overlay sizing).",
  );
  return true;
}

/**
 * The overlay's open state and close guard. Open follows `selectedRowId`: a
 * selection set from outside (a deep link, a restored URL) opens it; clearing
 * it (e.g. after a delete) closes it so stale detail is not shown. `setOpen`
 * opens it on a row click (re-clicking the selected row reopens it).
 */
export function useDetailOverlay({
  selectedRowId,
  onDetailClose,
  onBeforeDetailClose,
}: {
  selectedRowId?: string | null;
  onDetailClose?: () => void;
  onBeforeDetailClose?: () => boolean | Promise<boolean>;
}) {
  const [open, setOpen] = React.useState(Boolean(selectedRowId));
  React.useEffect(() => {
    setOpen(Boolean(selectedRowId));
  }, [selectedRowId]);

  // Close guard: every way of leaving the current row (close or step) runs
  // through here. A pending async guard swallows further attempts.
  const guardPending = React.useRef(false);
  const leaveDetail = (proceed: () => void) => {
    if (!onBeforeDetailClose) return proceed();
    if (guardPending.current) return;
    const verdict = onBeforeDetailClose();
    if (typeof verdict === "boolean") {
      if (verdict) proceed();
      return;
    }
    guardPending.current = true;
    verdict
      .then((ok) => ok && proceed(), () => {})
      .finally(() => {
        guardPending.current = false;
      });
  };

  const onOpenChange = (next: boolean) => {
    if (next) return setOpen(true);
    leaveDetail(() => {
      setOpen(false);
      onDetailClose?.();
    });
  };

  return { setOpen, leaveDetail, overlayProps: { open, onOpenChange, selectedRowId } };
}

export type DetailOverlayProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Re-arms the dev overflow guard per opened selection. */
  selectedRowId?: string | null;
  detail: React.ReactNode;
  detailTitle?: React.ReactNode;
  detailActions?: HeaderActions;
  /** Previous / next controls after the header actions. */
  stepper?: React.ReactNode;
  closeLabel?: string;
};

export function DetailOverlay({
  open,
  onOpenChange,
  selectedRowId,
  detail,
  detailTitle,
  detailActions,
  stepper,
  closeLabel,
}: DetailOverlayProps): React.ReactElement {
  // Dev overflow guard. The detail body is held in state (a callback ref), so the
  // effect runs once the portal has actually mounted it and stops when it
  // unmounts. While open it re-measures whenever the content changes or the body
  // resizes — a detail that loads its table after the first frame still warns —
  // and warns at most once per opened selection.
  const [detailBody, setDetailBody] = React.useState<HTMLDivElement | null>(null);
  const detailTitleRef = React.useRef(detailTitle);
  detailTitleRef.current = detailTitle;
  React.useEffect(() => {
    if (!detailBody || !isDevBuild()) return;
    let warned = false;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!warned) warned = warnIfDetailOverflows(detailBody, detailTitleRef.current);
      });
    };
    const mutations =
      typeof MutationObserver === "undefined" ? null : new MutationObserver(measure);
    mutations?.observe(detailBody, { childList: true, subtree: true, characterData: true });
    const resizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resizes?.observe(detailBody);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      mutations?.disconnect();
      resizes?.disconnect();
    };
  }, [detailBody, selectedRowId]);

  // Detail panel: always the overlay Sheet, on every width. An in-flow rail is
  // forbidden (v3.0): it sits at the top of the list, so selecting a row far
  // down a long list renders the detail off-screen. A drawer is not a page: it
  // keeps its own header bar with the Radix SheetTitle (ADR-0008 §1).
  //
  // Content-sized (ADR-0010): from `sm` up the sheet is `min-content` wide,
  // clamped between a floor (28rem, the old fixed width) and a ceiling (the
  // viewport minus a 4rem gutter, so the list's edge stays visible). Prose wraps
  // at the floor; only content that cannot wrap widens it — detail tables, whose
  // cells are held on one line here (from `sm` up only) so their data sets the
  // width instead of scrolling sideways. Below `sm` the sheet is full-screen and
  // cells wrap as before.
  const headerActions = detailActions ? <DetailHeaderActions value={detailActions} /> : undefined;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        closeLabel={closeLabel}
        className={DETAIL_OVERLAY_CLASS}
      >
        {detailTitle !== undefined || stepper ? (
          // The shared bar chrome (padding + neutral fill) with the Radix
          // SheetTitle as its title element. The built-in Sheet close button
          // (absolute, top-4 right-4; touch: right-1, 44px) floats over the
          // bar's right edge, so the bar's right padding clears it — for the
          // title too when the actions wrap beneath it (structural).
          // `detailActions` is typed-only since v4.9 (v0.79.0): the capped
          // row stays on one line from `sm` up and widens the overlay
          // (ADR-0010) — the conditional that used to gate this on the
          // typed/node discriminant is now just presence. On phone the ⋯
          // fold may add a wrapping row (full-screen sheet).
          <SurfaceHeaderBar
            className="pr-13"
            actionsClassName={detailActions ? "sm:flex-nowrap" : undefined}
            actions={stepper ? <>{headerActions}{stepper}</> : headerActions}
          >
            {/* SheetTitle so Radix Dialog gets an accessible name (aria-labelledby).
                SheetDescription is screen-reader-only fallback so Content never
                renders without a description — matching the J archetype fix. */}
            {/* contain:inline-size — a long title truncates instead of widening the sheet. */}
            <div className="[contain:inline-size]">
              <SheetTitle className="truncate">{detailTitle}</SheetTitle>
              <SheetDescription className="sr-only" />
            </div>
          </SurfaceHeaderBar>
        ) : (
          <>
            {/* No title — inject sr-only SheetTitle + SheetDescription so
                 Radix doesn't warn about a missing accessible name or description. */}
            <SheetTitle className="sr-only" />
            <SheetDescription className="sr-only" />
          </>
        )}
        <div
          ref={setDetailBody}
          className="min-h-0 flex-1 overflow-y-auto sm:[&_td]:whitespace-nowrap sm:[&_th]:whitespace-nowrap"
        >
          {detail}
        </div>
      </SheetContent>
    </Sheet>
  );
}
