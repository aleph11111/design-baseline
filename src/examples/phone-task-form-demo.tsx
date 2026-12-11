import * as React from "react";
import { PhoneTaskForm } from "@/components/archetypes/phone-task-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * phone-task-form — every documented state, live:
 * - idle (default, the pixel baseline): a single-column form, Save pinned in the action bar;
 * - pending → inline error: the first Save runs ~1.2s, then fails with an inline error above
 *   the bar (the bar stays); the next Save succeeds and resets the form;
 * - loading / empty / load error: the demo chips under the fields switch the form's load state
 *   through the shared state view; loading resolves on its own, empty and error lead back.
 */
type Load = "content" | "loading" | "empty" | "error";

const FIELDS: [string, string, string?][] = [
  ["set", "Set number", "75192"],
  ["name", "Name", "Millennium Falcon"],
  ["qty", "Quantity", "1"],
  ["condition", "Condition", "Used, complete"],
  ["box", "Storage box", "A-12"],
  ["price", "Purchase price", "420.00"],
];

export function PhoneTaskFormDemo(): React.ReactElement {
  const [load, setLoad] = React.useState<Load>(() => (/[?&]state=(loading|empty|error)/.exec(window.location.hash)?.[1] as Load | undefined) ?? "content");
  const pinned = React.useRef(load !== "content");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const failNext = React.useRef(true);

  React.useEffect(() => {
    if (load !== "loading" || pinned.current) return;
    const t = setTimeout(() => setLoad("content"), 1500);
    return () => clearTimeout(t);
  }, [load]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setError(undefined);
    setPending(true);
    setTimeout(() => {
      setPending(false);
      if (failNext.current) setError("Storage box A-12 is full. Pick another box and save again.");
      else form.reset();
      failNext.current = !failNext.current;
    }, 1200);
  };

  return (
    <PhoneTaskForm
      title="New lot"
      back={{ onBack: () => {} }}
      onSubmit={onSubmit}
      submit={{ label: "Save lot", pendingLabel: "Saving lot…", pending }}
      error={error}
      state={{
        phase: load,
        error: new Error("Could not load the lot's sets. Check the connection."),
        onRetry: () => setLoad("content"),
        emptyMessage: "No set picked yet. Scan or search a set first.",
        emptyAction: <Button onClick={() => setLoad("content")}>Pick a set</Button>,
      }}
    >
      {FIELDS.map(([id, label, value]) => (
        <div key={id} className="flex flex-col gap-2">
          <Label htmlFor={id}>{label}</Label>
          <Input id={id} name={id} defaultValue={value} inputMode={id === "qty" || id === "price" ? "decimal" : undefined} />
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={3} placeholder="Missing parts, damage…" />
      </div>
      <fieldset className="mt-2 flex flex-col gap-2 rounded-lg border border-dashed p-3">
        <legend className="px-1 text-xs text-muted-foreground">Demo: load states</legend>
        <Button type="button" variant="outline" onClick={() => { pinned.current = false; setLoad("loading"); }}>Show loading</Button>
        <Button type="button" variant="outline" onClick={() => setLoad("empty")}>Show empty</Button>
        <Button type="button" variant="outline" onClick={() => setLoad("error")}>Show load error</Button>
      </fieldset>
    </PhoneTaskForm>
  );
}
