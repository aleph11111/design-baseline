---
key: PTf
slug: phone-task-form
kind: phone-page
version: 1.2
promoted_at: 2026-12-10
source_spec_version: n/a (no source spec — phone-surface family synthesis, docs/superpowers/plans/2026-12-10-phone-surface-archetype-family-design.md)
status: locked
---

# Archetype PTf — Phone task form

## Purpose

A **phone task form** is one short task done on a phone: enter the fields,
tap the one primary action, see it succeed or fail without losing the action.
Its defining rule: **the primary action is always within thumb reach.** It is
pinned in the phone frame's action bar on the lower edge, while the
fields scroll; it shows its own pending state, and a failure is reported right
above it. The action bar never disappears.

It is a phone-surface archetype (ADR-0019): it renders inside the phone
surface's shell and frame, never the work surface's page frame. The provenance
(the consumer pages that evidence the shape) is the MANIFEST entry's
`promoted_from`.

Pick it over its neighbours:

- **phone-detail-stack** — a read-only record with an optional action. When
  the user types into fields, it is this archetype.
- **phone-thread** — a composer pinned to the bottom of a conversation. A
  single message box under a message history is the thread, not a task form.
- **form-page** — the work-surface form. A phone route never renders it.

> **Binding.** The baseline binding for this archetype is the shipped, typed export — import `design-baseline/archetypes/phone-task-form`; the prop surface is the API and the sandbox demo (`src/examples/phone-task-form-demo.tsx`) is the gallery reference.

---

## Structure

From top to bottom, inside the phone shell:

1. **Header** — the task as the title, with an optional back control. Sticky
   at the top of the screen. Optionally a line above the title (who the screen
   is from, one or two small session actions), which scrolls away. A
   **decision**'s header reads the attention role.
2. **Fields** — one column, in reading order. Each field is a label above its
   control. No side-by-side fields, no multi-column grid, no sections with
   their own save.
3. **Action bar** — one primary action (it submits the form) and at most one
   secondary action (cancel, skip). Sticky on the lower edge, on a phone above the navigation, inside
   the safe area. An inline error line sits at the top of the bar when the
   last submit failed.

## Decision rule: entry or decision

A task is an **entry** (the default) or a **decision**. It is a decision when
both hold:

- submitting records the user's choice between options offered to them, and
- someone waits for that choice.

Everything else is an entry: entering or editing data, however urgent, and
picking a value from a list as one field among others. The kind is a fact
about the task, never a way to make a form stand out.

## States

| State | Fields | Action bar |
| --- | --- | --- |
| **Idle** | shown, editable | primary enabled |
| **Pending** (submit in flight) | shown | the primary shows a spinner and its pending label ("Saving…"), is disabled and busy; the bar stays in place |
| **Error** (submit failed) | shown, values kept | the message renders inline above the buttons, announced as an alert; the primary is enabled again so the user can resubmit; the bar stays |
| **Loading** (the form's own data is loading) | replaced by the shared loading plane | shown, primary disabled |
| **Empty** (the task's input is missing, e.g. nothing picked yet) | replaced by the shared empty plane, with at most one action that leads to the missing input | shown, primary disabled |
| **Load error** | replaced by the shared error plane with a retry | shown, primary disabled |

Rules:

- A submit error and a load error are two different things. A submit error
  goes into the action bar's error line and keeps the fields. A load error
  replaces the fields with the error plane. Never show a submit failure as a
  full-screen error, and never replace the fields while a submit is pending.
- The pending label is supplied by the consumer in any language other than
  English. The English default derives from the action's label.
- Clear the submit error when the user resubmits.
- No full-page spinner, ever. Loading is the shared loading plane inside the
  body; the header and the action bar stay.

## Locks

- Exactly one primary action, in the action bar. No submit button inside the
  fields.
- The action bar is always rendered (all six states above).
- One column at every width. The form never widens into a grid.
- Content never scrolls under the action bar or the navigation.

## Responsive behaviour

Designed for the phone and checked there strictly. From tablet width up the
fields and the action bar keep to one column of at most 640px, and the
navigation is at the top; the action bar stays on the lower edge.

## Touch

Every tap target, including each field's control and both action buttons, is
at least 44px tall. The phone shell's touch control density supplies this to
every control that does not choose a size; a field that picks a smaller size
breaks the lock.

## Forbidden patterns

- A hand-rolled sticky footer for the submit button (the shape this archetype
  retires).
- Hiding or unmounting the action bar while pending or on error.
- A toast as the only report of a failed submit.
- A second primary action, or more than one secondary action.

## Acceptance gate

- The demo renders a single-column form with the primary action pinned in the
  action bar, which stays visible while the form scrolls.
- While submitting, the button shows pending and the bar remains; on error the
  message renders inline above the bar and the bar does not disappear.
- The action bar sits inside the safe area on the lower edge, on a phone above the navigation.
- Every tap target measures at least 44px at the phone device.

## Version log

- **1.2** (2026-12-25) — says how the form behaves from tablet width up. It used
  to say a phone route is not rendered there.
- **1.1** (2026-12-25) — a task names its kind, entry or decision; a decision's
  header reads the attention role. Optional line above the title. Additive.
- **1.0** (2026-12-10) — first release: idle, pending, error, loading, empty
  and load-error states; primary pinned in the action bar.
