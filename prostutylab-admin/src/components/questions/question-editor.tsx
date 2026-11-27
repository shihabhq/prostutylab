"use client";
import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { JSONContent } from "@tiptap/react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, X } from "lucide-react";
import { RichEditor } from "@/components/editor/rich-editor";
import { Badge, Button, Card, Field, inputClass } from "@/components/ui/kit";
import { Modal, useToast } from "@/components/ui/client";
import { saveQuestionAction } from "@/app/actions/questions";
import { createTopicInlineAction } from "@/app/actions/resources";
import { uploadMediaAction, signSolutionPreview } from "@/app/actions/media";
import { tiptapToHtml, type TiptapNode } from "@/shared/rich";
import { optionLabel, DIFFICULTY_LABEL } from "@/shared/constants";
import { slugify } from "@/shared/slug";
import { cn } from "@/lib/cn";
import "katex/dist/katex.min.css";

export interface Tax {
  subjects: { id: string; name_bn: string }[];
  chapters: { id: string; subject_id: string; name_bn: string }[];
  topics: { id: string; chapter_id: string; name_bn: string }[];
}
export interface QuestionInitial {
  id?: string; subject_id: string; chapter_id: string | null; topic_id: string | null; difficulty: "easy" | "medium" | "hard"; tags: string[];
  stem_json: JSONContent | null; explanation_json: JSONContent | null; explanation_image_urls: string[];
  source_label: string | null; source_year: number | null; source_kind: "past_paper" | "original" | "seed_ai";
  review_status: "draft" | "needs_review" | "approved"; is_public_sample: boolean; default_marks: number;
  options: { content_json: JSONContent | null; image_url: string | null; is_correct: boolean }[];
  used_in_graded?: boolean;
}

type Opt = { key: string; json: JSONContent | null; image_url: string | null; is_correct: boolean };
const uid = () => Math.random().toString(36).slice(2, 10);
const blank = (n = 4): Opt[] => Array.from({ length: n }, (_, i) => ({ key: uid(), json: null, image_url: null, is_correct: i === 0 }));

function SortableOption({ o, i, onChange, onRemove, canRemove, onCorrect, sid }: {
  o: Opt; i: number; sid: string; canRemove: boolean; onChange: (p: Partial<Opt>) => void; onRemove: () => void; onCorrect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: sid });
  const toast = useToast();
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("flex items-start gap-2 rounded-lg border bg-white p-2", o.is_correct ? "border-brand-600 bg-brand-50/50" : "border-ink-100", isDragging && "z-10 shadow-lift")}>
      <button type="button" className="mt-1.5 cursor-grab touch-none rounded p-1 text-ink-600 hover:bg-ink-100" aria-label={`Drag option ${optionLabel(i)}`} {...attributes} {...listeners}><GripVertical className="size-4" /></button>
      <label className="mt-1.5 flex shrink-0 cursor-pointer items-center gap-1.5 font-semibold" title={`Correct answer (Alt+${i + 1})`}>
        <input type="radio" name="correct" checked={o.is_correct} onChange={onCorrect} className="size-4 accent-brand-700" aria-label={`Mark option ${optionLabel(i)} correct`} />
        <span className="grid size-7 place-items-center rounded-full bg-ink-100 text-ink-900">{optionLabel(i)}</span>
      </label>
      <div className="min-w-0 flex-1 space-y-1.5">
        <RichEditor compact label={`Option ${optionLabel(i)}`} value={o.json} onChange={(json) => onChange({ json })} placeholder={`Option ${optionLabel(i)}`} />
        {o.image_url ? (
          <div className="flex items-center gap-2"><span className="rounded bg-ink-100 px-2 py-0.5 text-sm">Option image</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.image_url} alt="" className="max-h-16 rounded" />
            <button type="button" className="text-sm text-danger-600 underline" onClick={() => onChange({ image_url: null })}>Remove</button></div>
        ) : (
          <label className="inline-block cursor-pointer text-sm font-semibold text-brand-700 hover:underline">+ Image
            <input type="file" accept="image/*" hidden onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
              const fd = new FormData(); fd.set("file", f); fd.set("bucket", "question-media"); fd.set("maxWidth", "900");
              const r = await uploadMediaAction(fd);
              if (r.ok) onChange({ image_url: r.url }); else toast(r.message, "error");
            }} /></label>
        )}
      </div>
      <button type="button" disabled={!canRemove} onClick={onRemove} aria-label={`Remove option ${optionLabel(i)}`} className="mt-1.5 rounded p-1.5 text-ink-600 hover:bg-danger-50 hover:text-danger-600 disabled:opacity-30"><Trash2 className="size-4" /></button>
    </div>
  );
}

export function QuestionEditor({
  initial, tax, onSaved, defaults, embedded = false,
}: { initial?: QuestionInitial | null; tax: Tax; onSaved?: (id: string) => void; defaults?: Partial<Pick<QuestionInitial, "subject_id" | "chapter_id" | "topic_id">>; embedded?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [subject, setSubject] = useState(initial?.subject_id ?? defaults?.subject_id ?? "");
  const [chapter, setChapter] = useState(initial?.chapter_id ?? defaults?.chapter_id ?? "");
  const [topic, setTopic] = useState(initial?.topic_id ?? defaults?.topic_id ?? "");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(initial?.difficulty ?? "medium");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [stem, setStem] = useState<JSONContent | null>(initial?.stem_json ?? null);
  const [expl, setExpl] = useState<JSONContent | null>(initial?.explanation_json ?? null);
  const [explImgs, setExplImgs] = useState<string[]>(initial?.explanation_image_urls ?? []);
  const [explPrev, setExplPrev] = useState<Record<string, string>>({});
  const [sourceLabel, setSourceLabel] = useState(initial?.source_label ?? "");
  const [sourceYear, setSourceYear] = useState(initial?.source_year ? String(initial.source_year) : "");
  const [sourceKind, setSourceKind] = useState(initial?.source_kind ?? "original");
  const [status, setStatus] = useState(initial?.review_status ?? "draft");
  const [isPublic, setIsPublic] = useState(initial?.is_public_sample ?? false);
  const [marks, setMarks] = useState(String(initial?.default_marks ?? 1));
  const [opts, setOpts] = useState<Opt[]>(() => initial?.options?.length ? initial.options.map((o) => ({ key: uid(), json: o.content_json, image_url: o.image_url, is_correct: o.is_correct })) : blank());
  const [dups, setDups] = useState<{ id: string; stem: string; similarity: number }[] | null>(null);
  const [regrade, setRegrade] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [topicsExtra, setTopicsExtra] = useState<Tax["topics"]>([]);
  const [resetKey, setResetKey] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const chapters = tax.chapters.filter((c) => c.subject_id === subject);
  const topics = [...tax.topics, ...topicsExtra].filter((t) => t.chapter_id === chapter);
  const correctOk = opts.filter((o) => o.is_correct).length === 1;

  const payload = (force = false) => ({
    ...(initial?.id ? { id: initial.id } : {}),
    subject_id: subject, chapter_id: chapter || null, topic_id: topic || null, difficulty,
    tags: tags.split(",").map((t) => t.trim()).filter(Boolean), stem_json: stem, explanation_json: expl, explanation_image_urls: explImgs,
    source_label: sourceLabel || null, source_year: sourceYear ? Number(sourceYear) : null, source_kind: sourceKind, review_status: status,
    is_public_sample: isPublic, default_marks: Number(marks) || 1,
    options: opts.map((o) => ({ content_json: o.json, image_url: o.image_url, is_correct: o.is_correct })), force, regrade,
  });

  const save = (another: boolean, force = false) => {
    start(async () => {
      const r = await saveQuestionAction(payload(force));
      if (r.ok) {
        toast("Question saved.");
        setDups(null);
        if (onSaved) { onSaved(r.id); }
        if (another) {
          setStem(null); setExpl(null); setExplImgs([]); setOpts(blank(opts.length)); setTags(""); setResetKey((k) => k + 1);
        } else if (!embedded && !onSaved) router.push(`/questions/${r.id}`);
        router.refresh();
      } else if (r.duplicates?.length) setDups(r.duplicates);
      else toast(r.message, "error");
    });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); save(false); }
    if (e.altKey && /^[1-6]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (i < opts.length) { e.preventDefault(); setOpts(opts.map((o, j) => ({ ...o, is_correct: j === i }))); }
    }
  };

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const a = opts.findIndex((o) => o.key === e.active.id), b = opts.findIndex((o) => o.key === e.over!.id);
    setOpts(arrayMove(opts, a, b));
  };

  const previewHtml = useMemo(() => tiptapToHtml(stem as TiptapNode | null), [stem]);
  const explHtml = useMemo(() => tiptapToHtml(expl as TiptapNode | null), [expl]);
  const optHtml = useMemo(() => opts.map((o) => tiptapToHtml(o.json as TiptapNode | null)), [opts]);

  return (
    <div ref={wrapRef} onKeyDown={onKey} className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card className="space-y-3 p-4">
            <h2 className="text-lg">Question</h2>
            <RichEditor key={`stem-${resetKey}`} label="Question text" value={stem} onChange={setStem} placeholder="Write the question…" minHeight={110} />
          </Card>

          <Card className="space-y-3 p-4">
            <div className="flex items-center justify-between"><h2 className="text-lg">Options <span className="text-sm font-normal text-ink-600">(pick exactly one correct · Alt+1…6)</span></h2>
              <Button size="xs" variant="outline" disabled={opts.length >= 6} onClick={() => setOpts([...opts, { key: uid(), json: null, image_url: null, is_correct: false }])}><Plus className="size-4" aria-hidden />Add option</Button></div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={opts.map((o) => o.key)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {opts.map((o, i) => (
                    <SortableOption key={`${o.key}-${resetKey}`} sid={o.key} o={o} i={i} canRemove={opts.length > 2}
                      onChange={(p) => setOpts(opts.map((x) => (x.key === o.key ? { ...x, ...p } : x)))}
                      onCorrect={() => setOpts(opts.map((x) => ({ ...x, is_correct: x.key === o.key })))}
                      onRemove={() => { const next = opts.filter((x) => x.key !== o.key); if (!next.some((x) => x.is_correct)) next[0].is_correct = true; setOpts(next); }} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            {!correctOk ? <p role="alert" className="text-danger-600">Mark exactly one option as correct.</p> : null}
          </Card>

          <Card className="space-y-3 p-4">
            <h2 className="text-lg">Solution / explanation</h2>
            <RichEditor key={`expl-${resetKey}`} label="Explanation" value={expl} onChange={setExpl} placeholder="Explain why the answer is correct…" minHeight={90} />
            <div className="space-y-2">
              <label className="inline-block cursor-pointer text-sm font-semibold text-brand-700 hover:underline">+ Add solution image (private)
                <input type="file" accept="image/*" hidden onChange={async (e) => {
                  const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
                  const fd = new FormData(); fd.set("file", f); fd.set("bucket", "solution-media");
                  const r = await uploadMediaAction(fd);
                  if (!r.ok) { toast(r.message, "error"); return; }
                  setExplImgs((l) => [...l, r.path]);
                  const url = await signSolutionPreview(r.path); if (url) setExplPrev((p) => ({ ...p, [r.path]: url }));
                }} /></label>
              {explImgs.length ? <ul className="flex flex-wrap gap-2">{explImgs.map((p) => (
                <li key={p} className="relative rounded border border-ink-100 p-1">
                  {explPrev[p] ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={explPrev[p]} alt="" className="h-20 rounded" /> : <button type="button" className="grid h-20 w-28 place-items-center text-sm text-brand-700 underline" onClick={async () => { const u = await signSolutionPreview(p); if (u) setExplPrev((x) => ({ ...x, [p]: u })); }}>Show</button>}
                  <button type="button" aria-label="Remove image" onClick={() => setExplImgs((l) => l.filter((x) => x !== p))} className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-danger-600 text-white"><X className="size-3" /></button>
                </li>))}</ul> : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="space-y-3 p-4">
            <h2 className="text-lg">Metadata</h2>
            <Field label="Subject" htmlFor="q-sub"><select id="q-sub" value={subject} onChange={(e) => { setSubject(e.target.value); setChapter(""); setTopic(""); }} className={inputClass}><option value="">— select —</option>{tax.subjects.map((s) => <option key={s.id} value={s.id}>{s.name_bn}</option>)}</select></Field>
            <Field label="Chapter" htmlFor="q-ch"><select id="q-ch" value={chapter} onChange={(e) => { setChapter(e.target.value); setTopic(""); }} className={inputClass} disabled={!subject}><option value="">— none —</option>{chapters.map((c) => <option key={c.id} value={c.id}>{c.name_bn}</option>)}</select></Field>
            <Field label="Topic" htmlFor="q-tp"><select id="q-tp" value={topic} onChange={(e) => setTopic(e.target.value)} className={inputClass} disabled={!chapter}><option value="">— none —</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.name_bn}</option>)}</select></Field>
            {chapter ? (
              <div className="flex gap-2"><input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="New topic name (Bengali)" className={inputClass} />
                <Button size="sm" variant="outline" disabled={!newTopic.trim()} onClick={async () => {
                  const r = await createTopicInlineAction(chapter, newTopic.trim(), slugify(window.prompt("English slug for the URL", slugify(newTopic)) ?? ""));
                  if (r.ok && r.id) { setTopicsExtra((l) => [...l, { id: r.id!, chapter_id: chapter, name_bn: newTopic.trim() }]); setTopic(r.id); setNewTopic(""); toast("Topic created."); } else toast(r.message ?? "Failed", "error");
                }}>Add</Button></div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Difficulty" htmlFor="q-df"><select id="q-df" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className={inputClass}>{Object.entries(DIFFICULTY_LABEL).map(([k, v]) => <option key={k} value={k}>{k} ({v})</option>)}</select></Field>
              <Field label="Marks" htmlFor="q-mk"><input id="q-mk" type="number" step="0.25" min="0.25" value={marks} onChange={(e) => setMarks(e.target.value)} className={inputClass} /></Field>
            </div>
            <Field label="Tags" htmlFor="q-tg" hint="Comma separated"><input id="q-tg" value={tags} onChange={(e) => setTags(e.target.value)} className={inputClass} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Source kind" htmlFor="q-sk"><select id="q-sk" value={sourceKind} onChange={(e) => setSourceKind(e.target.value as typeof sourceKind)} className={inputClass}><option value="original">Original</option><option value="past_paper">Past paper</option><option value="seed_ai">Seed (AI)</option></select></Field>
              <Field label="Source year" htmlFor="q-sy"><input id="q-sy" inputMode="numeric" value={sourceYear} onChange={(e) => setSourceYear(e.target.value)} className={inputClass} /></Field>
            </div>
            <Field label="Source label" htmlFor="q-sl" hint="e.g. ঢাবি ২০১৯-২০ (only for real past questions)"><input id="q-sl" value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} className={inputClass} /></Field>
            <Field label="Review status" htmlFor="q-st"><select id="q-st" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={inputClass}><option value="draft">Draft</option><option value="needs_review">Needs review</option><option value="approved">Approved</option></select></Field>
            <label className="flex items-center gap-2"><input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="size-4 accent-brand-700" />Public sample (shown on SEO pages)</label>
            {initial?.used_in_graded ? (
              <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-2 text-sm"><input type="checkbox" checked={regrade} onChange={(e) => setRegrade(e.target.checked)} className="mt-0.5 size-4 accent-brand-700" /><span><strong>Change answer and regrade.</strong> This question has graded attempts. Tick this to allow changing the correct option; affected attempts are re-scored and the change is audited.</span></label>
            ) : null}
          </Card>

          <Card className="p-4">
            <h2 className="mb-2 flex items-center gap-2 text-lg">Student preview <Badge tone="green">live</Badge></h2>
            <div className="rounded-lg border border-ink-100 p-3">
              <div className="rich" dangerouslySetInnerHTML={{ __html: previewHtml || "<p style='color:#98a2b3'>Question text appears here</p>" }} />
              <ol className="mt-3 space-y-1.5">
                {opts.map((o, i) => (
                  <li key={o.key} className={cn("flex items-start gap-2 rounded-lg border p-2", o.is_correct ? "border-brand-600 bg-brand-50" : "border-ink-100")}>
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink-100 text-sm font-semibold">{optionLabel(i)}</span>
                    <span className="rich min-w-0" dangerouslySetInnerHTML={{ __html: optHtml[i] || "<span style='color:#98a2b3'>…</span>" }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {o.image_url ? <img src={o.image_url} alt="" className="max-h-16 rounded" /> : null}
                  </li>
                ))}
              </ol>
              {explHtml ? <div className="mt-3 rounded-lg bg-surface p-2"><p className="text-sm font-semibold text-brand-800">ব্যাখ্যা</p><div className="rich" dangerouslySetInnerHTML={{ __html: explHtml }} /></div> : null}
            </div>
          </Card>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t border-ink-100 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <span className="mr-auto hidden text-sm text-ink-600 sm:inline">Ctrl+Enter to save</span>
        <Button variant="outline" disabled={pending || !subject || !correctOk} onClick={() => save(true)}>Save and add another</Button>
        <Button disabled={pending || !subject || !correctOk} onClick={() => save(false)}>{pending ? "Saving…" : "Save"}</Button>
      </div>

      <Modal open={!!dups} onClose={() => setDups(null)} title="Similar questions found">
        <p className="mb-3 text-ink-600">These existing questions look like duplicates. Review them before saving.</p>
        <ul className="mb-4 space-y-2">{dups?.map((d) => <li key={d.id} className="rounded-lg border border-ink-100 p-2"><a href={`/questions/${d.id}`} target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">{Math.round(d.similarity * 100)}% match</a><p className="text-sm text-ink-600">{d.stem}</p></li>)}</ul>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDups(null)}>Go back</Button><Button variant="accent" onClick={() => save(false, true)}>Save anyway</Button></div>
      </Modal>
    </div>
  );
}
