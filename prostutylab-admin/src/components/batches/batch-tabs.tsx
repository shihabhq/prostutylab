"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Download, Plus, Trash2 } from "lucide-react";
import { Button, Card, Field, inputClass, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { useToast } from "@/components/ui/client";
import { ResourceForm, type Relations } from "@/components/resources/resource-form";
import { BATCH_FIELDS } from "@/lib/resources";
import { saveBatchAction } from "@/app/actions/resources";
import { attachInstructorAction, bulkGrantAction, detachInstructorAction, reorderInstructorsAction, saveCurriculumAction } from "@/app/actions/batches";
import { formatDate } from "@/shared/format";

export function BatchDetailsForm({ id, initial, relations }: { id: string | null; initial: Record<string, unknown> | null; relations: Relations }) {
  const router = useRouter();
  return (
    <ResourceForm fields={BATCH_FIELDS} initial={initial} relations={relations} suggestSlugFrom="title_en" submitLabel={id ? "Save batch" : "Create batch"}
      onSubmit={(v) => saveBatchAction(id, v)}
      onDone={(r) => { if (!id && r.id) router.push(`/batches/${r.id}`); else router.refresh(); }} />
  );
}

export function InstructorsTab({ batchId, linked, all }: { batchId: string; linked: { link_id: string; name: string; role_label: string | null }[]; all: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pick, setPick] = useState("");
  const [role, setRole] = useState("");
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) => start(async () => { const r = await fn(); toast(r.message ?? "", r.ok ? "ok" : "error"); if (r.ok) router.refresh(); });
  const move = (i: number, d: -1 | 1) => { const ids = linked.map((l) => l.link_id); [ids[i], ids[i + d]] = [ids[i + d], ids[i]]; run(() => reorderInstructorsAction(batchId, ids)); };
  const free = all.filter((a) => !linked.some((l) => l.name === a.name));
  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4">
        <h2 className="text-lg">Attached instructors</h2>
        {linked.length ? <ul className="divide-y divide-ink-100">{linked.map((l, i) => (
          <li key={l.link_id} className="flex items-center gap-2 py-2"><span className="flex-1"><strong>{l.name}</strong>{l.role_label ? <span className="text-ink-600"> · {l.role_label}</span> : null}</span>
            <Button size="xs" variant="ghost" disabled={i === 0 || pending} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="size-4" /></Button>
            <Button size="xs" variant="ghost" disabled={i === linked.length - 1 || pending} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="size-4" /></Button>
            <Button size="xs" variant="ghost" disabled={pending} onClick={() => run(() => detachInstructorAction(batchId, l.link_id))} aria-label="Detach"><Trash2 className="size-4" /></Button></li>))}</ul> : <p className="text-ink-600">None yet.</p>}
      </Card>
      <Card className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Instructor" htmlFor="ins"><select id="ins" value={pick} onChange={(e) => setPick(e.target.value)} className={inputClass}><option value="">— choose —</option>{free.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
        <Field label="Role label (optional)" htmlFor="rl"><input id="rl" value={role} onChange={(e) => setRole(e.target.value)} className={inputClass} placeholder="e.g. Physics" /></Field>
        <Button disabled={!pick || pending} onClick={() => run(async () => { const r = await attachInstructorAction(batchId, pick, role); if (r.ok) { setPick(""); setRole(""); } return r; })}>Attach</Button>
        <p className="text-sm text-ink-600 sm:col-span-3">Create instructors under <a className="font-semibold text-brand-700 underline" href="/content?tab=instructors">Content → Instructors</a>.</p>
      </Card>
    </div>
  );
}

type Item = { title: string; description: string; exam_id: string; subject_ids: string[] };
export function CurriculumTab({ batchId, initial, exams }: { batchId: string; initial: Item[]; exams: { id: string; title: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState<Item[]>(initial);
  const [pending, start] = useTransition();
  const set = (i: number, p: Partial<Item>) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const swap = (i: number, d: -1 | 1) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; setItems(n); };
  return (
    <Card className="space-y-3 p-4">
      <p className="text-ink-600">The public routine / syllabus shown on the batch page, in order.</p>
      {items.map((it, i) => (
        <div key={i} className="grid gap-2 rounded-lg border border-ink-100 p-2 md:grid-cols-[1fr_1.4fr_12rem_auto]">
          <input aria-label={`Title ${i + 1}`} placeholder="Title" value={it.title} onChange={(e) => set(i, { title: e.target.value })} className={inputClass} />
          <input aria-label={`Description ${i + 1}`} placeholder="Description" value={it.description} onChange={(e) => set(i, { description: e.target.value })} className={inputClass} />
          <select aria-label={`Exam ${i + 1}`} value={it.exam_id} onChange={(e) => set(i, { exam_id: e.target.value })} className={inputClass}><option value="">No linked exam</option>{exams.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
          <div className="flex gap-1"><Button size="xs" variant="ghost" disabled={i === 0} onClick={() => swap(i, -1)} aria-label="Up"><ArrowUp className="size-4" /></Button><Button size="xs" variant="ghost" disabled={i === items.length - 1} onClick={() => swap(i, 1)} aria-label="Down"><ArrowDown className="size-4" /></Button><Button size="xs" variant="ghost" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 className="size-4" /></Button></div>
        </div>
      ))}
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="outline" size="sm" onClick={() => setItems([...items, { title: "", description: "", exam_id: "", subject_ids: [] }])}><Plus className="size-4" aria-hidden />Add row</Button>
        <Button disabled={pending} onClick={() => start(async () => { const r = await saveCurriculumAction(batchId, items.map((x) => ({ ...x, exam_id: x.exam_id || null }))); toast(r.message ?? "", r.ok ? "ok" : "error"); if (r.ok) router.refresh(); })}>{pending ? "Saving…" : "Save curriculum"}</Button>
      </div>
    </Card>
  );
}

export interface Student { enrollment_id: string; user_id: string; email: string; full_name: string | null; phone: string | null; institution: string | null; source: string; starts_at: string; expires_at: string | null; status: string }
export function StudentsTab({ batchId, students, title }: { batchId: string; students: Student[]; title: string }) {
  const router = useRouter();
  const toast = useToast();
  const [emails, setEmails] = useState("");
  const [pending, start] = useTransition();
  function csv() {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["name", "email", "phone", "institution", "source", "status", "starts", "expires"].join(","), ...students.map((s) => [s.full_name, s.email, s.phone, s.institution, s.source, s.status, s.starts_at, s.expires_at].map(esc).join(","))];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" })); a.download = `students-${title.replace(/\W+/g, "-").slice(0, 30)}.csv`; a.click();
  }
  return (
    <div className="space-y-4">
      <Card className="space-y-2 p-4">
        <h2 className="text-lg">Bulk grant from emails</h2>
        <textarea aria-label="Emails" rows={3} value={emails} onChange={(e) => setEmails(e.target.value)} placeholder="One email per line (students must already have an account)" className={inputClass} />
        <Button disabled={pending || !emails.trim()} onClick={() => start(async () => { const r = await bulkGrantAction(batchId, emails); toast(r.message ?? "", r.ok ? "ok" : "error"); if (r.ok) { setEmails(""); router.refresh(); } })}>Grant access</Button>
      </Card>
      <Card className="overflow-x-auto">
        <div className="flex items-center justify-between p-3"><h2 className="text-lg">{students.length} enrolled</h2><Button size="sm" variant="outline" onClick={csv} disabled={!students.length}><Download className="size-4" aria-hidden />Export CSV</Button></div>
        <table className={tableClass}><thead className="border-y border-ink-100 bg-surface"><tr><th className={thClass}>Name</th><th className={thClass}>Email</th><th className={thClass}>Phone</th><th className={thClass}>Source</th><th className={thClass}>Until</th><th className={thClass}>Status</th></tr></thead>
          <tbody className="divide-y divide-ink-100">{students.map((s) => <tr key={s.enrollment_id}><td className={tdClass}><a className="font-semibold text-brand-700 hover:underline" href={`/users/${s.user_id}`}>{s.full_name || "—"}</a></td><td className={tdClass}>{s.email}</td><td className={tdClass}>{s.phone}</td><td className={tdClass}>{s.source}</td><td className={tdClass}>{s.expires_at ? formatDate(s.expires_at) : "—"}</td><td className={tdClass}>{s.status}</td></tr>)}</tbody></table>
      </Card>
    </div>
  );
}
