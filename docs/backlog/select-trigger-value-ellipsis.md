---
area: ui
opened: 2026-12-01
status: ready
value: normal
conventional_hours: 2
conventional_hours_by: agent
model: sonnet
model_reason: "established cause (line-clamp-1 clamps vertically only) and a one-class fix at the shared point; follows the existing select.tsx truncation pattern"
gate:
  score: 5
  passed: [title, context, what-to-do, acceptance, related]
  failed: []
  graded_at: 2026-12-01T00:00:00Z
---

# SelectTrigger value text clips instead of ellipsizing

## Context

`selectTriggerVariants` in `src/components/ui/select.tsx` gives the value span `[&>span:not([data-joined-label])]:line-clamp-1`. `line-clamp` limits lines vertically only, so a value wider than the trigger (one long word such as 'Standardkontenrahmen', or any value once the `lg` touch step switches the trigger to `text-base` on a phone) is cut mid-glyph with no ellipsis, and `checkPageInvariants` reports `textClip` on the span. Seen in controlling-app at v0.79.0 on phone: admin/users role select `w-[150px]` ('Administrator' 102px in a 100px span), workspace/pnl-builder year select `w-20` ('2025' 37px in 30px), assets/[id] `SelectField` ('SKR03 - Standardkontenrahmen' 181px in 100px). The consumer worked around it by widening triggers below `sm` (controlling-app PR #2770). The same selector also matches the content-fit `data-option-ghost` spans, which must keep their max-content width.

## What to do

- [ ] Before editing, grep every caller of the touched function / query pattern; fix at the shared point, not only the call site this report names.
- [ ] In `selectTriggerVariants` (`src/components/ui/select.tsx`), replace `line-clamp-1` on the value span with `truncate min-w-0` (overflow-hidden + text-ellipsis + whitespace-nowrap), so one long word ellipsizes at every size step.
- [ ] Confirm the content-fit `data-option-ghost` spans (same selector) still size the trigger to the widest option, and the joined-label grid path (`minmax(0,1fr)` value column) still ellipsizes the value.
- [ ] Add a unit case to `src/components/ui/select.test.tsx` and a real-Chrome case (extend `scripts/check-joined-label.mjs` or `scripts/check-app-header-phone.mjs`, living-demo convention) rendering an over-long single-word value in a fixed-width trigger at the `lg` step on the phone viewport, asserting the span's `scrollWidth` exceeds `clientWidth` with `text-overflow: ellipsis` and that `checkPageInvariants` reports no `textClip`.
- [ ] Bump the package version and note the fix the same way recent select fixes did.

## Acceptance

- An over-long value in a fixed-width `SelectTrigger` at the `lg` step shows an ellipsis and `checkPageInvariants` reports no `textClip` on its value span.
- Every `SelectTrigger` variant (default, `sm`, `lg`, joined-label, fixed-box, content-fit) ellipsizes an over-long value; no other trigger path still clips mid-glyph.
- A content-fit select at desk width is unchanged: it still shows its longest option with no ellipsis and keeps its width across selection changes.

## Related

- [[select-trigger-content-fit-overflows-container]] — capped the content-fit trigger at its container and relies on the value ellipsizing
- [[invariants-textclip-phone-demos]] — the `textClip` invariant that reports this clip
- [[joined-label-text-title-attr]] — joined-label truncation in the same trigger
