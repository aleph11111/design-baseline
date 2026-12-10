"use client";
import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { PhoneFrame } from "../../layout/PhoneFrame";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

/**
 * A tile's action, a closed union: a tile either navigates (`href`, rendered
 * through the page's `renderLink`) or opens a sheet the page owns (`onOpen`),
 * never both.
 */
export type PhoneLauncherTileAction = { href: string; onOpen?: never } | { onOpen: () => void; href?: never };

export interface PhoneLauncherTile {
  /** Stable key. */
  id: string;
  icon: LucideIcon;
  title: string;
  /** One short line under the title. */
  description?: string;
  action: PhoneLauncherTileAction;
}

export interface PhoneLauncherProps {
  /** The page title in the phone frame's header. */
  title: React.ReactNode;
  /** Back control; a launcher is usually the phone home and has none. */
  back?: { onBack: () => void; label?: string };
  /**
   * Header actions (a bell, a messages popover): icon buttons, right-aligned
   * in one band above the grid. Each one at least 44px; the band never widens
   * the page.
   */
  headerActions?: React.ReactNode;
  tiles: PhoneLauncherTile[];
  /**
   * Router link adaptor for link tiles (the `BottomNav` `renderLink`
   * contract): return the router's link for `href` wrapping `children`. The
   * tile's look lives on `children`, so the link needs no class of its own.
   */
  renderLink: (href: string, children: React.ReactNode) => React.ReactNode;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Empty-plane text. Default "No items yet". */
  emptyMessage?: string;
  labels?: ListStateLabels;
}

// The tile's whole look, on the inner element so a link adaptor needs no class.
const TILE =
  "flex h-full min-h-32 w-full flex-col items-start gap-2 rounded-xl border border-border bg-card p-4 text-left text-card-foreground transition-colors hover:bg-accent active:bg-accent";

function TileBody({ tile }: { tile: PhoneLauncherTile }) {
  const Icon = tile.icon;
  return (
    <>
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="text-base font-semibold leading-tight">{tile.title}</span>
      {tile.description && (
        <span className="line-clamp-2 text-sm text-muted-foreground">{tile.description}</span>
      )}
    </>
  );
}

/**
 * `phone-launcher` (kind `phone-page`, ADR-0019): header actions above a
 * 2-column grid of large tiles (icon, title, description). A tile navigates
 * through `renderLink` or opens a sheet through `onOpen`; the page renders the
 * sheet itself. Loading, empty and error render through the shared state view.
 * Renders through `PhoneFrame` inside the consumer's `PhoneShell`.
 */
export function PhoneLauncher({
  title,
  back,
  headerActions,
  tiles,
  renderLink,
  isLoading,
  error,
  onRetry,
  emptyMessage,
  labels,
}: PhoneLauncherProps): React.ReactElement {
  const phase = resolveListState({ isLoading, error, isEmpty: tiles.length === 0 });
  return (
    <PhoneFrame title={title} back={back}>
      {headerActions != null && (
        <div data-slot="phone-launcher-header-actions" className="-mt-2 mb-2 flex min-w-0 flex-wrap justify-end gap-1">
          {headerActions}
        </div>
      )}
      {phase === "content" ? (
        <ul data-slot="phone-launcher-grid" className="grid grid-cols-2 gap-3">
          {tiles.map((tile) => (
            <li
              key={tile.id}
              className="min-w-0 [&>a]:block [&>*]:h-full [&>*]:rounded-xl [&>*]:outline-none [&>*:focus-visible]:ring-2 [&>*:focus-visible]:ring-ring"
            >
              {tile.action.href !== undefined ? (
                renderLink(tile.action.href, <span className={TILE}><TileBody tile={tile} /></span>)
              ) : (
                <button type="button" className={TILE} onClick={tile.action.onOpen} aria-haspopup="dialog">
                  <TileBody tile={tile} />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ListStateView phase={phase} error={error} onRetry={onRetry} labels={labels} emptyMessage={emptyMessage} />
      )}
    </PhoneFrame>
  );
}
