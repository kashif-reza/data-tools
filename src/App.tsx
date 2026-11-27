import { Hash, Home, Lock, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { HashRouter, Link, Route, Routes, useParams } from "react-router-dom";
import { CsvCleanerWorkspace } from "./tools/csv-cleaner/Workspace";
import { RemoveDuplicatesWorkspace } from "./tools/remove-duplicates/Workspace";
import { TrimNormalizeWorkspace } from "./tools/trim-normalize/Workspace";
import { DateStandardizerWorkspace } from "./tools/date-standardizer/Workspace";
import { ColumnSplitterWorkspace } from "./tools/column-splitter/Workspace";
import { CsvJsonWorkspace } from "./tools/csv-json/Workspace";
import { ExcelToCsvWorkspace } from "./tools/excel-to-csv/Workspace";
import { CsvColumnExtractorWorkspace } from "./tools/csv-column-extractor/Workspace";
import { CsvDelimiterConverterWorkspace } from "./tools/csv-delimiter-converter/Workspace";
import { ExcelFormulaHelperWorkspace } from "./tools/excel-formula-helper/Workspace";
import { CompareCsvFilesWorkspace } from "./tools/compare-csv-files/Workspace";
import { JsonToExcelWorkspace } from "./tools/json-to-excel/Workspace";
import { WordCounterWorkspace } from "./tools/word-counter/Workspace";
import { CaseConverterWorkspace } from "./tools/case-converter/Workspace";
import { RemoveLineBreaksWorkspace } from "./tools/remove-line-breaks/Workspace";
import { FindReplaceWorkspace } from "./tools/find-replace/Workspace";
import { TextSorterWorkspace } from "./tools/text-sorter/Workspace";
import { DuplicateLineRemoverWorkspace } from "./tools/duplicate-line-remover/Workspace";
import { LoremIpsumGeneratorWorkspace } from "./tools/lorem-ipsum-generator/Workspace";
import { MarkdownToHtmlWorkspace } from "./tools/markdown-to-html/Workspace";
import { HtmlToMarkdownWorkspace } from "./tools/html-to-markdown/Workspace";
import { MarkdownEditorWorkspace } from "./tools/markdown-editor/Workspace";
import { CitationGeneratorWorkspace } from "./tools/citation-generator/Workspace";

interface ToolDef {
  path: string;
  name: string;
  desc: string;
  icon: string;
  component: () => JSX.Element;
}

const TOOLS: ToolDef[] = [
  { path: "csv-cleaner", name: "CSV Data Workbench", desc: "Import CSVs, chain cleaning operations, preview before/after, and export.", icon: "FileSpreadsheet", component: CsvCleanerWorkspace },
  { path: "remove-duplicates", name: "Remove Duplicates", desc: "Find and remove repeated CSV rows across all or selected columns.", icon: "CopyX", component: RemoveDuplicatesWorkspace },
  { path: "trim-normalize", name: "Trim & Normalize", desc: "Strip extra whitespace and standardize text casing across columns.", icon: "CaseSensitive", component: TrimNormalizeWorkspace },
  { path: "date-standardizer", name: "Standardize Dates", desc: "Convert supported date formats into consistent ISO or regional dates.", icon: "CalendarDays", component: DateStandardizerWorkspace },
  { path: "column-splitter", name: "Column Splitter", desc: "Split one CSV column into multiple columns using a chosen delimiter.", icon: "Columns3", component: ColumnSplitterWorkspace },
  { path: "csv-json", name: "CSV ⇄ JSON", desc: "Convert data between RFC-4180 CSV and structured JSON with nested object flattening and file upload.", icon: "ArrowLeftRight", component: CsvJsonWorkspace },
  { path: "excel-to-csv", name: "Excel to CSV Converter", desc: "Convert multi-sheet .XLSX Excel workbooks and spreadsheets into clean RFC-4180 CSV files locally.", icon: "FileSpreadsheet", component: ExcelToCsvWorkspace },
  { path: "csv-column-extractor", name: "CSV Column Extractor", desc: "Select, reorder, and extract specific columns from a CSV dataset into a streamlined CSV file.", icon: "Columns3", component: CsvColumnExtractorWorkspace },
  { path: "csv-delimiter-converter", name: "CSV Delimiter Converter", desc: "Convert CSV files between comma, semicolon, tab (TSV), and pipe delimiters with RFC-4180 escaping.", icon: "ArrowLeftRight", component: CsvDelimiterConverterWorkspace },
  { path: "excel-formula-helper", name: "Excel Formula Helper", desc: "Build and explain XLOOKUP, VLOOKUP, INDEX/MATCH, SUMIFS, IF, and PMT formulas with IFERROR protection.", icon: "Calculator", component: ExcelFormulaHelperWorkspace },
  { path: "compare-csv-files", name: "Compare Two CSV Files", desc: "Compare two CSV datasets by row index or primary key column to highlight added, removed, and modified cells.", icon: "GitCompare", component: CompareCsvFilesWorkspace },
  { path: "json-to-excel", name: "JSON to Excel Converter", desc: "Convert JSON arrays and nested objects into downloadable .XLSX Excel workbooks with live sheet preview.", icon: "FileSpreadsheet", component: JsonToExcelWorkspace },
  { path: "word-counter", name: "Word & Character Counter", desc: "Count words, characters, sentences, paragraphs, reading time, and top keywords.", icon: "AlignLeft", component: WordCounterWorkspace },
  { path: "case-converter", name: "Case Converter", desc: "Convert text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case.", icon: "CaseSensitive", component: CaseConverterWorkspace },
  { path: "remove-line-breaks", name: "Remove Line Breaks", desc: "Strip unwanted line breaks or collapse multiple blank lines into clean paragraphs.", icon: "WrapText", component: RemoveLineBreaksWorkspace },
  { path: "find-replace", name: "Find & Replace Text", desc: "Search and replace text strings or regular expressions with instant match counts.", icon: "Replace", component: FindReplaceWorkspace },
  { path: "text-sorter", name: "Text Sorter", desc: "Sort lines alphabetically (A–Z or Z–A), numerically, by length, or in reverse.", icon: "ArrowDownAZ", component: TextSorterWorkspace },
  { path: "duplicate-line-remover", name: "Duplicate Line Remover", desc: "Remove duplicate lines from text lists while preserving original or sorted order.", icon: "ListChecks", component: DuplicateLineRemoverWorkspace },
  { path: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", desc: "Generate customizable placeholder paragraphs, sentences, or words with optional HTML tags.", icon: "FileText", component: LoremIpsumGeneratorWorkspace },
  { path: "markdown-to-html", name: "Markdown to HTML", desc: "Convert Markdown documents, tables, task lists, and code blocks into clean semantic HTML.", icon: "FileText", component: MarkdownToHtmlWorkspace },
  { path: "html-to-markdown", name: "HTML to Markdown", desc: "Transform HTML headings, lists, links, tables, and code blocks into clean Markdown syntax.", icon: "ArrowLeftRight", component: HtmlToMarkdownWorkspace },
  { path: "markdown-editor", name: "Markdown Editor & Preview", desc: "Write Markdown with a formatting toolbar, live side-by-side HTML preview, word counts, and .MD/.HTML export.", icon: "AlignLeft", component: MarkdownEditorWorkspace },
  { path: "citation-generator", name: "Citation Generator", desc: "Format academic bibliography references and in-text citations in APA 7th, MLA 9th, Chicago, Harvard, and IEEE styles.", icon: "FileSignature", component: CitationGeneratorWorkspace },
];

function findTool(slug: string): ToolDef | undefined {
  return TOOLS.find((t) => t.path === slug);
}

function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? findTool(slug) : undefined;
  if (!tool) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Tool not found</h1>
        <Link to="/" className="mt-4 inline-block text-sm underline">← Back to all tools</Link>
      </div>
    );
  }
  const Comp = tool.component;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <Home className="h-3 w-3" /> All Data &amp; Text Tools
      </Link>
      <section className="rounded-[1.75rem] border bg-card p-5 shadow-card sm:p-8">
        <div className="border-b pb-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Data &amp; Text Tools</span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{tool.desc}</p>
        </div>
        <div className="mt-6"><Comp /></div>
      </section>
    </div>
  );
}

function HomePage() {
  const [q, setQ] = useState("");
  const filtered = q.trim()
    ? TOOLS.filter((t) =>
        t.name.toLowerCase().includes(q.toLowerCase()) ||
        t.desc.toLowerCase().includes(q.toLowerCase())
      )
    : TOOLS;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Data &amp; Text Tools</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">{"23 browser-based CSV, Excel, JSON and text utilities — clean, convert, deduplicate, compare, format and more."}</p>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tools…"
          className="mx-auto mt-4 block w-full max-w-sm rounded-full border bg-card px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tool) => (
          <Link
            key={tool.path}
            to={`/tool/${tool.path}`}
            className="flex flex-col gap-2 rounded-2xl border bg-card p-5 transition hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground text-xs">
                <Hash className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold leading-snug">{tool.name}</h2>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{tool.desc}</p>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 py-12 text-center text-sm text-muted-foreground">
            No tools match "{q}"
          </div>
        )}
      </div>
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-sm sm:text-base">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground text-xs">
              <Hash className="h-4 w-4" />
            </span>
            Data &amp; Text Tools
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1"><ShieldCheck className="h-3 w-3" />Browser-Based</span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1"><Lock className="h-3 w-3" />No Uploads</span>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t py-4 text-center text-xs text-muted-foreground">
        {TOOLS.length} browser-only utilities — everything runs privately in your browser.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tool/:slug" element={<ToolPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
