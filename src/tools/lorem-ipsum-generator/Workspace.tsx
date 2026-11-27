import { Check, Copy } from "lucide-react";

import { useState } from "react";

import { generateLoremIpsum } from "@/lib/release1-tools";



function LoremIpsumWorkspace() {
  const [count, setCount] = useState(3);
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [startWithClassic, setStartWithClassic] = useState(true);
  const [wrapHtmlP, setWrapHtmlP] = useState(false);
  const [copied, setCopied] = useState(false);

  const output = generateLoremIpsum(count, unit, {
    startWithClassic,
    wrapHtmlP,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={1}
            max={50}
            aria-label="Quantity"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-20 rounded-xl border bg-card px-3 py-1.5 font-mono text-sm font-bold"
          />
          <select
            aria-label="Unit"
            value={unit}
            onChange={(e) =>
              setUnit(
                e.target.value === "sentences"
                  ? "sentences"
                  : e.target.value === "words"
                    ? "words"
                    : "paragraphs",
              )
            }
            className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={startWithClassic}
              onChange={(e) => setStartWithClassic(e.target.checked)}
            />
            Start with &ldquo;Lorem ipsum dolor sit amet...&rdquo;
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={wrapHtmlP}
              onChange={(e) => setWrapHtmlP(e.target.checked)}
            />
            Wrap in HTML &lt;p&gt; tags
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(output);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied Lorem Ipsum" : "Copy Lorem Ipsum"}
        </button>
      </div>

      <textarea
        rows={10}
        readOnly
        aria-label="Generated Lorem Ipsum"
        value={output}
        className="w-full rounded-2xl border bg-background p-4 text-sm leading-relaxed"
      />
    </div>
  );
}

export function LoremIpsumGeneratorWorkspace() {
  return <LoremIpsumWorkspace />;
}
