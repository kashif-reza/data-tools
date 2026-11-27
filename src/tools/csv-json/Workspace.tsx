import { AlertCircle, ArrowLeftRight, Check, Copy, Download, Sparkles, Trash2 } from "lucide-react";

import { useEffect, useState } from "react";

import { FileDropzone } from "@/components/file-dropzone";

import { csvToJson, jsonToCsv } from "@/lib/data-tools";

import { downloadText } from "@/lib/file-utils";



function CsvJsonConverterTool() {
  const [direction, setDirection] = useState<"csv-to-json" | "json-to-csv">("csv-to-json");
  const [inferTypes, setInferTypes] = useState(true);
  const [pretty, setPretty] = useState(true);
  const [flattenNested, setFlattenNested] = useState(true);
  const [delimiter, setDelimiter] = useState<string>(",");
  const [files, setFiles] = useState<File[]>([]);
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const file = files[0];
    if (!file) return;
    file
      .text()
      .then((txt) => {
        setInput(txt);
        if (file.name.toLowerCase().endsWith(".json")) {
          setDirection("json-to-csv");
        } else if (
          file.name.toLowerCase().endsWith(".csv") ||
          file.name.toLowerCase().endsWith(".tsv")
        ) {
          setDirection("csv-to-json");
        }
      })
      .catch(() => {
        // handled by validation if invalid
      });
  }, [files]);

  const result =
    input.trim() === ""
      ? null
      : direction === "csv-to-json"
        ? csvToJson(input, { inferTypes, pretty, delimiter })
        : jsonToCsv(input, { delimiter, flattenNested });

  const sampleInput =
    direction === "csv-to-json"
      ? `Product,Category,Price,InStock\n"Mechanical Keyboard",Hardware,129.99,true\n"USB-C Dock, 10-in-1",Accessories,79.50,true\n"Ergonomic Mouse",Hardware,59.00,false`
      : `[\n  {\n    "Product": "Mechanical Keyboard",\n    "Category": "Hardware",\n    "Price": 129.99,\n    "InStock": true,\n    "Vendor": { "Name": "KeyCraft", "Region": "US" }\n  },\n  {\n    "Product": "USB-C Dock, 10-in-1",\n    "Category": "Accessories",\n    "Price": 79.5,\n    "InStock": true,\n    "Vendor": { "Name": "PortHub", "Region": "EU" }\n  }\n]`;

  return (
    <div className="space-y-6">
      <FileDropzone
        files={files}
        onFilesChange={setFiles}
        multiple={false}
        accept=".csv,.tsv,.json,text/csv,application/json,text/plain"
        allowedExtensions={["csv", "tsv", "json", "txt"]}
        maxSizeBytes={10 * 1024 * 1024}
        label="Drop a .CSV or .JSON file here, or click to browse"
        hint="Automatically detects direction from file extension — processed 100% in your browser."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Conversion direction"
            className="inline-flex rounded-full border bg-card p-1"
          >
            <button
              type="button"
              onClick={() => setDirection("csv-to-json")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                direction === "csv-to-json"
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground"
              }`}
            >
              CSV → JSON
            </button>
            <button
              type="button"
              onClick={() => setDirection("json-to-csv")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                direction === "json-to-csv"
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground"
              }`}
            >
              JSON → CSV
            </button>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>CSV Delimiter:</span>
            <select
              aria-label="CSV delimiter"
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
              className="bg-transparent font-mono text-xs outline-none"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={"\t"}>Tab (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>

          {direction === "csv-to-json" ? (
            <>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={inferTypes}
                  onChange={(e) => setInferTypes(e.target.checked)}
                  className="h-4 w-4 accent-foreground"
                />
                Infer numbers & booleans
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={pretty}
                  onChange={(e) => setPretty(e.target.checked)}
                  className="h-4 w-4 accent-foreground"
                />
                Pretty-print JSON
              </label>
            </>
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={flattenNested}
                onChange={(e) => setFlattenNested(e.target.checked)}
                className="h-4 w-4 accent-foreground"
              />
              Flatten nested JSON objects
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!result?.ok}
            onClick={() => {
              if (result?.ok) {
                setInput(result.output);
                setDirection(direction === "csv-to-json" ? "json-to-csv" : "csv-to-json");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden /> Swap
          </button>
          <button
            type="button"
            onClick={() => setInput(sampleInput)}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Sample Input
          </button>
          <button
            type="button"
            disabled={!input}
            onClick={() => {
              setInput("");
              setFiles([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Clear
          </button>
        </div>
      </div>

      {result && !result.ok && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <span>{result.error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex min-h-8 items-center justify-between">
            <label htmlFor="csv-json-input" className="text-sm font-semibold text-foreground">
              {direction === "csv-to-json" ? "CSV Input" : "JSON Array Input"}
            </label>
          </div>
          <textarea
            id="csv-json-input"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              direction === "csv-to-json"
                ? "Paste CSV data with headers on row 1..."
                : 'Paste JSON array of objects (e.g. [{"name": "Ada"}])...'
            }
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs text-foreground outline-none focus:border-foreground"
          />
        </div>

        <div className="space-y-2">
          <div className="flex min-h-8 items-center justify-between">
            <label htmlFor="csv-json-output" className="text-sm font-semibold text-foreground">
              {direction === "csv-to-json" ? "JSON Output" : "CSV Output"}
              {result?.ok ? ` (${result.rowCount} records)` : ""}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result?.ok}
                onClick={() => {
                  if (result?.ok) {
                    void navigator.clipboard?.writeText(result.output);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden /> Copy
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!result?.ok}
                onClick={() => {
                  if (!result?.ok) return;
                  if (direction === "csv-to-json") {
                    downloadText(result.output, "converted.json", "application/json;charset=utf-8");
                  } else {
                    downloadText(result.output, "converted.csv", "text/csv;charset=utf-8");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background transition hover:opacity-90 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> Download
              </button>
            </div>
          </div>
          <textarea
            id="csv-json-output"
            rows={12}
            readOnly
            value={result?.ok ? result.output : ""}
            placeholder="Converted output will appear here..."
            className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs text-foreground outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export function CsvJsonWorkspace() {
  return <CsvJsonConverterTool />;
}
