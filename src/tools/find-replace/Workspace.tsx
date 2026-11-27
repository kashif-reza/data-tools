import { useState } from "react";

import { findAndReplaceText } from "@/lib/release1-tools";



export function FindReplaceWorkspace() {
  const [text, setText] = useState(
    "Order #1042: 3 widgets at $19.99.\nOrder #1043: 5 widgets at $19.99.",
  );
  const [findStr, setFindStr] = useState("widgets");
  const [replaceStr, setReplaceStr] = useState("licences");
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [replaceAll, setReplaceAll] = useState(true);

  const res = findAndReplaceText(text, findStr, replaceStr, {
    useRegex,
    caseSensitive,
    replaceAll,
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-2xl border bg-muted/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground">Find What</label>
          <input
            type="text"
            value={findStr}
            onChange={(e) => setFindStr(e.target.value)}
            className="mt-1 w-full rounded-xl border bg-card px-3 py-2 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground">Replace With</label>
          <input
            type="text"
            value={replaceStr}
            onChange={(e) => setReplaceStr(e.target.value)}
            className="mt-1 w-full rounded-xl border bg-card px-3 py-2 font-mono text-xs"
          />
        </div>
        <div className="flex flex-col justify-center gap-1.5 text-xs font-medium sm:col-span-2">
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={useRegex}
                onChange={(e) => setUseRegex(e.target.checked)}
              />
              Regular Expression
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
              />
              Case sensitive
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={replaceAll}
                onChange={(e) => setReplaceAll(e.target.checked)}
              />
              Replace all occurrences
            </label>
          </div>
          <p className="text-xs font-semibold text-foreground">
            Matches replaced: {res.matchCount}
          </p>
        </div>
      </div>

      {!res.ok && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 p-3.5 text-xs text-destructive"
        >
          {res.error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <textarea
          rows={9}
          aria-label="Source text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl border bg-background p-4 font-mono text-xs"
        />
        <textarea
          rows={9}
          aria-label="Replaced output"
          readOnly
          value={res.output}
          className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs"
        />
      </div>
    </div>
  );
}