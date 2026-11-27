import { Sparkles } from "lucide-react";

import { useState } from "react";

import { compareTwoCsvFiles } from "@/lib/release3-tools";



// ============================================================================
// 5. COMPARE TWO CSV FILES
// ============================================================================

const SAMPLE_COMPARE_CSV_A = `ID,Employee,Department,Salary,Status
EMP-01,Alice Wu,Engineering,135000,Active
EMP-02,Brian Patel,Product,122000,Active
EMP-03,Clara Gomez,Design,110000,Active
EMP-04,David Kim,Marketing,98000,On Leave`;

const SAMPLE_COMPARE_CSV_B = `ID,Employee,Department,Salary,Status
EMP-01,Alice Wu,Engineering,145000,Active
EMP-02,Brian Patel,Product,122000,Active
EMP-04,David Kim,Marketing,98000,Active
EMP-05,Elena Rossi,Security,138000,Active`;

function CompareCsvFilesTool() {
  const [csvA, setCsvA] = useState(SAMPLE_COMPARE_CSV_A);
  const [csvB, setCsvB] = useState(SAMPLE_COMPARE_CSV_B);
  const [matchByKey, setMatchByKey] = useState<"0" | "row-index">("0");
  const [ignoreCase, setIgnoreCase] = useState(false);

  const diff = compareTwoCsvFiles(csvA, csvB, {
    keyColumnIndex: matchByKey === "row-index" ? "row-index" : 0,
    ignoreCase,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>Row Matching Mode:</span>
            <select
              aria-label="Row matching mode"
              value={matchByKey}
              onChange={(e) => setMatchByKey(e.target.value as "0" | "row-index")}
              className="bg-transparent text-xs outline-none"
            >
              <option value="0">First Column (Primary Key ID)</option>
              <option value="row-index">Exact Row Number (1-to-1)</option>
            </select>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="h-3.5 w-3.5 accent-foreground"
            />
            Case-insensitive comparison
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            setCsvA(SAMPLE_COMPARE_CSV_A);
            setCsvB(SAMPLE_COMPARE_CSV_B);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> Load Sample CSV Pair
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="compare-csv-a" className="text-sm font-semibold">
            Base CSV (File A — Original)
          </label>
          <textarea
            id="compare-csv-a"
            rows={7}
            value={csvA}
            onChange={(e) => setCsvA(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="compare-csv-b" className="text-sm font-semibold">
            Comparison CSV (File B — Updated)
          </label>
          <textarea
            id="compare-csv-b"
            rows={7}
            value={csvB}
            onChange={(e) => setCsvB(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
          />
        </div>
      </div>

      {diff.ok ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-muted-foreground">Modified Rows</p>
              <p className="mt-1 text-2xl font-bold">{diff.modifiedCount}</p>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-muted-foreground">Added Rows</p>
              <p className="mt-1 text-2xl font-bold">{diff.addedCount}</p>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-muted-foreground">Removed Rows</p>
              <p className="mt-1 text-2xl font-bold">{diff.removedCount}</p>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs text-muted-foreground">Identical Rows</p>
              <p className="mt-1 text-2xl font-bold">{diff.identicalCount}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-background">
            <div className="border-b bg-muted/40 px-4 py-2.5 text-xs font-bold">
              Row-by-Row Diff Breakdown
            </div>
            <div className="divide-y text-xs">
              {diff.rowComparisons.map((item, idx) => (
                <div
                  key={`${item.keyLabel}-${idx}`}
                  className="flex flex-col gap-1.5 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                        item.status === "added"
                          ? "bg-primary text-primary-foreground"
                          : item.status === "removed"
                            ? "bg-destructive/15 text-destructive"
                            : item.status === "modified"
                              ? "bg-foreground text-background"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="font-mono font-bold">{item.keyLabel}</span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {item.status === "modified"
                      ? item.cellDiffs
                          .map((c) => `${c.columnHeader}: "${c.beforeValue}" → "${c.afterValue}"`)
                          .join(" | ")
                      : item.status === "added"
                        ? `New record: ${(item.rowB ?? []).join(", ")}`
                        : item.status === "removed"
                          ? `Removed record: ${(item.rowA ?? []).join(", ")}`
                          : "No cell differences"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {diff.error}
        </div>
      )}
    </div>
  );
}

export function CompareCsvFilesWorkspace() {
  return <CompareCsvFilesTool />;
}
