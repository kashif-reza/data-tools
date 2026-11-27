import { Check, Copy, Download, Sparkles } from "lucide-react";

import { useState } from "react";

import { downloadText } from "@/lib/file-utils";

import { convertCsvDelimiter } from "@/lib/release3-tools";



function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={() => {
        if (!text) return;
        void navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-40"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden /> Copied
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden /> {label}
        </>
      )}
    </button>
  );
}

// ============================================================================
// 3. CSV DELIMITER CONVERTER
// ============================================================================

function CsvDelimiterConverterTool() {
  const [rawInput, setRawInput] = useState(
    `SKU,Product Name,Warehouse,Quantity\n"KB-100","Mechanical Keyboard, RGB",Austin,140\n"MS-200","Wireless Mouse; Pro",Berlin,85`,
  );
  const [sourceDelim, setSourceDelim] = useState<string>("auto");
  const [targetDelim, setTargetDelim] = useState<string>(";");

  const converted = convertCsvDelimiter(rawInput, sourceDelim, targetDelim);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>Input Delimiter:</span>
            <select
              aria-label="Source delimiter"
              value={sourceDelim}
              onChange={(e) => setSourceDelim(e.target.value)}
              className="bg-transparent font-mono text-xs outline-none"
            >
              <option value="auto">Auto-Detect</option>
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={"\t"}>Tab (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>Target Delimiter:</span>
            <select
              aria-label="Target delimiter"
              value={targetDelim}
              onChange={(e) => setTargetDelim(e.target.value)}
              className="bg-transparent font-mono text-xs outline-none"
            >
              <option value=";">Semicolon (;)</option>
              <option value=",">Comma (,)</option>
              <option value={"\t"}>Tab / TSV (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() =>
            setRawInput(
              `SKU,Product Name,Warehouse,Quantity\n"KB-100","Mechanical Keyboard, RGB",Austin,140\n"MS-200","Wireless Mouse; Pro",Berlin,85`,
            )
          }
          className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> Sample CSV
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="delim-source-input" className="text-sm font-semibold">
            Input CSV / TSV
          </label>
          <textarea
            id="delim-source-input"
            rows={10}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="delim-target-output" className="text-sm font-semibold">
              Converted Output{" "}
              {converted.ok ? `(${converted.rowCount} rows × ${converted.columnCount} cols)` : ""}
            </label>
            <div className="flex items-center gap-2">
              <CopyButton text={converted.output} />
              <button
                type="button"
                disabled={!converted.ok}
                onClick={() =>
                  downloadText(
                    converted.output,
                    targetDelim === "\t" ? "converted.tsv" : "converted.csv",
                    "text/csv;charset=utf-8",
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> Download
              </button>
            </div>
          </div>
          <textarea
            id="delim-target-output"
            readOnly
            rows={10}
            value={converted.ok ? converted.output : (converted.error ?? "")}
            className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export function CsvDelimiterConverterWorkspace() {
  return <CsvDelimiterConverterTool />;
}
