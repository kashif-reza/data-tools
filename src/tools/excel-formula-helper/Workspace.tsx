import { Check, Copy } from "lucide-react";

import { useEffect, useState } from "react";

import { buildExcelFormula, EXCEL_FORMULA_CATALOG, type ExcelFormulaId } from "@/lib/release3-tools";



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
// 4. EXCEL FORMULA HELPER
// ============================================================================

function ExcelFormulaHelperTool() {
  const [selectedId, setSelectedId] = useState<ExcelFormulaId>("xlookup");
  const [params, setParams] = useState<Record<string, string>>({});
  const [wrapIfError, setWrapIfError] = useState(false);
  const [ifErrorFallback, setIfErrorFallback] = useState("0");
  const [argSeparator, setArgSeparator] = useState<"," | ";">(",");

  const activeSpec =
    EXCEL_FORMULA_CATALOG.find((f) => f.id === selectedId) ?? EXCEL_FORMULA_CATALOG[0]!;

  useEffect(() => {
    const defaults: Record<string, string> = {};
    for (const p of activeSpec.paramLabels) {
      defaults[p.key] = p.defaultValue;
    }
    setParams(defaults);
  }, [activeSpec]);

  const built = buildExcelFormula(selectedId, params, {
    wrapIfError,
    ifErrorFallback,
    argSeparator,
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <label htmlFor="excel-formula-select" className="text-sm font-bold">
            1. Choose Spreadsheet Formula Template
          </label>
          <select
            id="excel-formula-select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value as ExcelFormulaId)}
            className="w-full rounded-2xl border bg-background px-4 py-3 text-sm font-semibold outline-none focus:border-foreground"
          >
            {EXCEL_FORMULA_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} — [{item.category}]
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">{activeSpec.summary}</p>

          <div className="space-y-3 rounded-2xl border bg-card p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              2. Configure Cell References & Criteria
            </p>
            {activeSpec.paramLabels.map((param) => (
              <div key={param.key} className="space-y-1">
                <label
                  htmlFor={`formula-param-${param.key}`}
                  className="text-xs font-semibold text-foreground"
                >
                  {param.label}
                </label>
                <input
                  id={`formula-param-${param.key}`}
                  type="text"
                  value={params[param.key] ?? ""}
                  placeholder={param.placeholder}
                  onChange={(e) => setParams((prev) => ({ ...prev, [param.key]: e.target.value }))}
                  className="w-full rounded-xl border bg-background px-3 py-2 font-mono text-xs outline-none focus:border-foreground"
                />
              </div>
            ))}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={wrapIfError}
                  onChange={(e) => setWrapIfError(e.target.checked)}
                  className="h-4 w-4 accent-foreground"
                />
                Wrap in IFERROR(...)
              </label>
              {wrapIfError && (
                <input
                  type="text"
                  aria-label="IFERROR fallback text"
                  value={ifErrorFallback}
                  onChange={(e) => setIfErrorFallback(e.target.value)}
                  placeholder="Fallback value"
                  className="w-28 rounded-lg border bg-background px-2.5 py-1 font-mono text-xs"
                />
              )}
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <span>Locale Separator:</span>
                <select
                  aria-label="Argument separator"
                  value={argSeparator}
                  onChange={(e) => setArgSeparator(e.target.value as "," | ";")}
                  className="rounded-lg border bg-background px-2 py-1 font-mono text-xs"
                >
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl border bg-ink p-6 text-ink-foreground shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Ready-to-Paste Excel / Google Sheets Formula
              </span>
              <CopyButton text={built.formula} label="Copy Formula" />
            </div>
            <div className="mt-3 rounded-2xl bg-background/10 p-4 font-mono text-base font-bold text-primary md:text-lg">
              {built.formula}
            </div>
            <p className="mt-4 text-sm text-ink-foreground/85">{built.explanation}</p>
          </div>

          <div className="rounded-2xl border bg-muted/40 p-5">
            <h3 className="text-sm font-bold text-foreground">
              Formula Tips & Common Error Prevention
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs text-muted-foreground">
              {built.pitfalls.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExcelFormulaHelperWorkspace() {
  return <ExcelFormulaHelperTool />;
}
