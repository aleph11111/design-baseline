"use client";
import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "./input";
import { cn } from "../../lib/utils";
import { useAppDensity, useInToolbarBand, useTouchLift } from "./toolbar-band";
import { useLabels } from "../../lib/labels";

export type SearchInputProps = Omit<
  React.ComponentProps<"input">,
  "size" | "value" | "onChange"
> & {
  value?: string;
  onChange?: (value: string) => void;
  /** Applied to the wrapper. Defaults to `max-w-sm flex-1`. */
  className?: string;
  /** Control height on the shared ladder: sm h-8 · default h-9 · lg h-11 (touch). */
  inputSize?: "sm" | "default" | "lg";
  /** Show a trailing clear-X once there's a value; clears and refocuses. */
  clearable?: boolean;
  /** Match counter (or any trailing caption) — molecule owns the styling. */
  count?: React.ReactNode;
  /** Accessible name of the clear-X button. Override in a non-English app. */
  clearLabel?: string;
  /**
   * Floor width of the wrapper inside a `PageFrame` toolbar band (any CSS length).
   * Defaults to `14rem` so a crowded band scrolls instead of clipping the
   * placeholder; ignored outside a band.
   */
  minWidth?: string;
};

// Per-size geometry. The molecule owns these so a compact toolbar box and a
// mobile (lg) search field read as the same widget at different densities.
const SIZE = {
  sm: { input: "h-8 text-xs", icon: "left-2.5 h-3.5 w-3.5", pl: "pl-8" },
  default: { input: "h-9", icon: "left-3 h-4 w-4", pl: "pl-9" },
  lg: { input: "h-11 text-base", icon: "left-3.5 h-5 w-5", pl: "pl-11" },
} as const;

/**
 * SearchInput — the single owner of the toolbar search box: a leading magnifier
 * icon + an `<Input>` in a `max-w-sm flex-1` wrapper. Extended (2026-06-15) to
 * absorb the compact/mobile/clearable/match-counter hand-rolls the fleet kept
 * re-rolling: `inputSize` (sm/default/lg), `clearable` (trailing X), `count`
 * (standardized counter slot), plus full native-input passthrough (`inputMode`,
 * `autoFocus`, `onKeyDown`, …). Default render is unchanged from the original.
 */
export function SearchInput({
  value,
  onChange,
  placeholder: placeholderProp,
  className,
  inputSize: inputSizeProp,
  clearable = false,
  count,
  clearLabel: clearLabelProp,
  minWidth = "14rem",
  ...rest
}: SearchInputProps): React.ReactElement {
  const L = useLabels();
  const placeholder = placeholderProp ?? L.searchPlaceholder;
  const clearLabel = clearLabelProp ?? L.clearSearch;
  const ref = React.useRef<HTMLInputElement>(null);
  const density = useAppDensity();
  const inBand = useInToolbarBand();
  const inputSize = useTouchLift(inputSizeProp) ?? density ?? "default";
  const size = SIZE[inputSize];
  const current = value ?? "";
  const showClear = clearable && current.length > 0;
  // Touch step: the clear button is its own 44px cell beside the input, never
  // over its edge (the input keeps its full tap area). Count stays inside the box.
  // `split` is value-independent, so the input is never remounted (focus lost) when
  // the clear button appears or disappears while typing.
  const split = clearable && inputSize === "lg";
  const inside = (showClear && !split) || count != null;

  // No extra DOM node outside the touch case — sm/default layout stays byte-identical.
  const Field = split ? "div" : React.Fragment;

  const clearButton = (
    <button
      type="button"
      aria-label={clearLabel}
      onClick={() => {
        onChange?.("");
        ref.current?.focus();
      }}
      className={cn(
        "rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        split && "flex h-11 w-11 shrink-0 items-center justify-center"
      )}
    >
      <X className="h-4 w-4" />
    </button>
  );

  return (
    <div
      className={cn(split ? "flex items-center" : "relative", "max-w-sm flex-1", className)}
      style={inBand ? { minWidth } : undefined}
    >
      <Field {...(split ? { className: "relative min-w-0 flex-1" } : {})}>
      <Search
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          size.icon
        )}
      />
      <Input
        ref={ref}
        // A native search field (the `searchbox` role); `clearable` owns the
        // clear affordance, so WebKit's own cancel X is hidden — never two X's.
        type="search"
        className={cn(
          size.input,
          size.pl,
          inside && "pr-16",
          "[&::-webkit-search-cancel-button]:hidden",
        )}
        placeholder={placeholder}
        // The accessible name follows the placeholder ("Search…" → "Search"),
        // so a localised placeholder localises the name with it.
        aria-label={rest["aria-label"] ?? (placeholder.replace(/(…|\.\.\.)$/, "") || L.search)}
        value={current}
        onChange={(e) => onChange?.(e.target.value)}
        {...rest}
      />
      {inside && (
        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {count != null && (
            <span className="tabular-nums text-xs text-muted-foreground">{count}</span>
          )}
          {showClear && !split && clearButton}
        </div>
      )}
      </Field>
      {split && showClear && clearButton}
    </div>
  );
}

SearchInput.displayName = "SearchInput";
