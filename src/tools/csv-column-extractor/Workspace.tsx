import { AlertCircle, ArrowLeft, ArrowRight, Check, Copy, Download, Sparkles } from "lucide-react";

import { useState } from "react";

import { parseCsv, type CsvDataset } from "@/lib/data-tools";

import { downloadText } from "@/lib/file-utils";

import { extractCsvColumns } from "@/lib/release3-tools";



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
// 2. CSV COLUMN EXTRACTOR
// ============================================================================

const SAMPLE_EXTRACTOR_CSV = `OrderID,CustomerName,Email,Country,PlanTier,MonthlyUSD,SignupDate
ORD-501,Alice Johnson,alice@example.com,United States,Enterprise,499,2026-01-14
ORD-502,Benoit Dubois,benoit@example.fr,France,Pro,99,2026-02-03
ORD-503,Chihiro Sato,chihiro@example.jp,Japan,Enterprise,499,2026-02-19
ORD-504,Diego Morales,diego@example.mx,Mexico,Starter,29,2026-03-05`;

function CsvColumnExtractorTool() {
  const [rawCsv, setRawCsv] = useState(SAMPLE_EXTRACTOR_CSV);
  const [selectedCols, setSelectedCols] = useState<number[]>([0, 1, 4, 5]);
  const [skipEmptyRows, setSkipEmptyRows] = useState(true);

  const parsed = parseCsv(rawCsv);
  const headers = parsed.ok ? parsed.dataset.headers : [];

  const toggleColumn = (colIdx: number) => {
    setSelectedCols((prev) =>
      prev.includes(colIdx) ? prev.filter((i) => i !== colIdx) : [...prev, colIdx],
    );
  };

  const moveSelectedCol = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= selectedCols.length) return;
    setSelectedCols((prev) => {
      const next = [...prev];
      const temp = next[pos]!;
      next[pos] = next[target]!;
      next[target] = temp;
      return next;
    });
  };

  const extraction = extractCsvColumns(rawCsv, selectedCols, { skipEmptyRows });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCols(headers.map((_, i) => i))}
            className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            Select All Columns
          </button>
          <button
            type="button"
            onClick={() => setSelectedCols([])}
            className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            Deselect All
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <input
              type="checkbox"
              checked={skipEmptyRows}
              onChange={(e) => setSkipEmptyRows(e.target.checked)}
              className="h-3.5 w-3.5 accent-foreground"
            />
            Skip rows where extracted cells are blank
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setRawCsv(SAMPLE_EXTRACTOR_CSV);
              setSelectedCols([0, 1, 4, 5]);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Load Sample CSV
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="col-extractor-input" className="text-sm font-semibold">
              Source CSV Data
            </label>
            <textarea
              id="col-extractor-input"
              rows={8}
              value={rawCsv}
              onChange={(e) => {
                setRawCsv(e.target.value);
                const nextParsed = parseCsv(e.target.value);
                if (nextParsed.ok) {
                  setSelectedCols(nextParsed.dataset.headers.map((_, idx) => idx));
                }
              }}
              placeholder="Paste CSV with column headers on row 1..."
              className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
            />
          </div>

          {headers.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                1. Toggle Columns to Extract ({selectedCols.length} of {headers.length} selected)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {headers.map((h, idx) => {
                  const active = selectedCols.includes(idx);
                  return (
                    <button
                      key={`${h}-${idx}`}
                      type="button"
                      onClick={() => toggleColumn(idx)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {h}
                    </button>
                  );
                })}
              </div>

              {selectedCols.length > 1 && (
                <div className="mt-4 border-t pt-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    2. Output Column Order (Click arrows to reorder)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedCols.map((colIdx, pos) => (
                      <div
                        key={`${colIdx}-${pos}`}
                        className="inline-flex items-center gap-1 rounded-xl border bg-muted/40 px-2.5 py-1 text-xs font-semibold"
                      >
                        <button
                          type="button"
                          aria-label={`Move ${headers[colIdx]} left`}
                          disabled={pos === 0}
                          onClick={() => moveSelectedCol(pos, -1)}
                          className="p-0.5 hover:text-foreground disabled:opacity-30"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <span>{headers[colIdx]}</span>
                        <button
                          type="button"
                          aria-label={`Move ${headers[colIdx]} right`}
                          disabled={pos === selectedCols.length - 1}
                          onClick={() => moveSelectedCol(pos, 1)}
                          className="p-0.5 hover:text-foreground disabled:opacity-30"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {!extraction.ok ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
              <span>{extraction.error}</span>
            </div>
          ) : (
            <>
              <SimpleDatasetTable
                title="Extracted Columns Table Preview"
                dataset={extraction.dataset}
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="col-extractor-output" className="text-sm font-semibold">
                    Extracted CSV Output
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <CopyButton text={extraction.outputCsv} />
                    <button
                      type="button"
                      onClick={() =>
                        downloadText(
                          extraction.outputCsv,
                          "extracted-columns.csv",
                          "text/csv;charset=utf-8",
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden /> Download .CSV
                    </button>
                  </div>
                </div>
                <textarea
                  id="col-extractor-output"
                  readOnly
                  rows={6}
                  value={extraction.outputCsv}
                  className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs outline-none"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CsvColumnExtractorWorkspace() {
  return <CsvColumnExtractorTool />;
}
