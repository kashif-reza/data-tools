import { Check, Copy, Download } from "lucide-react";

import { useState } from "react";

import { downloadText } from "@/lib/file-utils";

import { analyzeTextCounts } from "@/lib/release1-tools";

import { convertHtmlToMarkdown, convertMarkdownToHtml } from "@/lib/release3-tools";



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
// 7, 8, 9. MARKDOWN TO HTML, HTML TO MARKDOWN, MARKDOWN EDITOR & PREVIEW
// ============================================================================

const SAMPLE_MARKDOWN_DOC = `# Product Launch Checklist

Welcome to **Release 3**. Everything processes *locally* in your browser.

## Key Capabilities

- [x] Standards-compliant CSV & Excel conversion
- [x] Zero server uploads or tracking
- [ ] Export final release notes

| Utility | Category | Status |
| --- | --- | --- |
| Excel to CSV | Data Tools | Tested |
| SQL Formatter | Developer Tools | Tested |

\`\`\`sql
SELECT id, name FROM tools WHERE status = 'tested';
\`\`\``;

function MarkdownSuiteTool({ mode }: { mode: "md-to-html" | "html-to-md" | "editor" }) {
  const [input, setInput] = useState(() =>
    mode === "html-to-md"
      ? `<h1>Release Notes</h1>\n<p>Built for <strong>fast local</strong> execution with <a href="https://example.com">WebTools</a>.</p>\n<ul>\n  <li>Instant HTML to Markdown</li>\n  <li>Clean table conversion</li>\n</ul>`
      : SAMPLE_MARKDOWN_DOC,
  );
  const [wrapFullDoc, setWrapFullDoc] = useState(false);
  const [addHeadingIds, setAddHeadingIds] = useState(true);

  const htmlOutput =
    mode === "html-to-md"
      ? input
      : convertMarkdownToHtml(input, { wrapFullDocument: wrapFullDoc, addHeadingIds });

  const mdOutput = mode === "html-to-md" ? convertHtmlToMarkdown(input) : input;
  const counts = analyzeTextCounts(mode === "html-to-md" ? mdOutput : input);

  const insertSnippet = (snippet: string) => {
    setInput((prev) => `${prev}\n${snippet}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        {mode === "editor" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => insertSnippet("## Section Heading")}
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("**Bold text**")}
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              Bold
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("- [ ] Task item")}
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              Checklist
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("| Col A | Col B |\n| --- | --- |\n| Val 1 | Val 2 |")}
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("```ts\nconst ready = true;\n```")}
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              Code Block
            </button>
          </div>
        ) : mode === "md-to-html" ? (
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={addHeadingIds}
                onChange={(e) => setAddHeadingIds(e.target.checked)}
                className="h-4 w-4 accent-foreground"
              />
              Add heading slug IDs
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={wrapFullDoc}
                onChange={(e) => setWrapFullDoc(e.target.checked)}
                className="h-4 w-4 accent-foreground"
              />
              Wrap in full &lt;!DOCTYPE html&gt;
            </label>
          </div>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground">
            Converts headings, lists, links, tables, inline code, and fenced blocks to Markdown
          </span>
        )}

        <div className="flex items-center gap-3 text-xs font-semibold text-muted-foreground">
          <span>{counts.words} words</span>
          <span>•</span>
          <span>{counts.characters} chars</span>
          <span>•</span>
          <span>~{counts.readingTimeMinutes} min read</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="md-suite-input" className="text-sm font-semibold">
              {mode === "html-to-md" ? "HTML Source Input" : "Markdown Source"}
            </label>
            {mode === "editor" && (
              <button
                type="button"
                onClick={() => downloadText(input, "document.md", "text/markdown;charset=utf-8")}
                className="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1 text-xs font-semibold hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> .MD
              </button>
            )}
          </div>
          <textarea
            id="md-suite-input"
            rows={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-2xl border bg-background p-4 font-mono text-xs outline-none focus:border-foreground"
          />
        </div>

        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="md-suite-output" className="text-sm font-semibold">
              {mode === "html-to-md"
                ? "Generated Markdown Output"
                : mode === "md-to-html"
                  ? "Generated HTML Code"
                  : "Live Rendered Preview & HTML Export"}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton
                text={mode === "html-to-md" ? mdOutput : htmlOutput}
                label={mode === "html-to-md" ? "Copy Markdown" : "Copy HTML"}
              />
              <button
                type="button"
                onClick={() => {
                  if (mode === "html-to-md") {
                    downloadText(mdOutput, "converted.md", "text/markdown;charset=utf-8");
                  } else {
                    downloadText(htmlOutput, "converted.html", "text/html;charset=utf-8");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background"
              >
                <Download className="h-3.5 w-3.5" aria-hidden /> Download
              </button>
            </div>
          </div>

          {mode === "editor" ? (
            <div
              className="prose prose-sm max-h-[22rem] min-h-[20rem] max-w-full overflow-x-auto overflow-y-auto rounded-2xl border bg-card p-4 text-sm leading-relaxed text-foreground sm:p-5"
              dangerouslySetInnerHTML={{ __html: htmlOutput }}
            />
          ) : (
            <textarea
              id="md-suite-output"
              readOnly
              rows={14}
              value={mode === "html-to-md" ? mdOutput : htmlOutput}
              className="w-full rounded-2xl border bg-muted/30 p-4 font-mono text-xs outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function HtmlToMarkdownWorkspace() {
  return <MarkdownSuiteTool mode="html-to-md" />;
}
