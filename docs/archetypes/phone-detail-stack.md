---
key: Pd
slug: phone-detail-stack
kind: phone-page
version: 1.3
promoted_from: fleet synthesis (consumer evidence listed in MANIFEST.json)
promoted_at: 2026-12-10
source_spec_version: n/a (fleet synthesis — no single source spec)
status: locked
---

# Archetype Pd — phone-detail-stack

A **read-only record on the phone surface**: a vertical stack of cards, each a
titled group of label/value facts with an optional status chip, under the phone
back header, with at most one primary action pinned above the bottom
navigation. A phone-surface page kind ([ADR-0019](../adr/0019-phone-surface-two-surface-model.md)):
it renders through the phone frame inside the phone shell, never the work
surface's page frame.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/phone-detail-stack`; the prop surface is the API and the sandbox demo (`src/examples/phone-detail-stack-demo.tsx`) is the gallery reference.

## When to use it (and when not)

- **Use** on a phone-surface route that shows one record to read on the move:
  an item, a lot, a storage location, a step of a plan, an asset's status.
- **Also** for one record seen as groups: a plan of phases, each a card of
  tappable step rows, finished phases collapsed, with a collapsible card of
  changes below.
- **Also** for a prose explanation: a hint card, headed text, one closed
  disclosure of long-form text and a cost card, with no action.
- **Not** for finding a record by typing (the phone lookup list), for editing
  one (the phone task form), or for a record with many columns or side panels
  (that stays on the work surface).

## Structure

1. **Header** — the record's name as the page title, and a back control when
   the page was reached from another page. Optionally a line above the title:
   who the screen is from, plus one or two small session actions. The line
   scrolls away, the title row stays.
2. **Card stack** — one card per group of facts, in reading order. A card has:
   - a **title** naming the group (or the record itself, for the first card);
   - an optional **status chip** — the group's state in words;
   - a **body** of **facts** (label/value pairs, label left, value right; a
     long value wraps inside its row and never widens the page), of **link
     rows**, or both, facts first. A link row is a tappable line with a status
     icon, a label, optional secondary text, and a destination; the icon
     follows the shared status tone, and its state is also given in words for
     assistive tech;
   - optionally free **content**: consumer-supplied prose (short text with
     headings), after the facts and rows. It wraps inside the card and never
     widens the page;
   - optionally **collapsible**: the header is a toggle that shows and hides
     the body and announces its expanded state. A collapsible card is open
     unless it says otherwise, so a finished group can start closed. A
     collapsible card reports each open or close to the consumer, so a
     **disclosure** of long-form text (a closed collapsible content card) is
     observable.
3. **Action bar** (optional) — exactly one primary action, pinned to the lower
   edge inside the safe area, on a phone above the navigation. No secondary action: a read-only
   record has one next step or none.

## Decision rules

- **Status tone** (derived, never chosen per page): the chip's tone follows the
  record state it names — a routine state → default; a problem the user must
  resolve → warning; a failed or blocked state → danger; complete → success.
  An omitted tone is default, the answer for a routine state. This is the
  shared workflow tone, so a state reads the same here as on the work queue.
- **Collapsing**: use it for groups the user rarely needs reopened (finished
  phases, history), never for the one group the page exists to show.
- **Action bar**: present only when the record has one next step the user takes
  from here; absent otherwise. It shows only once the record has loaded — not
  while loading, on a load error, or when the record is empty.
- **Action pending/error**: a running action shows pending on its button; its
  error shows inline above the bar, and the bar stays.

## States

Loading, empty and error render through the shared state view in the page
body, under the header — never a full-page spinner, and the header title stays
in every state. The error state offers a retry when the page can retry.

## Touch

Every tap target (back control, action, retry, link row, collapsible header) measures at least 44px.
