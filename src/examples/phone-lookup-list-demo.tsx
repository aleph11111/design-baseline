import * as React from "react";
import { PhoneLookupList, type PhoneLookupRow } from "@/components/archetypes/phone-lookup-list";
import { Button } from "@/components/ui/button";
import { demoParam } from "./demoParam";

/**
 * phone-lookup-list demo: a remote lot lookup driven by typing. The default
 * route shows results with the fallback panel (what check:viewports and the
 * phone baseline see). Type to drive the states live: clear the field (idle),
 * any other text (loading, then results), "zzz" (no match), "error" (error).
 * Each state is also pinned by a hash variant, like transaction-document's:
 * `#/phone/phone-lookup-list?state=idle|loading|empty (=no-match)|no-match|error|no-fallback`.
 */

type LotType = "lots" | "boxes";
const noop = () => {};

const LOTS = Array.from({ length: 12 }, (_, i) => ({
  id: `lot-${1040 + i}`,
  name: `Lot ${1040 + i}`,
  part: ["Brick 2x4", "Plate 1x2", "Tile 2x2", "Slope 45° 2x1"][i % 4],
  box: `A-${i + 1}`,
  qty: 12 + i * 7,
}));

function search(query: string, type: LotType): PhoneLookupRow[] {
  const q = query.trim().toLowerCase();
  if (q === "zzz") return [];
  return LOTS.filter((l) => type === "lots" || l.qty > 40).map(
    (l) => ({
      id: l.id,
      title: l.name,
      fields: [
        { label: "Part", value: l.part },
        { label: "Box", value: l.box },
        { label: "Qty", value: l.qty },
      ],
      onSelect: noop,
    }),
  );
}

export function PhoneLookupListDemo(): React.ReactElement {
  const [pinned] = React.useState(() => demoParam("state"));
  const [query, setQuery] = React.useState(pinned === "idle" ? "" : (pinned === "no-match" || pinned === "empty") ? "zzz" : "2x");
  const [type, setType] = React.useState<LotType>("lots");
  const [settled, setSettled] = React.useState({ query, type });
  // The fake remote query: each keystroke is in flight for 400ms.
  React.useEffect(() => {
    const t = setTimeout(() => setSettled({ query, type }), 400);
    return () => clearTimeout(t);
  }, [query, type]);
  const isLoading = pinned === "loading" || settled.query !== query || settled.type !== type;
  const error = pinned === "error" || query.trim() === "error" ? new Error("The lot service did not answer.") : undefined;
  return (
    <PhoneLookupList
      title="Find a lot"
      back={{ onBack: noop }}
      query={query}
      onQueryChange={setQuery}
      placeholder="Part, lot or box…"
      typeFilter={{
        value: type,
        onChange: setType,
        label: "Result type",
        options: [
          { value: "lots", label: "All lots" },
          { value: "boxes", label: "Bulk only" },
        ],
      }}
      isLoading={isLoading}
      error={error}
      onRetry={() => setQuery(query === "error" ? "2x" : query)}
      results={search(settled.query, settled.type)}
      fallback={
        pinned === "no-fallback"
          ? undefined
          : {
              title: "Not in stock?",
              children: (
                <Button variant="outline" className="w-full" onClick={noop}>
                  Look up “{query.trim()}” in the parts catalogue
                </Button>
              ),
            }
      }
    />
  );
}
