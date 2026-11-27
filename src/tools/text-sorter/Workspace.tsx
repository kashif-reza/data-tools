import { useState } from "react";

import { sortTextLines, type TextSortMode } from "@/lib/release1-tools";



export function TextSorterWorkspace() {
  const [text, setText] = useState("Zebra\nApple\nMango\nBanana\nApricot\nBlueberry");
  const [mode, setMode] = useState<TextSortMode>("az");
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [trimLines, setTrimLines] = useState(true);

  const res = sortTextLines(text, mode, { removeEmpty, trimLines });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["az", "A → Z"],
              ["za", "Z → A"],
              ["numeric-asc", "Numeric (Low → High)"],
              ["numeric-desc", "Numeric (High → Low)"],
              ["length-asc", "Shortest → Longest"],
              ["length-desc", "Longest → Shortest"],
              ["reverse", "Reverse Line Order"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                mode === m ? "bg-primary text-primary-foreground" : "border bg-card text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-4 text-xs font-medium">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
            />
            Trim whitespace
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
            />
            Remove blank lines
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <textarea
          rows={9}
          aria-label="Unsorted lines"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl border bg-background p-4 font-mono text-xs"
        />
        <textarea
          rows={9}
          aria-label="Sorted lines"
          readOnly
          value={res.output}
          className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs"
        />
      </div>
    </div>
  );
}