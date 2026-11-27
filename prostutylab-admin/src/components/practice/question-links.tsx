"use client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Search, X } from "lucide-react";
import { Badge, Button, Card, inputClass } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { QuestionEditor, type Tax } from "@/components/questions/question-editor";
import {
  addQuestionsAction, getLinkedAction, randomFillAction, removeLinkAction, reorderLinksAction, searchQuestionsAction, setLinkMarksAction,
  type FoundQ, type LinkedQ,
} from "@/app/actions/links";

type Kind = "exam" | "practice";

function Row({ r, i, kind, onRemove, onMarks }: { r: LinkedQ; i: number; kind: Kind; onRemove: () => void; onMarks: (m: number | null) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: r.link_id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`flex items-center gap-2 rounded-lg border bg-white px-2 py-1.5 ${isDragging ? "z-10 shadow-lift" : "border-ink-100"} ${r.deleted || r.correct_count !== 1 ? "border-danger-600" : ""}`}>
      <button type="button" className="cursor-grab touch-none rounded p-1 text-ink-600 hover:bg-ink-100" aria-label={`Drag question ${i + 1}`} {...attributes} {...listeners}><GripVertical className="size-4" /></button>
      <span className="w-7 shrink-0 text-center font-semibold">{i + 1}</span>
      <span className="min-w-0 flex-1 truncate" title={r.stem}>{r.stem || "(image question)"}</span>
      {r.deleted ? <Badge tone="red">deleted</Badge> : <Badge tone={r.review_status === "approved" ? "green" : r.review_status === "draft" ? "gray" : "amber"}>{r.review_status.replace("_", " ")}</Badge>}
      {kind === "exam" ? <input aria-label={`Marks for question ${i + 1}`} placeholder="marks" defaultValue={r.marks ?? ""} onBlur={(e) => onMarks(e.target.value === "" ? null : Number(e.target.value))} className="w-16 rounded-md border border-ink-300 px-1.5 py-1 text-sm" /> : null}
      <button type="button" onClick={onRemove} aria-label="Remove question" className="rounded p-1.5 text-ink-600 hover:bg-danger-50 hover:text-danger-600"><X className="size-4" /></button>
    </li>
  );
}

export function QuestionLinks({ kind, ownerId, tax, onChange }: { kind: Kind; ownerId: string; tax: Tax; onChange?: (n: number) => void }) {
  const toast = useToast();
  const [list, setList] = useState<LinkedQ[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pending, start] = useTransition();
  const [pick, setPick] = useState(false);
  const [creating, setCreating] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const load = useCallback(async () => { const l = await getLinkedAction(kind, ownerId); setList(l); setLoaded(true); onChange?.(l.length); }, [kind, ownerId, onChange]);
  useEffect(() => {
    let alive = true;
    void getLinkedAction(kind, ownerId).then((l) => { if (alive) { setList(l); setLoaded(true); onChange?.(l.length); } });
    return () => { alive = false; };
  }, [kind, ownerId, onChange]);

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const next = arrayMove(list, list.findIndex((x) => x.link_id === e.active.id), list.findIndex((x) => x.link_id === e.over!.id));
    setList(next);
    start(async () => { const r = await reorderLinksAction(kind, next.map((x) => x.link_id)); toast(r.message, r.ok ? "ok" : "error"); });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{loaded ? `${list.length} question${list.length === 1 ? "" : "s"}` : "Loading…"}{list.some((r) => r.correct_count !== 1 || r.deleted) ? <span className="ml-2 text-danger-600">Some questions are invalid.</span> : null}</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setPick(true)}><Search className="size-4" aria-hidden />Pick from bank</Button>
          {kind === "exam" ? <Button size="sm" variant="outline" onClick={() => setCreating(true)}>Create new question</Button> : null}
        </div>
      </div>
      {list.length ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={list.map((x) => x.link_id)} strategy={verticalListSortingStrategy}>
            <ol className="space-y-1.5">{list.map((r, i) => (
              <Row key={r.link_id} r={r} i={i} kind={kind}
                onRemove={() => start(async () => { const x = await removeLinkAction(kind, r.link_id); toast(x.message, x.ok ? "ok" : "error"); if (x.ok) void load(); })}
                onMarks={(m) => void setLinkMarksAction(r.link_id, m)} />))}
            </ol>
          </SortableContext>
        </DndContext>
      ) : loaded ? <p className="rounded-lg border border-dashed border-ink-300 p-4 text-center text-ink-600">No questions yet.</p> : null}
      {pending ? <p className="text-sm text-ink-600">Saving…</p> : null}

      <Picker open={pick} onClose={() => setPick(false)} kind={kind} ownerId={ownerId} tax={tax} existing={list.map((x) => x.question_id)} onAdded={() => { void load(); }} />
      <Modal open={creating} onClose={() => setCreating(false)} title="Create a question for this exam" wide>
        {creating ? <QuestionEditor embedded tax={tax} onSaved={async (id) => { const r = await addQuestionsAction(kind, ownerId, [id]); toast(r.message, r.ok ? "ok" : "error"); setCreating(false); void load(); }} /> : null}
      </Modal>
    </div>
  );
}

function Picker({ open, onClose, kind, ownerId, tax, existing, onAdded }: { open: boolean; onClose: () => void; kind: Kind; ownerId: string; tax: Tax; existing: string[]; onAdded: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ q: "", subject_id: "", chapter_id: "", topic_id: "", difficulty: "", review_status: "", tag: "" });
  const [res, setRes] = useState<FoundQ[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [n, setN] = useState("10");

  const run = useCallback(async () => {
    setBusy(true);
    setRes(await searchQuestionsAction({ ...f, exclude: existing }));
    setBusy(false);
  }, [f, existing]);

  const chapters = tax.chapters.filter((c) => c.subject_id === f.subject_id);
  const topics = tax.topics.filter((t) => t.chapter_id === f.chapter_id);
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v, ...(k === "subject_id" ? { chapter_id: "", topic_id: "" } : k === "chapter_id" ? { topic_id: "" } : {}) }));

  return (
    <Modal open={open} onClose={onClose} title="Pick questions from the bank" wide>
      <form className="mb-3 grid gap-2 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); void run(); }}>
        <input aria-label="Search text" placeholder="Search text…" value={f.q} onChange={(e) => set("q", e.target.value)} className={`${inputClass} sm:col-span-3`} />
        <select aria-label="Subject" value={f.subject_id} onChange={(e) => set("subject_id", e.target.value)} className={inputClass}><option value="">Any subject</option>{tax.subjects.map((s) => <option key={s.id} value={s.id}>{s.name_bn}</option>)}</select>
        <select aria-label="Chapter" value={f.chapter_id} onChange={(e) => set("chapter_id", e.target.value)} className={inputClass} disabled={!f.subject_id}><option value="">Any chapter</option>{chapters.map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}</select>
        <select aria-label="Topic" value={f.topic_id} onChange={(e) => set("topic_id", e.target.value)} className={inputClass} disabled={!f.chapter_id}><option value="">Any topic</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.name_bn}</option>)}</select>
        <select aria-label="Difficulty" value={f.difficulty} onChange={(e) => set("difficulty", e.target.value)} className={inputClass}><option value="">Any difficulty</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
        <select aria-label="Review status" value={f.review_status} onChange={(e) => set("review_status", e.target.value)} className={inputClass}><option value="">Any status</option><option value="approved">Approved</option><option value="needs_review">Needs review</option><option value="draft">Draft</option></select>
        <input aria-label="Tag" placeholder="Tag" value={f.tag} onChange={(e) => set("tag", e.target.value)} className={inputClass} />
        <Button type="submit" className="sm:col-span-3">{busy ? "Searching…" : "Search"}</Button>
      </form>

      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-surface p-2">
        <span className="font-semibold">Random fill</span>
        <input aria-label="How many" type="number" min={1} max={200} value={n} onChange={(e) => setN(e.target.value)} className="w-20 rounded-md border border-ink-300 px-2 py-1" />
        <span className="text-sm text-ink-600">from the selected topic / chapter / subject</span>
        <Button size="sm" variant="secondary" onClick={async () => { const r = await randomFillAction(kind, ownerId, { subject_id: f.subject_id || undefined, chapter_id: f.chapter_id || undefined, topic_id: f.topic_id || undefined, count: Number(n) || 10 }); toast(r.message, r.ok ? "ok" : "error"); if (r.ok) onAdded(); }}>Add random</Button>
      </div>

      <ul className="mb-3 max-h-80 space-y-1.5 overflow-y-auto">
        {res.map((r) => (
          <li key={r.id}>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-ink-100 p-2 hover:bg-brand-50/50">
              <input type="checkbox" className="mt-1 size-4 accent-brand-700" checked={sel.includes(r.id)} onChange={(e) => setSel(e.target.checked ? [...sel, r.id] : sel.filter((x) => x !== r.id))} />
              <span className="min-w-0 flex-1"><span className="block">{r.stem || "(image question)"}</span><span className="text-xs text-ink-600">{[r.subject, r.chapter, r.topic].filter(Boolean).join(" › ")} · {r.difficulty} · {r.review_status.replace("_", " ")}</span></span>
            </label>
          </li>
        ))}
        {!res.length ? <li className="p-3 text-center text-ink-600">Run a search to see questions.</li> : null}
      </ul>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button disabled={!sel.length} onClick={async () => { const r = await addQuestionsAction(kind, ownerId, sel); toast(r.message, r.ok ? "ok" : "error"); if (r.ok) { setSel([]); onAdded(); void run(); } }}>Add {sel.length || ""} selected</Button>
      </div>
    </Modal>
  );
}

export { Card };
