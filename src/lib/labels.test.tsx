import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BaselineLabelsProvider, labelsDe, labelsEn } from "./labels";
import { StateView } from "../components/ui/state-view";
import { ErrorBoundary } from "../components/ui/error-boundary";
import { SearchInput } from "../components/ui/search-input";
import { ConfirmationDialog } from "../components/ui/confirmation-dialog";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { WizardStepper } from "../components/archetypes/import-wizard";
import { FeedbackButton } from "../components/layout/FeedbackButton";
import { KeyValueRow } from "../components/archetypes/detail-overview";
import { PhoneDecisionQueueShell } from "../components/archetypes/phone-decision-queue";
import { PhoneDocumentView } from "../components/archetypes/phone-document-view";
import { PhoneLookupList } from "../components/archetypes/phone-lookup-list";
import { PhoneThread } from "../components/archetypes/phone-thread";
import { StatementTable, StatementRow } from "../components/archetypes/statement-with-filters";

afterEach(() => {
  cleanup();
  document.documentElement.lang = "";
});

const de = (ui: React.ReactElement) =>
  render(<BaselineLabelsProvider labels={labelsDe}>{ui}</BaselineLabelsProvider>);

function Boom(): React.ReactElement {
  throw new Error("");
}

describe("BaselineLabelsProvider — de preset", () => {
  it("StateView renders German loading / error / empty / retry", () => {
    de(<StateView variant="loading" />);
    expect(screen.getByText("Wird geladen…")).toBeTruthy();
    cleanup();
    de(<StateView variant="error" error={1} onRetry={() => {}} />);
    expect(screen.getByText("Ein Fehler ist aufgetreten")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toBeTruthy();
    cleanup();
    de(<StateView variant="empty" />);
    expect(screen.getByText("Noch keine Einträge")).toBeTruthy();
  });

  it("ErrorBoundary (class component) reads the provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try { de(<ErrorBoundary><Boom /></ErrorBoundary>); } finally { spy.mockRestore(); }
    expect(screen.getByText("Ein Fehler ist aufgetreten")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toBeTruthy();
  });

  it("SearchInput, ConfirmationDialog, Dialog close, WizardStepper", () => {
    de(<SearchInput value="q" clearable />);
    expect(screen.getByRole("searchbox", { name: "Suchen" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Suche löschen" })).toBeTruthy();
    cleanup();
    de(<ConfirmationDialog isOpen onClose={() => {}} onConfirm={() => {}} title="t" description="d" />);
    expect(screen.getByRole("button", { name: "Bestätigen" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Abbrechen" })).toBeTruthy();
    cleanup();
    de(
      <Dialog open>
        <DialogContent><DialogTitle>t</DialogTitle><DialogDescription>d</DialogDescription></DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Schließen" })).toBeTruthy();
    cleanup();
    de(<WizardStepper steps={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} current={1} />);
    expect(screen.getByText("(abgeschlossen)")).toBeTruthy();
    expect(screen.getByText("(aktuell)")).toBeTruthy();
  });
});

describe("override precedence", () => {
  it("omitting the provider renders the English default", () => {
    render(<StateView variant="error" error={1} onRetry={() => {}} />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.getByText("Something went wrong")).toBeTruthy();
  });

  it("a per-call prop beats the preset", () => {
    de(<StateView variant="error" error={1} onRetry={() => {}} retryLabel="Nochmal" labels={{ error: "Hoppla" }} />);
    expect(screen.getByRole("button", { name: "Nochmal" })).toBeTruthy();
    expect(screen.getByText("Hoppla")).toBeTruthy();
    cleanup();
    de(<ConfirmationDialog isOpen onClose={() => {}} onConfirm={() => {}} title="t" description="d" confirmText="Ja" cancelText="Nein" />);
    expect(screen.getByRole("button", { name: "Ja" })).toBeTruthy();
    cleanup();
    de(<SearchInput clearable value="q" clearLabel="Weg" />);
    expect(screen.getByRole("button", { name: "Weg" })).toBeTruthy();
    cleanup();
    de(<WizardStepper steps={[{ key: "a", label: "A" }]} current={0} stateLabels={{ current: "jetzt" }} />);
    expect(screen.getByText("(jetzt)")).toBeTruthy();
  });

  it("ErrorBoundary props beat the preset", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try { de(<ErrorBoundary title="Mist" description="kaputt" retryLabel="Noch mal"><Boom /></ErrorBoundary>); } finally { spy.mockRestore(); }
    expect(screen.getByText("Mist")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Noch mal" })).toBeTruthy();
  });
});

describe("default copy follows <html lang> without a provider", () => {
  const noop = () => {};
  const composer = { value: "", onChange: noop, onSend: noop };
  const upload = {
    categories: [{ value: "a", label: "A" }], category: "", onCategoryChange: noop, file: null, onFileChange: noop, onSubmit: noop,
  };
  const lookup = { title: "T", onQueryChange: noop, results: [] };
  const queue = { title: "T", getKey: String, renderCard: String, onDecide: noop, decisions: [{ id: "y", label: "Y", swipe: "right" }] as const };
  type L = typeof labelsEn;
  const cases: [string, React.ReactElement, (l: L) => string[]][] = [
    ["ErrorBoundary", <ErrorBoundary><Boom /></ErrorBoundary>, (l) => [l.errorTitle, l.errorUnexpected, l.retry]],
    ["KeyValueRow missing", <KeyValueRow label="x" missing />, (l) => [l.valueMissing]],
    [
      "KeyValueRow contested",
      <KeyValueRow label="x" value="1" provenance={{ source: "CRM" }} alternatives={[{ value: "2" }]} />,
      (l) => [l.valueContested, `${l.valueSource}: CRM`],
    ],
    ["FeedbackButton", <FeedbackButton appName="a" version="1" userId="u" userRole="r" onSubmit={async () => {}} />, (l) => [l.feedbackTitle]],
    ["PhoneLookupList idle", <PhoneLookupList {...lookup} query="" />, (l) => [l.lookupIdle]],
    ["PhoneLookupList no match", <PhoneLookupList {...lookup} query="q" />, (l) => [l.noMatches]],
    ["PhoneThread empty", <PhoneThread title="T" messages={[]} composer={composer} />, (l) => [l.threadEmpty, l.message, l.send]],
    [
      "PhoneThread send states",
      <PhoneThread title="T" messages={[{ id: "1", body: "a", pending: true }, { id: "2", body: "b", failed: true }]} composer={composer} />,
      (l) => [l.sending, l.notSent],
    ],
    [
      "PhoneDocumentView upload",
      <PhoneDocumentView documents={[]} upload={upload} />,
      (l) => [l.documents, l.upload, l.category, l.chooseCategory, l.file],
    ],
    ["PhoneDocumentView uploading", <PhoneDocumentView documents={[]} upload={{ ...upload, pending: true }} />, (l) => [l.uploading]],
    [
      "PhoneDocumentView open",
      <PhoneDocumentView documents={[]} onOpen={noop} onClose={noop} open={{ title: "D", url: "/d.pdf" }} />,
      (l) => [l.share, l.download, l.openPdf],
    ],
    ["PhoneDecisionQueueShell", <PhoneDecisionQueueShell {...queue} items={["a"]} total={3} onUndo={noop} />, (l) => [l.undo, l.queueRemaining(1, 3)]],
    ["PhoneDecisionQueueShell done", <PhoneDecisionQueueShell {...queue} items={[]} />, (l) => [l.queueDone]],
    [
      "StatementTable",
      <StatementTable columns={["", "2026"]} highlightColumns={[1]}><StatementRow tier="leaf" label="Rent" cells={["1"]} /></StatementTable>,
      (l) => [l.highlightedPeriod],
    ],
  ];

  it.each(cases)("%s", (_name, ui, expected) => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      for (const [lang, l] of [["de", labelsDe], ["", labelsEn]] as const) {
        document.documentElement.lang = lang;
        const { container } = render(ui);
        const names = [...container.querySelectorAll("*")].flatMap((e) => [e.textContent ?? "", e.getAttribute("aria-label") ?? ""]);
        for (const text of expected(l)) expect(names.some((n) => n.includes(text)), text).toBe(true);
        cleanup();
      }
    } finally {
      spy.mockRestore();
    }
  });

  it("the feedback dialog", () => {
    document.documentElement.lang = "de";
    render(<FeedbackButton appName="a" version="1" userId="u" userRole="r" onSubmit={async () => {}} />);
    fireEvent.click(screen.getByRole("button", { name: labelsDe.feedbackTitle }));
    expect(screen.getByText(labelsDe.feedbackDescription)).toBeTruthy();
    expect(screen.getByLabelText(labelsDe.feedbackField)).toBeTruthy();
    expect(screen.getByRole("button", { name: labelsDe.send })).toBeTruthy();
  });

  it("a per-call label still wins", () => {
    document.documentElement.lang = "de";
    render(<PhoneThread title="T" messages={[]} emptyMessage="Leer" composer={{ ...composer, sendLabel: "Los" }} />);
    expect(screen.getByText("Leer")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Los" })).toBeTruthy();
  });
});
