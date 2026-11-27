import { AlertCircle, Check, Copy, Download, Sparkles, Trash2 } from "lucide-react";

import { useEffect, useState } from "react";

import { FileDropzone } from "@/components/file-dropzone";

import { serializeCsv, type CsvDataset } from "@/lib/data-tools";

import { downloadText, sanitizeFilename } from "@/lib/file-utils";

import { generateSampleExcelWorkbookBytes, parseExcelBufferToSheets, type SpreadsheetSheet } from "@/lib/release3-tools";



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

function SimpleDatasetTable({
  title,
  dataset,
  maxRows = 50,
}: {
  title: string;
  dataset: CsvDataset;
  maxRows?: number;
}) {
  const rows = dataset.rows.slice(0, maxRows);
  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2.5 text-xs font-semibold">
        <span className="truncate">{title}</span>
        <span className="shrink-0 text-muted-foreground">
          {dataset.rows.length} rows × {dataset.headers.length} columns
        </span>
      </div>
      <div className="max-h-72 w-full overflow-x-auto overflow-y-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 bg-muted">
            <tr>
              <th className="border-b border-r px-3 py-2 font-mono text-[11px] text-muted-foreground">
                #
              </th>
              {dataset.headers.map((h, i) => (
                <th
                  key={`${h}-${i}`}
                  className="border-b border-r px-3 py-2 font-semibold last:border-r-0"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y font-mono">
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-muted/25">
                <td className="border-r bg-muted/15 px-3 py-1.5 text-[11px] text-muted-foreground">
                  {rIdx + 1}
                </td>
                {dataset.headers.map((_, cIdx) => (
                  <td key={cIdx} className="border-r px-3 py-1.5 whitespace-pre last:border-r-0">
                    {row[cIdx] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 1. EXCEL TO CSV CONVERTER
// ============================================================================

function ExcelToCsvTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [sheets, setSheets] = useState<SpreadsheetSheet[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [delimiter, setDelimiter] = useState<string>(",");
  const [sourceName, setSourceName] = useState("workbook");
  const [error, setError] = useState<string | null>(null);

  const loadBytes = async (bytes: Uint8Array, name: string) => {
    setError(null);
    const res = await parseExcelBufferToSheets(bytes, name);
    if (!res.ok) {
      setError(res.error ?? "Could not parse Excel workbook.");
      setSheets([]);
      return;
    }
    setSheets(res.sheets);
    setActiveSheetIdx(0);
    setSourceName(name.replace(/\.[^.]+$/, "") || "workbook");
  };

  useEffect(() => {
    const file = files[0];
    if (!file) return;
    file
      .arrayBuffer()
      .then((buf) => loadBytes(new Uint8Array(buf), file.name))
      .catch(() => setError("Failed to read uploaded spreadsheet file."));
  }, [files]);

  const activeSheet = sheets[activeSheetIdx] ?? sheets[0];
  const csvOutput = activeSheet ? serializeCsv(activeSheet.dataset, delimiter) : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const sampleBytes = generateSampleExcelWorkbookBytes();
              void loadBytes(sampleBytes, "q4-sales-report.xlsx");
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Load Sample .XLSX Workbook
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>Output Delimiter:</span>
            <select
              aria-label="Output CSV delimiter"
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
        </div>

        {sheets.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setFiles([]);
              setSheets([]);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Reset
          </button>
        )}
      </div>

      <FileDropzone
        files={files}
        onFilesChange={setFiles}
        multiple={false}
        accept=".xlsx,.xls,.xml,.tsv,.csv"
        allowedExtensions={["xlsx", "xls", "xml", "tsv", "csv"]}
        maxSizeBytes={25 * 1024 * 1024}
        label="Drop an Excel .XLSX workbook or spreadsheet here"
        hint="Supports multi-sheet .xlsx archives, TSV exports, and CSV files — parsed 100% locally."
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      {activeSheet && (
        <div className="space-y-5">
          {sheets.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Worksheet Tabs ({sheets.length}):
              </span>
              {sheets.map((s, idx) => (
                <button
                  key={`${s.name}-${idx}`}
                  type="button"
                  onClick={() => setActiveSheetIdx(idx)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    idx === activeSheetIdx
                      ? "bg-foreground text-background"
                      : "border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {s.name} ({s.dataset.rows.length})
                </button>
              ))}
            </div>
          )}

          <SimpleDatasetTable
            title={`Worksheet Preview: ${activeSheet.name}`}
            dataset={activeSheet.dataset}
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="excel-csv-output" className="text-sm font-semibold">
                Generated CSV Output ({activeSheet.dataset.rows.length} rows)
              </label>
              <div className="flex items-center gap-2">
                <CopyButton text={csvOutput} label="Copy CSV" />
                <button
                  type="button"
                  onClick={() => {
                    const outName = sanitizeFilename(
                      `${sourceName}-${activeSheet.name}.csv`,
                      "converted.csv",
                    );
                    downloadText(csvOutput, outName, "text/csv;charset=utf-8");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-1.5 text-xs font-semibold text-background transition hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden /> Download .CSV
                </button>
              </div>
            </div>
            <textarea
              id="excel-csv-output"
              readOnly
              rows={8}
              value={csvOutput}
              className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs text-foreground outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function ExcelToCsvWorkspace() {
  return <ExcelToCsvTool />;
}
