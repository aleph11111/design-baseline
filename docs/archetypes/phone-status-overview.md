---
key: Ps
slug: phone-status-overview
kind: phone-page
version: 1.3
promoted_from: see MANIFEST.json entry
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec - single-consumer shape kept under the baseline-first rule)
status: locked
---

# Archetype Ps — phone-status-overview

A **read-only phone screen that says where something stands**: an optional
progress header over an ordered stack of cards, each card telling one part of
the status and offering its own next steps. It is the phone surface's "how is
my case going" home — a patient's treatment, an applicant's file, an order in
progress. It differs from phone-kpi-summary (figures to drill into, no actions)
and phone-detail-stack (label/value facts of one record, one pinned action).

> **Binding.** The binding is the shipped, typed export — import
> `design-baseline/archetypes/phone-status-overview`. The prop surface is the
> API; the sandbox demo (`src/examples/phone-status-overview-demo.tsx`) is the
> gallery reference, viewed on its phone route.

## Roles

- **Header surface.** The line, the title and the progress share one surface,
  which a project may fill with its brand's header role. Only the title row
  stays while the screen scrolls.
- **Line above the title.** Optional: who the screen is from, plus one or two
  small session actions (switch person, sign out).
- **Progress.** Optional, under the title: the current phase as one readable
  label, which is also the accessible name, with either the real steps drawn
  as a path or a completion value drawn as a bar. Use the steps whenever they
  are known. An optional context line under it says what comes next.
- **Cards.** An ordered stack, top to bottom, in one column on a phone. From
  tablet width up two columns: the first fills, then the second, so reading
  and focus order stay the given order. Each card has an
  optional title, an optional short note and an optional free body (a compact
  chart, a small diagram) that must fit the phone column without scrolling
  sideways. The note is clamped to a few lines: a long note never pushes the
  card's actions out of view.
- **Card actions.** A plain card carries zero, one or two actions of its own
  (details, reschedule). Each action is one touch target at or above the phone
  touch minimum. The consumer routes them. An action that
  navigates carries a destination and is a real link (open in a new tab, link
  role, long-press menu); an action with only a handler is a button. A disabled
  or pending destination action is not navigable. The consumer may supply its
  router's own link for destinations; the default is a plain anchor.
- **Decision card.** A card may be accented to ask the user one real question;
  an accented card always has a title and exactly one call to action. Accent
  means "a decision is waiting", never decoration.
- **Header actions.** Icon actions (switch person, sign out) sit in the sticky
  screen header, right of the title, and stay visible while the cards scroll.
- **Read-only.** No bottom action bar and no editing on this screen; every
  change happens behind a card's action.
- **Chrome.** The screen is a phone page: header with the screen title (and a
  back control when it is not a home), the phone surface's
  navigation. It
  renders as the one phone archetype of its route and nothing else wraps it.

## States

The screen has four states, each shown in the demo: content, loading, empty
(no cards and no progress) and error (with retry). Loading, empty and error
render through the shared state view, so their copy and layout match every
list archetype; copy is overridable per call site, never baked in a language.

## Forbidden

- A third action on a card, or a decision card without its one call to action.
- A bottom action bar, or write controls inside a card body.
- A hand-built card, progress header or practice band beside the archetype's own.
- A page importing the phone frame directly: the archetype is the shell.
