"use client";
import * as React from "react";
import { HeadingRow, unbreakableWords } from "./HeadingRow";
import { renderHeaderActions, type HeaderAction, type HeaderActions } from "./HeaderActions";

/**
 * A page's lead (ADR-0020 §2): the one thing that counts now. Never a
 * collection of metrics. Data only: no colour, tone or variant.
 */
export type PageLead = {
  /** One short line above the title ("Next appointment, in 20 minutes"). */
  line?: React.ReactNode;
  /** The headline: a name, a time or one number. */
  title: React.ReactNode;
  /** Free content below the title (a path, a few facts). Never cards or tiles. */
  content?: React.ReactNode;
  /** The lead's one action. */
  action?: HeaderAction;
  /** Renders the action's `href` link (the `HeaderActions.renderLink` pattern). */
  renderLink?: HeaderActions["renderLink"];
};

/**
 * The lead of a page about one record: the panel holds the record's own
 * header, so title, badges and actions come from the shell's props.
 */
export type RecordLead = Pick<PageLead, "line" | "content">;

// Inside the panel the ink roles turn over, so the title row, buttons, focus
// rings and any content read on the fill without a class of their own. Two
// steps, because two roles cannot swap on the same element: the panel keeps
// the page's pair, the inner element reads it.
const KEEP = {
  "--lead-fill": "var(--primary)",
  "--lead-ink": "var(--primary-foreground)",
  "--lead-marker": "var(--marker, var(--primary))",
} as React.CSSProperties;
const TURN = {
  "--background": "var(--lead-fill)",
  "--foreground": "var(--lead-ink)",
  "--primary": "var(--lead-ink)",
  "--primary-foreground": "var(--lead-fill)",
  "--muted-foreground": "var(--lead-ink) / 0.85",
  "--muted": "var(--lead-ink) / 0.12",
  "--accent": "var(--lead-ink) / 0.15",
  "--accent-foreground": "var(--lead-ink)",
  "--secondary": "var(--lead-ink) / 0.15",
  "--secondary-foreground": "var(--lead-ink)",
  "--border": "var(--lead-ink) / 0.3",
  "--input": "var(--lead-ink) / 0.7",
  // ProgressPath's current step: a disc in the ink with the brand's marker on it.
  "--path-disc": "hsl(var(--lead-ink))",
  "--path-dot": "hsl(var(--lead-marker))",
  "--path-surface": "hsl(var(--lead-fill))",
} as React.CSSProperties;

/**
 * LeadPanel — the filled surface of a page's lead. Rendered only by
 * `PageFrame`, for the archetype shells with a `lead` slot; deliberately not
 * exported from the barrel, so a page cannot place a second one.
 */
export function LeadPanel({
  line,
  header,
  content,
}: {
  line?: React.ReactNode;
  /** The title row: the page's own header, or `LeadHeading`. */
  header: React.ReactNode;
  content?: React.ReactNode;
}): React.ReactElement {
  return (
    <div data-slot="page-lead" className="rounded-surface bg-primary" style={KEEP}>
      <div className="p-5 text-foreground md:px-8 md:py-7" style={TURN}>
        {line != null && <div className="mb-1 text-sm text-muted-foreground">{line}</div>}
        {header}
        {content != null && <div className="mt-5">{content}</div>}
      </div>
    </div>
  );
}

LeadPanel.displayName = "LeadPanel";

/** The title row of a lead beside the page's own `h1`: an `h2` and at most one action. */
export function LeadHeading({
  title,
  action,
  renderLink,
}: Pick<PageLead, "title" | "action" | "renderLink">): React.ReactElement {
  return (
    <HeadingRow
      heading={
        <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-foreground">
          {unbreakableWords(title)}
        </h2>
      }
      actions={action && renderHeaderActions({ primary: action, renderLink })}
    />
  );
}
