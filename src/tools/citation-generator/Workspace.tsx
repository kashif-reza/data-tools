import { BookOpen, Check, Copy, Plus, Trash2 } from "lucide-react";

import { useState } from "react";

import { generateFormattedCitation, type CitationAuthor, type CitationSourceType, type CitationStyle } from "@/lib/release3-tools";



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
// 10. CITATION GENERATOR
// ============================================================================

function CitationGeneratorTool() {
  const [style, setStyle] = useState<CitationStyle>("apa");
  const [sourceType, setSourceType] = useState<CitationSourceType>("journal");
  const [authors, setAuthors] = useState<CitationAuthor[]>([
    { firstName: "Elena", lastName: "Rostova" },
    { firstName: "Marcus", lastName: "Vance" },
  ]);
  const [title, setTitle] = useState(
    "Privacy-Preserving Local Browser Architectures for High-Throughput Data Processing",
  );
  const [containerTitle, setContainerTitle] = useState("Journal of Web Systems Engineering");
  const [publisher, setPublisher] = useState("ACM Press");
  const [year, setYear] = useState("2026");
  const [volume, setVolume] = useState("18");
  const [issue, setIssue] = useState("4");
  const [pages, setPages] = useState("210-228");
  const [doi, setDoi] = useState("10.1145/3600000.3600123");
  const [url, setUrl] = useState("https://example.com/research/local-web-processing");
  const [savedList, setSavedList] = useState<string[]>([]);

  const citation = generateFormattedCitation({
    style,
    sourceType,
    authors,
    title,
    containerTitle,
    publisher,
    year,
    volume,
    issue,
    pages,
    doi,
    url,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["apa", "mla", "chicago", "harvard", "ieee"] as CitationStyle[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStyle(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase transition ${
                style === st
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(["journal", "website", "book"] as CitationSourceType[]).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceType(src)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                sourceType === src
                  ? "bg-foreground text-background"
                  : "border bg-card text-foreground"
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Authors
              </span>
              <button
                type="button"
                onClick={() => setAuthors((prev) => [...prev, { firstName: "", lastName: "" }])}
                className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1 text-xs font-semibold hover:bg-muted"
              >
                <Plus className="h-3.5 w-3.5" /> Add Author
              </button>
            </div>
            {authors.map((a, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  aria-label={`Author ${idx + 1} first name`}
                  placeholder="First name"
                  value={a.firstName}
                  onChange={(e) =>
                    setAuthors((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, firstName: e.target.value } : item,
                      ),
                    )
                  }
                  className="col-span-5 rounded-xl border bg-background px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  aria-label={`Author ${idx + 1} last name`}
                  placeholder="Last name"
                  value={a.lastName}
                  onChange={(e) =>
                    setAuthors((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, lastName: e.target.value } : item,
                      ),
                    )
                  }
                  className="col-span-6 rounded-xl border bg-background px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  aria-label={`Remove author ${idx + 1}`}
                  disabled={authors.length <= 1}
                  onClick={() => setAuthors((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 grid place-items-center rounded-xl border text-muted-foreground hover:text-destructive disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="cit-title" className="text-xs font-semibold">
                Article / Book / Page Title
              </label>
              <input
                id="cit-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-container" className="text-xs font-semibold">
                Journal / Website Name
              </label>
              <input
                id="cit-container"
                type="text"
                value={containerTitle}
                onChange={(e) => setContainerTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-publisher" className="text-xs font-semibold">
                Publisher / Institution
              </label>
              <input
                id="cit-publisher"
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-year" className="text-xs font-semibold">
                Publication Year
              </label>
              <input
                id="cit-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-pages" className="text-xs font-semibold">
                Pages (e.g. 210-228)
              </label>
              <input
                id="cit-pages"
                type="text"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-vol" className="text-xs font-semibold">
                Volume
              </label>
              <input
                id="cit-vol"
                type="text"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="cit-issue" className="text-xs font-semibold">
                Issue
              </label>
              <input
                id="cit-issue"
                type="text"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cit-doi" className="text-xs font-semibold">
                DOI or URL
              </label>
              <input
                id="cit-doi"
                type="text"
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="10.1145/... or https://..."
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-5">
          <div className="rounded-3xl border bg-card p-4 shadow-card space-y-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden /> Formatted Reference (
                {style.toUpperCase()})
              </span>
              <CopyButton text={citation.bibliography} label="Copy Reference" />
            </div>
            <p className="break-words rounded-2xl border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
              {citation.bibliography}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <div className="min-w-0">
                <span className="text-xs text-muted-foreground">In-Text Citation: </span>
                <code className="break-words font-mono text-xs font-bold">{citation.inText}</code>
              </div>
              <CopyButton text={citation.inText} label="Copy In-Text" />
            </div>

            <button
              type="button"
              onClick={() =>
                setSavedList((prev) =>
                  prev.includes(citation.bibliography) ? prev : [...prev, citation.bibliography],
                )
              }
              className="w-full rounded-full bg-primary py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90"
            >
              + Add to Bibliography List ({savedList.length})
            </button>
          </div>

          {savedList.length > 0 && (
            <div className="rounded-2xl border bg-muted/30 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">Saved Bibliography ({savedList.length})</span>
                <CopyButton text={[...savedList].sort().join("\n\n")} label="Copy All" />
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {[...savedList].sort().map((entry, idx) => (
                  <li
                    key={idx}
                    className="break-words rounded-xl border bg-card p-2.5 text-foreground"
                  >
                    {entry}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CitationGeneratorWorkspace() {
  return <CitationGeneratorTool />;
}
