---
area: archetypes
opened: '2026-12-05'
status: ready
value: normal
conventional_hours: 4
conventional_hours_by: agent
gate:
  score: 5
  passed: [title, context, what_to_do, acceptance, related]
  failed: []
  graded_at: '2026-12-05T00:00:00Z'
---

# ComboboxField joined label inside a toolbar band

## Context

`ComboboxField` in `src/components/archetypes/raw-combobox/combobox-field.tsx` (v0.85.0) always stacks its label via `FieldLabel`; its header comment lists "the toolbar-band joined label" as scoped out (lines 47–48). `SelectTrigger` in `src/components/ui/select.tsx` already renders a joined label through its `label` prop inside a toolbar band (`data-joined-label`, `useInToolbarBand`, `JOINED_LABEL_CLASS`, `JoinedLabelText`, content-fit grid). A consumer toolbar mixing both (company-finder Trefferliste: Prio/Status/Segment selects plus the Ort `ComboboxField`) renders an uneven row at 1440 px, because the combobox is taller (stacked label above the trigger) than its joined-label siblings.

## What to do

- [ ] In `ComboboxField`, when `useInToolbarBand()` is true, render the label joined inside the trigger (same `data-joined-label` span, `JOINED_LABEL_CLASS`, `JoinedLabelText`, and grid/`minmax(0,1fr)` column rules as `SelectTrigger`) instead of the stacked `FieldLabel`.
- [ ] Keep the stacked `FieldLabel` outside a band (forms), and keep `aria-labelledby` pointing at the label id in both renderings.
- [ ] Reuse the shared joined-label pieces from `src/components/ui/toolbar-band.tsx` rather than copying classes; drop the "scoped out" toolbar clause from the header comment.
- [ ] Add a gallery demo of the combobox in a toolbar band beside selects (per the living-demos convention) and extend the viewport/screenshot checks if the demo is new.

## Acceptance

- In a toolbar band the combobox shows its label joined in the trigger, and the row height matches sibling `SelectTrigger`s at desk27/laptop14/phone.
- Outside a band the label still stacks above the trigger and the trigger stays `aria-labelledby` the label.
- The popover trigger's accessible name still equals the label text in both renderings (test asserts it).

## Related

- [[joined-label-shrinks-before-value]]
- [[select-trigger-content-fit-width]]
- [[raw-combobox-searchable-single-select]]
- [[select-trigger-value-ellipsis]]
