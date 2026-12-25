# 0020 — One lead per page, one character per app

- **Status:** Accepted
- **Date:** 2026-12-24
- **Amends:** [ADR 0007](0007-fleet-house-look-fixed-vs-brand-roles.md) §3 as carried on by [ADR 0015](0015-page-body-section-card-stack.md) (surface tones become brand-overridable) and §4 (one more accent placement); [ADR 0008](0008-one-page-frame-slot-owned-placement.md) §1 (where the `h1` renders when a page has a lead); [ADR 0009](0009-figures-in-the-house-sans.md) §1 (a display face); [ADR 0019](0019-phone-surface-two-surface-model.md) §2 and §4 (the phone surface from `md` up).
- **Respects:** [ADR 0004](0004-appearance-locality-derived-vs-inherited.md) (no per-call-site look), ADR 0008 §2 (slot-owned placement), ADR 0015 (hairline border, no card-in-card), [ADR 0016](0016-quiet-sentence-case-type-hierarchy.md), [ADR 0017](0017-compact-density-step.md), and hard rule 12 (one archetype per page).

## Context

Apps on the baseline are consistent but flat. The baseline fixes the look so tightly that an app cannot carry a character of its own, and no page can say which one thing matters now.

The evidence (RULES.md rule 1) is one consumer, behandlungskompass: its practice home (`grouped-list`), treatment record (`detail-overview`) and patient portal (`phone-status-overview`, `phone-detail-stack`, `phone-task-form`). The operator chose it as the test app on 2026-12-24. Its target screens are proposals, not yet approved one by one.

## Decision

**A project that sets nothing sees nothing new.** Every brand role below falls back to today's value. The one exception is §5, which fixes a layout fault for every phone surface.

### 1. Brand roles

| Role | Used for | Fallback |
|---|---|---|
| `--brand-canvas` | page background, both surfaces | work surface: the 3% / 4% mix; phone surface and app header band: `--background` |
| `--brand-chrome` | sidebar background | the sunken step |
| `--sidebar-muted-foreground`, `--sidebar-marker` | group labels; focus ring and active group on the sidebar | `--muted-foreground`, `--primary` |
| `--brand-header`, `--brand-header-foreground`, `--brand-header-radius` | the phone header surface | `--background`, `--foreground`, `0` |
| `--attention`, `--attention-foreground` | "someone is needed here" | the accented phone card: `--primary` at 5%, border at 40%, `--card-foreground` |
| `--marker` | the dot on the current step | `--primary` |
| `--font-display` | page title, lead title, headline number | `--font-sans` |
| `--radius-surface` | cards, frames and the lead | `--radius` |

- `--brand-canvas` and `--brand-chrome` are complete CSS colours. Every other colour role is an HSL triplet, `--brand-header` included: buttons, the focus ring and the progress path inside the header derive their steps from it.
- **Both themes or neither.** A colour role set only in `:root` also applies in `.dark`, so a project declares it in both blocks.
- The layer reads these roles with `var(--role, fallback)` and never declares them in `:root` or `.dark`; those blocks hold `--db-*` only. `--db-*` stays reserved.
- Sidebar text and active-item colours already have roles (`--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`). Group labels, the focus ring and the active group followed the page's own ink, which vanishes on a dark chrome, so they get the two roles above.
- **Cost:** sunken < canvas < raised no longer holds under every palette. A project that sets a surface role owns its contrast.

### 2. One lead per page

A page may have one **lead**: a surface filled with `--primary`, text in `--primary-foreground`, holding the one thing that counts now. This is the only new placement of the accent.

- It is a typed, optional `lead` slot on the archetype shell, so a page cannot have two. First in `grouped-list` and `detail-overview`; another archetype needs its own contract change.
- It holds a small line, a title or headline number, free content, and at most one action. It is never a collection of metrics.
- It has no colour, tone or variant prop.
- **grouped-list:** the title stays on the canvas; the lead sits between it and the section cards, outside the stack, so the toolbar band still rides on the first card.
- **detail-overview:** the lead holds the record's header, so the `h1` renders inside it and the page still has exactly one. The back link stays above it. The primary action renders in the lead; every other action goes to the `⋯` menu.
- Nested under a parent page there is no lead: the parent owns the page.

### 3. Progress is a path

`ProgressPath` shows real steps, each with its own state: done, current, open, or choice pending. Done steps need not come first.

- **The form follows from the data, not a prop.** Steps without labels render as the snake (four per row, every second row reversed); labelled steps render as the line, grouped by phase, scrolling sideways when narrow.
- From 13 steps on, the snake is the plain progress bar.
- State is never colour alone: check mark, filled dot, empty ring, question mark.
- The snake is `role="progressbar"` with the same accessible name as today's bar.
- Mirrored right-to-left. No animation on load.
- `ProgressTracker` is deprecated in favour of the line, and stays until its last user moves.

### 4. Phone header and attention

- `PhoneFrame`'s header reads the `--brand-header*` roles and gains a typed line above the title (practice name, switch person, sign out), so a consumer needs no second band over the frame.
- `phone-status-overview` renders title and progress on that one surface. The title row stays pinned; the progress scrolls away.
- The accented card reads `--attention`, still with exactly one action.
- `phone-task-form` names its task: an entry (default) or a decision. It is a **decision** when submitting records the user's choice between offered options and someone waits for it; its header then reads `--attention`. The contract carries this rule (hard rule 10).

### 5. The phone surface from `md` up

`PhoneShell` stretches its content across a desktop window today. From `md`:

- navigation moves to the top; the content is centred, at most 1040px wide;
- `phone-status-overview` uses two columns with the source order unchanged;
- forms and threads stay one column, at most 640px wide.

Below `md` nothing changes. This reaches every phone surface on its next version bump.

## Rejected alternatives

- **A free theme per app.** It would give up the shared look; seven roles carry the character.
- **`--primary` as the phone header for everyone.** It would restyle brickshop-manager and controlling-app on their next bump, before the test app has proved the look.
- **A `form="snake" | "line"` prop.** A per-call-site look (ADR 0004).
- **A lead on every archetype at once.** One consumer has shown two shapes.

## Consequences

- Five slices, each its own ticket and version: brand roles, lead, progress path, phone header and attention, phone surface from `md`. `docs/STYLE.md`, `docs/PLACEMENT.md`, `docs/audit-signals.json` and the contracts change with the slice that makes them true. This ADR ships no code.
- The roles slice must not change one pixel. The screenshot suite tolerates 0.1% differing pixels, so that slice is also compared at zero tolerance, and the dark fallbacks are asserted in a test.
- The phone checks gain widths above `md` with §5.
- Other apps are not moved here. That follows once the test app has proved the look.
- **Least-sure calls:** the phone header as its own role instead of `--primary`; the other header actions collapsing into `⋯` on a page with a lead; §5 applying to every phone surface without opt-in.
