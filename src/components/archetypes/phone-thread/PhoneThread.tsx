"use client";
import * as React from "react";
import { PhoneFrame, type PhoneFrameProps } from "../../layout/PhoneFrame";
import { Button } from "../../ui/button";
import { Textarea } from "../../ui/textarea";
import { cn } from "../../../lib/utils";
import { useLabels } from "../../../lib/labels";
import { ListStateView, type ListStateLabels } from "../shared/ListStateView";
import { resolveListState } from "../shared/resolveListState";

export type PhoneThreadMessage = {
  id: string;
  /** The person's own message: renders on the end side; otherwise on the start side. */
  own?: boolean;
  /** Sender name, shown above a message that is not `own`. */
  author?: string;
  body: React.ReactNode;
  /** Preformatted time ("09:41", "Yesterday"); the consumer formats. */
  sentAt?: React.ReactNode;
  /** Still sending. */
  pending?: boolean;
  /** Not sent; shows `onRetry`. */
  failed?: boolean;
  onRetry?: () => void;
  /** A line on the status row (e.g. the message's topic); shown in every send state. */
  meta?: React.ReactNode;
};

export type PhoneThreadProps = {
  title: React.ReactNode;
  back?: PhoneFrameProps["back"];
  /** Oldest first; the newest message renders at the bottom. */
  messages: PhoneThreadMessage[];
  /** A banner above the thread (e.g. response time, emergency number); shown in every state. */
  notice?: React.ReactNode;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  composer: {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    /** A send in flight: the send button shows its spinner; the field stays. */
    pending?: boolean;
    /** A failed send, shown inline above the field; the bar stays. */
    error?: React.ReactNode;
    /** Field label (screen readers) and placeholder. Default "Message". */
    label?: string;
    sendLabel?: string;
    /** An extra control beside the field in the action bar (e.g. a topic select); must meet the 44px tap-target floor. */
    extra?: React.ReactNode;
  };
  emptyMessage?: string;
  stateLabels?: ListStateLabels;
  /** Marks a failed message's status line. Default "Not sent". */
  failedLabel?: string;
  /** Marks a pending message's status line. Default "Sending…". */
  pendingLabel?: string;
};

/**
 * `phone-thread`: a chronological message thread, newest at the bottom, with a
 * composer pinned in the phone action bar (ADR-0019). Renders through
 * `PhoneFrame`; the consumer owns the data and the send.
 */
export function PhoneThread({
  title,
  back,
  messages,
  notice,
  isLoading,
  error,
  onRetry,
  composer,
  emptyMessage = "No messages yet",
  stateLabels,
  failedLabel = "Not sent",
  pendingLabel = "Sending…",
}: PhoneThreadProps): React.ReactElement {
  const L = useLabels();
  const formId = React.useId();
  const phase = resolveListState({
    isLoading,
    error,
    isEmpty: messages.length === 0,
  });
  const label = composer.label ?? "Message";

  // Keep the newest message in view: scroll the page to its end (the action bar is
  // last in flow, so the end shows the last message just above it).
  React.useEffect(() => {
    if (phase === "content")
      window.scrollTo?.({ top: document.documentElement.scrollHeight });
  }, [phase, messages.length]);

  const field = (
    <Textarea
      form={formId}
      rows={1}
      aria-label={label}
      placeholder={label}
      value={composer.value}
      onChange={(e) => composer.onChange(e.target.value)}
      className={cn(
        "max-h-32 min-h-11 resize-none",
        composer.extra ? "min-w-0 flex-1" : undefined,
      )}
    />
  );
  const canSend = composer.value.trim().length > 0 && !composer.pending;
  return (
    <PhoneFrame
      title={title}
      column="form"
      back={back}
      actions={{
        primary: {
          label: composer.sendLabel ?? "Send",
          type: "submit",
          form: formId,
          pending: composer.pending,
          disabled: !canSend,
        },
        error: composer.error,
        lead: composer.extra ? (
          <div className="flex items-end gap-2">
            {composer.extra}
            {field}
          </div>
        ) : (
          field
        ),
      }}
    >
      {/* Empty on purpose: the composer field and the send button live in the action bar, so they join this form by id. */}
      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) composer.onSend();
        }}
      />
      {notice}
      {phase === "content" ? (
        <ul data-slot="phone-thread-messages" className="flex flex-col gap-3">
          {messages.map((m) => {
            const mine = m.own === true;
            return (
              <li
                key={m.id}
                className={cn(
                  "flex flex-col gap-1",
                  mine ? "items-end" : "items-start",
                )}
              >
                {!mine && m.author && (
                  <span className="text-xs text-muted-foreground">
                    {m.author}
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm",
                    mine
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground",
                    m.pending && "opacity-60",
                  )}
                >
                  {m.body}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {m.meta}
                  {m.pending && <span>{pendingLabel}</span>}
                  {m.failed && (
                    <span className="text-status-danger-fg">{failedLabel}</span>
                  )}
                  {!m.pending && !m.failed && m.sentAt}
                  {m.failed && m.onRetry && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-11 px-3"
                      onClick={m.onRetry}
                    >
                      {L.retry}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ListStateView
          phase={phase}
          error={error}
          onRetry={onRetry}
          labels={stateLabels}
          emptyMessage={emptyMessage}
        />
      )}
    </PhoneFrame>
  );
}
