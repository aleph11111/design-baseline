/**
 * phone-thread-demo.tsx — gallery demo for `phone-thread` (`#/phone/phone-thread`).
 * Default: a thread with a pending and a failed message, composer live.
 * Hash variants show the other documented states (living-demos convention):
 * `?variant=empty`, `send-pending`, `send-error`, `loading`, `error`.
 */
import * as React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PhoneThread, type PhoneThreadMessage } from "@/components/archetypes/phone-thread";
import { demoParam } from "./demoParam";

type Variant = "thread" | "empty" | "send-pending" | "send-error" | "loading" | "error";

const THREAD: PhoneThreadMessage[] = [
  { id: "m1", own: false, author: "Practice team", body: "Hello! Your results are in. Do you have time for a short call this week?", sentAt: "Mon 09:12", meta: "About: lab results" },
  { id: "m2", own: true, body: "Thursday afternoon works for me.", sentAt: "Mon 09:40" },
  { id: "m3", own: false, author: "Practice team", body: "Great, Thursday 15:00. We will call the number on file.", sentAt: "Mon 09:44" },
  { id: "m4", own: true, body: "Perfect, thank you.", sentAt: "Mon 09:51" },
];

function variantFromHash(): Variant {
  const v = (demoParam("variant") ?? demoParam("state")) as Variant | undefined;
  return v && ["empty", "send-pending", "send-error", "loading", "error"].includes(v) ? v : "thread";
}

export function PhoneThreadDemo(): React.ReactElement {
  const variant = variantFromHash();
  const [topic, setTopic] = React.useState("results");
  const [draft, setDraft] = React.useState(variant === "send-pending" || variant === "send-error" ? "Can we move it to Friday?" : "Hello, I have a question about my results.");
  const [messages, setMessages] = React.useState<PhoneThreadMessage[]>(() => {
    if (variant === "empty" || variant === "loading" || variant === "error") return [];
    if (variant === "send-pending") return [...THREAD, { id: "p", own: true, body: "Can we move it to Friday?", pending: true }];
    if (variant === "send-error") return [...THREAD, { id: "f", own: true, body: "Can we move it to Friday?", failed: true, onRetry: () => {} }];
    return [...THREAD, { id: "m5", own: true, body: "One more question about the invoice.", failed: true, onRetry: () => {} }];
  });
  return (
    <PhoneThread
      title="Messages"
      back={{ onBack: () => {} }}
      messages={messages}
      notice={
        <p role="note" className="mb-3 rounded-md border bg-muted px-3 py-2 text-xs text-muted-foreground">
          We usually reply within one working day. In an emergency call 112.
        </p>
      }
      isLoading={variant === "loading"}
      error={variant === "error" ? new Error("Messages could not be loaded.") : undefined}
      onRetry={() => {}}
      composer={{
        extra: (
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger aria-label="Topic" className="min-h-11 w-28 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="results">Results</SelectItem>
              <SelectItem value="invoice">Invoice</SelectItem>
            </SelectContent>
          </Select>
        ),
        value: draft,
        onChange: setDraft,
        pending: variant === "send-pending",
        error: variant === "send-error" ? "Message not sent. Check your connection and try again." : undefined,
        onSend: () => {
          setMessages((m) => [...m, { id: `n${m.length}`, own: true, body: draft.trim(), sentAt: "now", meta: `About: ${topic === "invoice" ? "invoice" : "results"}` }]);
          setDraft("");
        },
      }}
    />
  );
}
