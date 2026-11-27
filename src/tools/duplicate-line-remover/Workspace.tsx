import { useState } from "react";

import { removeDuplicateLines } from "@/lib/release1-tools";



export function DuplicateLineRemoverWorkspace() {
  const [text, setText] = useState(
    "alice@example.com\nbob@example.com\nALICE@example.com\ncarol@example.com\nbob@example.com",
  );
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  const res = removeDuplicateLines(text, {
    caseInsensitive,
    trimLines,
    removeEmpty,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4 text-xs">
        <div className="flex flex-wrap gap-4 font-medium">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={caseInsensitive}
              onChange={(e) => setCaseInsensitive(e.target.checked)}
            />
            Case-insensitive matching
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
            />
            Trim leading/trailing spaces
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
            />
            Remove empty lines
          </label>
        </div>
        <span className="rounded-full bg-primary px-3.5 py-1 font-bold text-primary-foreground">
          {res.originalCount} lines → {res.uniqueCount} unique ({res.removedCount} removed)
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <textarea
          rows={9}
          aria-label="Input lines"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl border bg-background p-4 font-mono text-xs"
        />
        <textarea
          rows={9}
          aria-label="Deduplicated lines"
          readOnly
          value={res.output}
          className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs"
        />
      </div>
    </div>
  );
}