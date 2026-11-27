"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/browser";
import { Download } from "lucide-react";
import { Badge, Button, Card, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { useToast } from "@/components/ui/client";
import { importQuestionsAction, validateImportAction, type ImportCheck, type ImportRow } from "@/app/actions/questions";

const HEADERS = ["subject_slug", "chapter_slug", "topic_slug", "difficulty", "stem", "option_a", "option_b", "option_c", "option_d", "option_e", "option_f", "correct", "explanation", "source_label", "source_year", "tags", "public_sample"];
const SAMPLE = ["physics", "newtonian-mechanics", "", "medium", "বল ও গতির ক্ষেত্রে ভর $m$ এবং ত্বরণ $a$ হলে বল কত?", "$F = ma$", "$F = m/a$", "$F = a/m$", "$F = m + a$", "", "", "A", "নিউটনের দ্বিতীয় সূত্র অনুযায়ী $F = ma$।", "", "", "mechanics,force", "no"];

function toRow(o: Record<string, string>): ImportRow {
  const g = (k: string) => (o[k] ?? "").toString().trim();
  return {
    subject_slug: g("subject_slug"), chapter_slug: g("chapter_slug"), topic_slug: g("topic_slug"), difficulty: g("difficulty"), stem: g("stem"),
    options: ["option_a", "option_b", "option_c", "option_d", "option_e", "option_f"].map(g), correct: g("correct"), explanation: g("explanation"),
    source_label: g("source_label"), source_year: g("source_year"), tags: g("tags"), public_sample: g("public_sample"),
  };
}

export function ImportPanel() {
  const toast = useToast();
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [checks, setChecks] = useState<ImportCheck[] | null>(null);
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);

  function template() {
    const csv = Papa.unparse([HEADERS, SAMPLE]);
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "prostutylab-question-import-template.csv"; a.click();
  }

  async function onFile(f: File) {
    setChecks(null); setDone(null); setName(f.name);
    let objs: Record<string, string>[] = [];
    try {
      if (/\.xlsx?$/i.test(f.name)) {
        const data = await readSheet(f);
        const [head, ...body] = data as unknown as (string | number | null)[][];
        const keys = (head ?? []).map((h) => String(h ?? "").trim().toLowerCase());
        objs = body.map((r) => Object.fromEntries(keys.map((k, i) => [k, String(r[i] ?? "")])));
      } else {
        const text = await f.text();
        const parsed = Papa.parse<Record<string, string>>(text.replace(/^﻿/, ""), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase() });
        objs = parsed.data;
      }
    } catch { toast("Could not read that file.", "error"); return; }
    const mapped = objs.slice(0, 1000).map(toRow);
    setRows(mapped);
    start(async () => { const r = await validateImportAction(mapped); setChecks(r.checks); });
  }

  const bad = checks?.filter((c) => !c.ok) ?? [];
  const good = (checks?.length ?? 0) - bad.length;

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4">
        <h2 className="text-lg">1. Get the template</h2>
        <p className="text-ink-600">One row per question. Use $…$ for math, x_{"{2}"} / x^{"{2}"} for sub/superscripts, and blank lines for paragraphs. <strong>correct</strong> accepts A–F, ক–চ or 1–6. Rows import as <em>needs review</em>.</p>
        <Button variant="outline" onClick={template}><Download className="size-4" aria-hidden />Download CSV template</Button>
      </Card>
      <Card className="space-y-3 p-4">
        <h2 className="text-lg">2. Upload your file (CSV or XLSX, up to 1000 rows)</h2>
        <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }} className="block" />
        {name ? <p className="text-ink-600">{name}: {rows.length} rows</p> : null}
      </Card>
      {checks ? (
        <Card className="space-y-3 p-4">
          <h2 className="text-lg">3. Preview and import</h2>
          <p><Badge tone="green">{good} valid</Badge> {bad.length ? <Badge tone="red">{bad.length} with problems</Badge> : null}</p>
          {bad.length ? (
            <div className="max-h-72 overflow-auto rounded-lg border border-ink-100">
              <table className={tableClass}><thead className="bg-surface"><tr><th className={thClass}>Row</th><th className={thClass}>Problems</th></tr></thead>
                <tbody className="divide-y divide-ink-100">{bad.slice(0, 200).map((c) => <tr key={c.row}><td className={tdClass}>{c.row}</td><td className={tdClass}>{c.errors.join("; ")}</td></tr>)}</tbody></table>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={pending || !good} onClick={() => start(async () => {
              const valid = rows.filter((_, i) => checks[i]?.ok);
              const r = await importQuestionsAction(valid);
              setDone(`Imported ${r.imported} question${r.imported === 1 ? "" : "s"}${r.failed.length ? `, ${r.failed.length} failed` : ""}.`);
              toast(`Imported ${r.imported}.`, r.failed.length ? "error" : "ok");
            })}>{pending ? "Working…" : `Import ${good} valid row${good === 1 ? "" : "s"}`}</Button>
            {bad.length ? <span className="text-ink-600">Problem rows are skipped. Fix the file and re-upload to include them.</span> : null}
          </div>
          {done ? <p role="status" className="rounded-lg bg-brand-50 p-3 text-brand-800">{done} <Link className="font-semibold underline" href="/questions?status=needs_review">Review them</Link></p> : null}
        </Card>
      ) : null}
    </div>
  );
}
