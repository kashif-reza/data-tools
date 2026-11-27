import { FileSpreadsheet, Sparkles } from "lucide-react";

import { useState } from "react";

import { serializeCsv, type CsvDataset } from "@/lib/data-tools";

import { downloadBytes, downloadText, formatBytes, sanitizeFilename } from "@/lib/file-utils";

import { convertJsonToExcelData } from "@/lib/release3-tools";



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
// 6. JSON TO EXCEL CONVERTER
// ============================================================================

const SAMPLE_JSON_TO_EXCEL = `[
  {
    "id": "INV-2026-01",
    "client": "Apex BioLabs",
    "billing": { "plan": "Enterprise", "amountUsd": 4800, "paid": true },
    "owner": "Sarah Chen"
  },
  {
    "id": "INV-2026-02",
    "client": "Veloce Motors",
    "billing": { "plan": "Growth", "amountUsd": 1650, "paid": true },
    "owner": "Marco Silva"
  },
  {
    "id": "INV-2026-03",
    "client": "Helios Solar",
    "billing": { "plan": "Enterprise", "amountUsd": 5200, "paid": false },
    "owner": "Sarah Chen"
  }
]`;

function JsonToExcelTool() {
  const [rawJson, setRawJson] = useState(SAMPLE_JSON_TO_EXCEL);
  const [flattenNested, setFlattenNested] = useState(true);
  const [sheetName, setSheetName] = useState("Invoices_2026");

  const result = convertJsonToExcelData(rawJson, { flattenNested, sheetName });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <input
              type="checkbox"
              checked={flattenNested}
              onChange={(e) => setFlattenNested(e.target.checked)}
              className="h-4 w-4 accent-foreground"
            />
            Flatten nested objects (e.g. billing.amountUsd)
          </label>
          <label className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
            <span>Sheet Name:</span>
            <input
              type="text"
              aria-label="Excel worksheet name"
              value={sheetName}
              onChange={(e) => setSheetName(e.target.value)}
              className="w-32 bg-transparent font-mono text-xs outline-none"
            />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRawJson(SAMPLE_JSON_TO_EXCEL)}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Sample JSON
          </button>
          <button
            type="button"
            disabled={!result.ok}
            onClick={() => {
              if (!result.ok) return;
              downloadBytes(
                result.xlsxBytes,
                sanitizeFilename(`${sheetName || "export"}.xlsx`, "export.xlsx"),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-40"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden /> Download .XLSX Workbook
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="json-excel-input" className="text-sm font-semibold">
            JSON Array Input
          </label>
          <textarea
            id="json-excel-input"
            rows={12}
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
          />
        </div>

        <div className="space-y-4">
          {result.ok ? (
            <>
              <SimpleDatasetTable
                title={`Excel Sheet Preview: ${sheetName || "Exported Data"}`}
                dataset={result.dataset}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-muted/30 p-4 text-xs">
                <span>
                  Ready: <strong>{result.rowCount}</strong> rows ×{" "}
                  <strong>{result.columnCount}</strong> columns (
                  {formatBytes(result.xlsxBytes.byteLength)} .xlsx archive)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    downloadText(
                      serializeCsv(result.dataset),
                      `${sheetName || "export"}.csv`,
                      "text/csv;charset=utf-8",
                    )
                  }
                  className="font-semibold underline underline-offset-4"
                >
                  Also download as .CSV
                </button>
              </div>
            </>
          ) : (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {result.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function JsonToExcelWorkspace() {
  return <JsonToExcelTool />;
}
