"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Printer } from "lucide-react";
import { Badge, Button, Card, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { ResourceForm, type Relations } from "@/components/resources/resource-form";
import { EXAM_FIELDS } from "@/lib/resources";
import { saveExamAction } from "@/app/actions/resources";
import { getAttemptSheetAction, publishResultsAction, unpublishResultsAction, validateExamAction, voidAttemptAction, type ExamProblem } from "@/app/actions/exams";
import { optionLabel } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";

export function ExamSettingsForm({ batchId, id, initial, relations }: { batchId: string; id: string | null; initial: Record<string, unknown> | null; relations?: Relations }) {
  const router = useRouter();
  return (
    <ResourceForm fields={EXAM_FIELDS} initial={initial} relations={relations} submitLabel={id ? "Save exam" : "Create exam (as draft)"}
      onSubmit={(v) => saveExamAction(batchId, id, v)}
      onDone={(r) => { if (!id && r.id) router.push(`/exams/${r.id}?tab=questions`); else router.refresh(); }} />
  );
}

export function ValidateBox({ examId }: { examId: string }) {
  const [res, setRes] = useState<{ ok: boolean; problems: ExamProblem[]; count: number } | null>(null);
  const [pending, start] = useTransition();
  return (
    <Card className="space-y-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg">Pre-schedule validation</h3>
        <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => setRes(await validateExamAction(examId)))}>{pending ? "Checking…" : "Run checks"}</Button>
      </div>
      {res ? (res.ok ? <p role="status" className="rounded-lg bg-brand-50 p-2 text-brand-800">All {res.count} questions look good. You can set the status to Scheduled.</p>
        : <ul role="alert" className="space-y-1 rounded-lg bg-danger-50 p-2 text-danger-600">{res.problems.map((p, i) => <li key={i}>{p.position ? `Q${p.position}: ` : ""}{p.message}</li>)}</ul>) : <p className="text-ink-600">Checks: question count, exactly one correct option, explanation present, no drafts or deleted questions.</p>}
    </Card>
  );
}

export function LiveRefresh({ live }: { live: boolean }) {
  const router = useRouter();
  useEffect(() => { if (!live) return; const id = setInterval(() => router.refresh(), 15000); return () => clearInterval(id); }, [live, router]);
  return live ? <Badge tone="red">live · auto-refreshing</Badge> : null;
}

export function PublishPanel({ examId, title, published, ended, isSuper }: { examId: string; title: string; published: boolean; ended: boolean; isSuper: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) => start(async () => { const r = await fn(); toast(r.message ?? "", r.ok ? "ok" : "error"); if (r.ok) { setOpen(false); router.refresh(); } });
  return (
    <Card className="space-y-2 p-4">
      <h3 className="text-lg">Results</h3>
      {published ? (
        <div className="space-y-2"><Badge tone="green">Published</Badge>
          {isSuper ? <div><Button size="sm" variant="danger" disabled={pending} onClick={() => { if (window.confirm("Unpublish results? Students will see “awaiting results” again and ranks are cleared.")) run(() => unpublishResultsAction(examId)); }}>Unpublish (super admin)</Button></div> : <p className="text-sm text-ink-600">Only a super admin can unpublish.</p>}</div>
      ) : (
        <div className="space-y-2">
          <p className="text-ink-600">Publishing finalises all attempts, ranks students (score ↓, time ↑, submitted ↑), emails everyone and shows the public merit list.</p>
          <Button onClick={() => setOpen(true)}>Publish results…</Button>
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Publish results">
        <p className="mb-3">This cannot be done silently: students are notified immediately.{!ended ? <strong className="text-danger-600"> The exam window has not ended yet; unfinished attempts will be force-submitted.</strong> : null}</p>
        <label className="mb-3 block text-sm font-semibold">Type the exam title to confirm
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={title} className="mt-1 w-full rounded-lg border border-ink-300 px-3 py-2" /></label>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={pending || typed.trim() !== title.trim()} onClick={() => run(() => publishResultsAction(examId, !ended))}>{pending ? "Publishing…" : "Publish"}</Button></div>
      </Modal>
    </Card>
  );
}

export interface ResultRow { attempt_id: string; full_name: string | null; email: string; institution: string | null; status: string; score: number | null; total_marks: number | null; correct_count: number | null; wrong_count: number | null; skipped_count: number | null; time_taken_seconds: number | null; rank: number | null; tab_switch_count: number; submitted_at: string | null }

export function ResultsTable({ examId, rows, published, title }: { examId: string; rows: ResultRow[]; published: boolean; title: string }) {
  const router = useRouter();
  const toast = useToast();
  const [sheet, setSheet] = useState<Awaited<ReturnType<typeof getAttemptSheetAction>>>(null);
  const [name, setName] = useState("");
  function csv() {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["rank", "name", "email", "institution", "score", "total", "correct", "wrong", "skipped", "time_seconds", "tab_switches", "status"].join(","),
      ...rows.map((r) => [r.rank, r.full_name, r.email, r.institution, r.score, r.total_marks, r.correct_count, r.wrong_count, r.skipped_count, r.time_taken_seconds, r.tab_switch_count, r.status].map(esc).join(","))];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" })); a.download = `merit-list-${title.replace(/\W+/g, "-").slice(0, 30)}.csv`; a.click();
  }
  return (
    <Card className="overflow-x-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
        <h3 className="text-lg">{rows.length} participant{rows.length === 1 ? "" : "s"}</h3>
        <div className="flex gap-2"><Button size="sm" variant="outline" onClick={csv} disabled={!rows.length}><Download className="size-4" aria-hidden />CSV</Button>
          <a href={`/exams/${examId}/print`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-ink-300 bg-white px-3 text-sm font-semibold hover:bg-brand-50"><Printer className="size-4" aria-hidden />Print / PDF</a></div>
      </div>
      <table className={tableClass}>
        <thead className="border-y border-ink-100 bg-surface"><tr><th className={thClass}>#</th><th className={thClass}>Student</th><th className={thClass}>Score</th><th className={thClass}>✓ / ✗ / –</th><th className={thClass}>Time</th><th className={thClass}>Tab switches</th><th className={thClass}>Status</th><th className={thClass} /></tr></thead>
        <tbody className="divide-y divide-ink-100">
          {rows.map((r) => (
            <tr key={r.attempt_id}>
              <td className={tdClass}>{r.rank ?? "—"}</td>
              <td className={tdClass}><strong>{r.full_name ?? "—"}</strong><div className="text-ink-600">{r.email}</div></td>
              <td className={tdClass}>{r.score ?? "—"} / {r.total_marks ?? "—"}</td>
              <td className={tdClass}>{r.correct_count ?? 0} / {r.wrong_count ?? 0} / {r.skipped_count ?? 0}</td>
              <td className={tdClass}>{r.time_taken_seconds != null ? `${Math.floor(r.time_taken_seconds / 60)}m ${r.time_taken_seconds % 60}s` : "—"}</td>
              <td className={tdClass}>{r.tab_switch_count}</td>
              <td className={tdClass}><Badge tone={r.status === "in_progress" ? "amber" : "green"}>{r.status.replace("_", " ")}</Badge></td>
              <td className={tdClass}><div className="flex gap-1">
                <Button size="xs" variant="outline" onClick={async () => { setName(r.full_name ?? r.email); setSheet(await getAttemptSheetAction(r.attempt_id)); }}>Answers</Button>
                {!published ? <Button size="xs" variant="ghost" onClick={async () => { if (!window.confirm("Void this attempt? The student may start again if the window is open.")) return; const x = await voidAttemptAction(r.attempt_id, examId); toast(x.message ?? "", x.ok ? "ok" : "error"); if (x.ok) router.refresh(); }}>Void</Button> : null}
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={!!sheet} onClose={() => setSheet(null)} title={`Answer sheet — ${name}`} wide>
        {sheet ? (
          <div className="space-y-3">
            <p className="text-ink-600">Score {sheet.attempt.score}/{sheet.attempt.total_marks} · ✓ {sheet.attempt.correct_count} ✗ {sheet.attempt.wrong_count} – {sheet.attempt.skipped_count} · {sheet.attempt.tab_switch_count} tab switches</p>
            <table className={tableClass}><thead className="bg-surface"><tr><th className={thClass}>#</th><th className={thClass}>Question</th><th className={thClass}>Chosen</th><th className={thClass}>Correct</th></tr></thead>
              <tbody className="divide-y divide-ink-100">{sheet.questions.map((q) => (
                <tr key={q.position} className={q.selected && q.is_correct === false ? "bg-danger-50/60" : ""}><td className={tdClass}>{q.position}</td><td className={tdClass}>{q.stem}</td><td className={tdClass}>{q.selected ? optionLabel(q.selected - 1) : "—"}</td><td className={tdClass}>{q.correct ? optionLabel(q.correct - 1) : "—"}</td></tr>))}</tbody></table>
          </div>
        ) : null}
      </Modal>
      {rows.length === 0 ? <p className="p-4 text-center text-ink-600">No attempts yet.</p> : null}
      <p className="hidden">{formatDateTime(null)}</p>
    </Card>
  );
}
