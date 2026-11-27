"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, EmptyRow, inputClass, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { bulkQuestionAction } from "@/app/actions/questions";
import type { Tax } from "./question-editor";

export interface QRow { id: string; stem_text: string; difficulty: string; review_status: string; source_kind: string; is_public_sample: boolean; subject: string | null; chapter: string | null; topic: string | null; has_image: boolean; used: boolean }

const tone = (s: string) => (s === "approved" ? "green" : s === "draft" ? "gray" : "amber") as "green" | "gray" | "amber";

export function QuestionTable({ rows, tax }: { rows: QRow[]; tax: Tax }) {
  const router = useRouter();
  const toast = useToast();
  const [sel, setSel] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const [move, setMove] = useState(false);
  const [m, setM] = useState({ subject_id: "", chapter_id: "", topic_id: "" });

  const run = (action: "delete" | "set_status" | "set_public" | "move_topic", value?: unknown, confirmText?: string) => {
    if (!sel.length) return;
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      const r = await bulkQuestionAction(sel, action, value);
      toast(r.message, r.ok ? "ok" : "error");
      if (r.ok) { setSel([]); setMove(false); router.refresh(); }
    });
  };
  if (!rows.length) return <EmptyRow>No questions match these filters.</EmptyRow>;
  const all = sel.length === rows.length;

  return (
    <div className="space-y-3">
      {sel.length ? (
        <Card className="sticky top-2 z-10 flex flex-wrap items-center gap-2 border-brand-200 bg-brand-50 p-2">
          <strong className="px-2">{sel.length} selected</strong>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => run("set_status", "approved")}>Approve</Button>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => run("set_status", "needs_review")}>Needs review</Button>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => run("set_status", "draft")}>Draft</Button>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => run("set_public", true)}>Make public sample</Button>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => run("set_public", false)}>Remove public</Button>
          <Button size="xs" variant="outline" disabled={pending} onClick={() => setMove(true)}>Move topic…</Button>
          <Button size="xs" variant="danger" disabled={pending} onClick={() => run("delete", undefined, `Delete ${sel.length} question(s)? They can be restored later.`)}>Delete</Button>
        </Card>
      ) : null}
      <Card className="overflow-x-auto">
        <table className={tableClass}>
          <thead className="border-b border-ink-100 bg-surface"><tr>
            <th className={thClass}><input type="checkbox" aria-label="Select all" checked={all} onChange={(e) => setSel(e.target.checked ? rows.map((r) => r.id) : [])} className="size-4 accent-brand-700" /></th>
            <th className={thClass}>Question</th><th className={thClass}>Scope</th><th className={thClass}>Level</th><th className={thClass}>Status</th><th className={thClass}>Flags</th></tr></thead>
          <tbody className="divide-y divide-ink-100">
            {rows.map((r) => (
              <tr key={r.id} className={sel.includes(r.id) ? "bg-brand-50/60" : ""}>
                <td className={tdClass}><input type="checkbox" aria-label={`Select ${r.stem_text.slice(0, 30)}`} checked={sel.includes(r.id)} onChange={(e) => setSel(e.target.checked ? [...sel, r.id] : sel.filter((x) => x !== r.id))} className="size-4 accent-brand-700" /></td>
                <td className={`${tdClass} max-w-md`}><Link href={`/questions/${r.id}`} className="line-clamp-2 font-medium text-brand-700 hover:underline">{r.stem_text || "(image question)"}</Link></td>
                <td className={tdClass}><div className="text-ink-600">{[r.subject, r.chapter, r.topic].filter(Boolean).join(" › ")}</div></td>
                <td className={tdClass}>{r.difficulty}</td>
                <td className={tdClass}><Badge tone={tone(r.review_status)}>{r.review_status.replace("_", " ")}</Badge></td>
                <td className={tdClass}><div className="flex flex-wrap gap-1">{r.is_public_sample ? <Badge tone="blue">public</Badge> : null}{r.used ? <Badge>in exam</Badge> : null}{r.has_image ? <Badge>image</Badge> : null}{r.source_kind === "seed_ai" ? <Badge tone="amber">seed</Badge> : r.source_kind === "past_paper" ? <Badge tone="green">past paper</Badge> : null}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Modal open={move} onClose={() => setMove(false)} title={`Move ${sel.length} question(s)`}>
        <div className="space-y-3">
          <select aria-label="Subject" value={m.subject_id} onChange={(e) => setM({ subject_id: e.target.value, chapter_id: "", topic_id: "" })} className={inputClass}><option value="">Subject…</option>{tax.subjects.map((s) => <option key={s.id} value={s.id}>{s.name_bn}</option>)}</select>
          <select aria-label="Chapter" value={m.chapter_id} onChange={(e) => setM({ ...m, chapter_id: e.target.value, topic_id: "" })} className={inputClass} disabled={!m.subject_id}><option value="">Chapter…</option>{tax.chapters.filter((c) => c.subject_id === m.subject_id).map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}</select>
          <select aria-label="Topic" value={m.topic_id} onChange={(e) => setM({ ...m, topic_id: e.target.value })} className={inputClass} disabled={!m.chapter_id}><option value="">Topic…</option>{tax.topics.filter((t) => t.chapter_id === m.chapter_id).map((t) => <option key={t.id} value={t.id}>{t.name_bn}</option>)}</select>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setMove(false)}>Cancel</Button><Button disabled={!m.subject_id || pending} onClick={() => run("move_topic", { subject_id: m.subject_id, chapter_id: m.chapter_id || null, topic_id: m.topic_id || null })}>Move</Button></div>
        </div>
      </Modal>
    </div>
  );
}
