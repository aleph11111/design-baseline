/**
 * editable-table-demo.tsx
 *
 * Sandbox demo for the Et (editable-table) archetype. Domain: a plant nursery's price list — far
 * from the consumers' nouns.
 *
 * Exercises:
 *   - Two editable columns, one row whose price is read-only
 *   - Typing, Enter / arrow keys, paste from a spreadsheet, undo, invalid text
 *   - Shift-click range selection and a bulk action writing to the same drafts
 *   - Search hiding a changed row without losing its change
 *   - The save bar, and dropping the saved drafts
 */
import * as React from "react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import {
  EditableTableShell,
  useCellDrafts,
  type EditableColumn,
} from "@/components/archetypes/editable-table";

type Plant = { id: string; name: string; pot: string; price: number; stock: number; auction?: boolean };

const PLANTS: Plant[] = [
  { id: "p1", name: "Lavender", pot: "12 cm", price: 4.5, stock: 120 },
  { id: "p2", name: "Rosemary", pot: "12 cm", price: 4.9, stock: 84 },
  { id: "p3", name: "Japanese maple", pot: "30 cm", price: 89, stock: 6 },
  { id: "p4", name: "Bonsai pine", pot: "20 cm", price: 240, stock: 1, auction: true },
  { id: "p5", name: "Hydrangea", pot: "19 cm", price: 14.5, stock: 38 },
  { id: "p6", name: "Fern", pot: "14 cm", price: 7.9, stock: 52 },
];

export function EditableTableDemo() {
  const [plants, setPlants] = React.useState(PLANTS);
  const [search, setSearch] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const byId = new Map(plants.map((p) => [p.id, p]));
  const drafts = useCellDrafts({
    stored: (rowId, key) => {
      const plant = byId.get(rowId);
      return plant === undefined ? "" : key === "price" ? plant.price.toFixed(2) : String(plant.stock);
    },
    validate: ({ columnKey, text }) => {
      const ok = columnKey === "price" ? /^\d+(\.\d{1,2})?$/.test(text) : /^\d+$/.test(text);
      return ok ? undefined : columnKey === "price" ? "Enter a price like 4.50" : "Enter a whole number";
    },
  });
  const columns: EditableColumn<Plant>[] = [
    { key: "name", header: "Plant", isIdentifier: true, cell: (p) => p.name },
    { key: "pot", header: "Pot", hideBelow: "md", cell: (p) => p.pot },
    {
      key: "price",
      header: "Price",
      align: "right",
      width: 140,
      cell: (p) => `${p.price.toFixed(2)} (auction)`,
      edit: { label: (p) => `Price of ${p.name}`, disabled: (p) => p.auction === true },
    },
    {
      key: "stock",
      header: "Stock",
      align: "right",
      width: 120,
      cell: (p) => p.stock,
      edit: { label: (p) => `Stock of ${p.name}`, inputMode: "numeric" },
    },
  ];
  const rows = plants.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <EditableTableShell<Plant>
      title="Price list"
      subtitle="Spring season"
      toolbar={<SearchInput value={search} onChange={setSearch} placeholder="Search plants" />}
      count={`${rows.length} plants`}
      rows={rows}
      columns={columns}
      getRowId={(p) => p.id}
      drafts={drafts}
      onSave={(changes) => {
        setPlants((prev) =>
          prev.map((p) => {
            const mine = changes.filter((c) => c.rowId === p.id);
            return mine.reduce((acc, c) => ({ ...acc, [c.columnKey]: Number(c.text) }), p);
          }),
        );
        drafts.discard(changes);
      }}
      filteredEmpty={search !== ""}
      selectedIds={selectedIds}
      onBulkSelectChange={setSelectedIds}
      bulkActions={
        <Button
          onClick={() =>
            drafts.apply(
              rows
                .filter((p) => selectedIds.includes(p.id) && !p.auction && !drafts.error(p.id, "price"))
                .map((p) => ({
                  rowId: p.id,
                  columnKey: "price",
                  text: (Number(drafts.text(p.id, "price")) * 1.05).toFixed(2),
                })),
            )
          }
        >
          Raise price 5 %
        </Button>
      }
    />
  );
}
