// Scaffolded by `design-baseline new-page editable-table __Name__`.
// Contract: node_modules/design-baseline/docs/archetypes/editable-table.md
import { useState } from "react";
import {
  EditableTableShell,
  useCellDrafts,
  type CellChange,
  type EditableColumn,
} from "design-baseline/archetypes/editable-table";

type __Name__Row = { id: string; name: string; price: string };

// TODO: replace with the page's real data and save hooks.
function use__Name__Rows(): {
  rows: __Name__Row[];
  isLoading: boolean;
  error: unknown;
  refetch: () => void;
  save: (changes: CellChange[]) => Promise<void>;
} {
  return { rows: [], isLoading: false, error: null, refetch: () => {}, save: async () => {} };
}

const columns: EditableColumn<__Name__Row>[] = [
  { key: "name", header: "Name", isIdentifier: true, cell: (r) => r.name },
  {
    key: "price",
    header: "Price",
    align: "right",
    cell: (r) => r.price,
    edit: { label: (r) => `Price of ${r.name}` },
  },
];

export function __Name__Page() {
  const { rows, isLoading, error, refetch, save } = use__Name__Rows();
  const [isSaving, setIsSaving] = useState(false);
  const drafts = useCellDrafts({
    stored: (rowId) => rows.find((r) => r.id === rowId)?.price ?? "",
    validate: ({ text }) => (/^\d+(\.\d{1,2})?$/.test(text) ? undefined : "Enter a price like 4.50"),
  });

  return (
    <EditableTableShell<__Name__Row>
      title="__Name__"
      rows={rows}
      columns={columns}
      getRowId={(r) => r.id}
      drafts={drafts}
      isSaving={isSaving}
      onSave={(changes) => {
        setIsSaving(true);
        // TODO: report a failed save; the drafts stay open until it succeeds.
        void save(changes)
          .then(() => drafts.discard(changes))
          .finally(() => setIsSaving(false));
      }}
      emptyStateMessage="Nothing here yet"
      isLoading={isLoading}
      error={error}
      onRetry={refetch}
    />
  );
}
