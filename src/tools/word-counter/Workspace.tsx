import { Check, Copy, Trash2 } from "lucide-react";

import { useState } from "react";

import { analyzeTextCounts } from "@/lib/release1-tools";



// ============================================================================
// Group 1A: Text & Writing Workspaces
// ============================================================================

export function WordCounterWorkspace() {
  const [text, setText] = useState(
    "This application processes documents, spreadsheets, and text directly in your browser. Because every tool runs locally on your device, your drafts and sensitive notes never touch an external server.\n\nPaste or type your article, essay, or social post here to see instant word counts, character counts, reading time estimates, and top recurring keywords.",
  );
  const [copied, setCopied] = useState(false);
  const stats = analyzeTextCounts(text);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Words", stats.words],
          ["Characters", stats.characters],
          ["No Spaces", stats.charactersNoSpaces],
          ["Sentences", stats.sentences],
          ["Paragraphs", stats.paragraphs],
          ["Lines", stats.lines],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-2xl border bg-background p-4 text-center">
            <p className="text-xs font-semibold text-muted-foreground">{label}</p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-foreground">{val}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-3">
          <span className="rounded-full bg-muted px-3 py-1 font-medium text-foreground">
            Reading time (~225 wpm): <strong>{stats.readingTimeMinutes} min</strong>
          </span>
          <span className="rounded-full bg-muted px-3 py-1 font-medium text-foreground">
            Speaking time (~130 wpm): <strong>{stats.speakingTimeMinutes} min</strong>
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={() => {
              void navigator.clipboard?.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 font-semibold text-foreground hover:bg-muted disabled:opacity-40"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Text"}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => setText("")}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 font-semibold text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      <textarea
        rows={10}
        aria-label="Text to count"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here..."
        className="w-full rounded-2xl border bg-background p-4 text-sm text-foreground outline-none focus:border-foreground"
      />

      {stats.topKeywords.length > 0 && (
        <div className="rounded-2xl border bg-muted/30 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Top Keywords (excluding common stop words)
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {stats.topKeywords.map((kw) => (
              <span
                key={kw.word}
                className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-semibold text-foreground"
              >
                <span>{kw.word}</span>
                <span className="rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                  {kw.count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}