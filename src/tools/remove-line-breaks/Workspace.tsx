import { useState } from "react";

import { removeLineBreaks } from "@/lib/release1-tools";



export function RemoveLineBreaksWorkspace() {
  const [input, setInput] = useState(
    "This paragraph was copied from a PDF\nwhere every single line\nhas an awkward hard line break.\n\nAnd this is a second paragraph\nthat should stay separated.",
  );
  const [mode, setMode] = useState<"all" | "preserve-paragraphs">("preserve-paragraphs");
  const [separator, setSeparator] = useState(" ");
  const output = removeLineBreaks(input, mode, separator);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("preserve-paragraphs")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              mode === "preserve-paragraphs"
                ? "bg-primary text-primary-foreground"
                : "border bg-card"
            }`}
          >
            Preserve Paragraph Breaks (Double Newlines)
          </button>
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              mode === "all" ? "bg-primary text-primary-foreground" : "border bg-card"
            }`}
          >
            Remove All Line Breaks
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold">
          Join Separator:
          <input
            type="text"
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="w-20 rounded-xl border bg-card px-2.5 py-1 font-mono text-xs"
          />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <textarea
          rows={9}
          aria-label="Input text with line breaks"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-2xl border bg-background p-4 text-sm"
        />
        <textarea
          rows={9}
          aria-label="Cleaned output text"
          readOnly
          value={output}
          className="w-full rounded-2xl border bg-muted/30 p-4 text-sm"
        />
      </div>
    </div>
  );
}