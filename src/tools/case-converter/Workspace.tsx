import { Check, Copy, Download } from "lucide-react";

import { useState } from "react";

import { downloadText } from "@/lib/file-utils";

import { convertTextCase, type CaseConversionMode } from "@/lib/release1-tools";



export function CaseConverterWorkspace() {
  const [input, setInput] = useState(
    "convert THIS sample Heading into ANY naming convention or text case.",
  );
  const [mode, setMode] = useState<CaseConversionMode>("title");
  const [copied, setCopied] = useState(false);

  const output = convertTextCase(input, mode);

  const modes: [CaseConversionMode, string][] = [
    ["upper", "UPPERCASE"],
    ["lower", "lowercase"],
    ["title", "Title Case"],
    ["sentence", "Sentence case"],
    ["camel", "camelCase"],
    ["pascal", "PascalCase"],
    ["snake", "snake_case"],
    ["kebab", "kebab-case"],
    ["constant", "CONSTANT_CASE"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {modes.map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === m
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Input Text</label>
            <button
              type="button"
              onClick={() => setInput("")}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Converted Output</label>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!output}
                onClick={() => {
                  void navigator.clipboard?.writeText(output);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadText(output, `converted-${mode}.txt`)}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1 text-xs font-semibold text-background disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          </div>
          <textarea
            rows={8}
            readOnly
            value={output}
            className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-sm outline-none"
          />
        </div>
      </div>
    </div>
  );
}