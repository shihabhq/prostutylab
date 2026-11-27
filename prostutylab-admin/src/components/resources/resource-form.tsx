"use client";
import { useState, useTransition } from "react";
import type { JSONContent } from "@tiptap/react";
import { Plus, Trash2, X } from "lucide-react";
import { Button, Field as FieldWrap, inputClass } from "@/components/ui/kit";
import { useToast } from "@/components/ui/client";
import { RichEditor } from "@/components/editor/rich-editor";
import { uploadMediaAction } from "@/app/actions/media";
import { toDhakaInput, type Field } from "@/lib/resources";
import { slugify } from "@/shared/slug";
import type { SaveResult } from "@/app/actions/resources";
import { cn } from "@/lib/cn";

export type Relations = Record<string, [string, string][]>;
type Values = Record<string, unknown>;

/** Convert a DB row to form state. */
export function rowToValues(fields: Field[], row: Record<string, unknown> | null): Values {
  const v: Values = {};
  for (const f of fields) {
    if (f.type === "rich") { v[f.name] = (row?.[`${f.name}_json`] as JSONContent | null) ?? null; continue; }
    const raw = row?.[f.name];
    if (raw === undefined || raw === null) { v[f.name] = f.def ?? (f.type === "bool" ? false : f.type === "multirel" || f.type === "faq" ? [] : f.type === "strings" ? [] : f.type === "pattern" ? {} : ""); continue; }
    if (f.type === "datetime") v[f.name] = toDhakaInput(String(raw));
    else if (f.type === "date") v[f.name] = String(raw).slice(0, 10);
    else if (f.type === "strings") v[f.name] = (raw as string[]).join("\n");
    else v[f.name] = raw;
  }
  return v;
}

export function ResourceForm({
  fields, initial, relations, onSubmit, submitLabel = "Save", onDone, suggestSlugFrom,
}: {
  fields: Field[]; initial: Record<string, unknown> | null; relations?: Relations;
  onSubmit: (values: Values) => Promise<SaveResult>; submitLabel?: string; onDone?: (r: SaveResult) => void; suggestSlugFrom?: string;
}) {
  const [v, setV] = useState<Values>(() => rowToValues(fields, initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [slugTouched, setSlugTouched] = useState(!!initial?.slug);
  const toast = useToast();
  const set = (name: string, val: unknown) => setV((s) => ({ ...s, [name]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    start(async () => {
      const r = await onSubmit(v);
      if (!r.ok) { setErrors(r.fieldErrors ?? {}); toast(r.message ?? "Could not save.", "error"); return; }
      toast(r.message ?? "Saved.");
      onDone?.(r);
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const err = errors[f.name];
        const wide = f.full || f.type === "rich" || f.type === "faq" || f.type === "pattern" || f.type === "multirel" || f.type === "textarea" && f.full;
        const input = (() => {
          switch (f.type) {
            case "text": return <input id={id} value={String(v[f.name] ?? "")} onChange={(e) => {
              set(f.name, e.target.value);
              if (suggestSlugFrom === f.name && !slugTouched) set("slug", slugify(e.target.value));
            }} className={inputClass} />;
            case "slug": return <input id={id} value={String(v[f.name] ?? "")} onChange={(e) => { setSlugTouched(true); set(f.name, e.target.value.toLowerCase()); }} className={cn(inputClass, "font-mono")} />;
            case "textarea": return <textarea id={id} rows={f.full ? 4 : 3} value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
            case "number": return <input id={id} type="number" step="any" value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
            case "date": return <input id={id} type="date" value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
            case "datetime": return <input id={id} type="datetime-local" value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
            case "bool": return <label className="flex min-h-10 items-center gap-2"><input id={id} type="checkbox" checked={!!v[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="size-4 accent-brand-700" /> Yes</label>;
            case "select": return <select id={id} value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass}>{f.options?.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>;
            case "relation": return <select id={id} value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass}><option value="">— none —</option>{(relations?.[f.rel!] ?? []).map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>;
            case "strings": return <textarea id={id} rows={4} value={String(v[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
            case "multirel": {
              const sel = (v[f.name] as string[]) ?? [];
              return <div className="max-h-44 space-y-1 overflow-y-auto rounded-lg border border-ink-300 bg-white p-2">{(relations?.[f.rel!] ?? []).map(([val, l]) => (
                <label key={val} className="flex items-center gap-2"><input type="checkbox" checked={sel.includes(val)} onChange={(e) => set(f.name, e.target.checked ? [...sel, val] : sel.filter((x) => x !== val))} className="size-4 accent-brand-700" />{l}</label>))}
                {!(relations?.[f.rel!] ?? []).length ? <p className="text-ink-600">Nothing to choose yet.</p> : null}</div>;
            }
            case "image": return <ImageField value={String(v[f.name] ?? "")} onChange={(u) => set(f.name, u)} wide={f.name.includes("banner") || f.name.includes("cover") || f.name.includes("og")} />;
            case "rich": return <RichEditor label={f.label} value={v[f.name] as JSONContent | null} onChange={(j) => set(f.name, j)} bucket="public-assets" minHeight={140} />;
            case "faq": return <FaqEditor value={(v[f.name] as { q: string; a: string }[]) ?? []} onChange={(l) => set(f.name, l)} />;
            case "pattern": {
              const p = (v[f.name] as Record<string, string | string[]>) ?? {};
              const setP = (k: string, val: string) => set(f.name, { ...p, [k]: val });
              return <div className="grid gap-2 sm:grid-cols-2">
                <input aria-label="Subjects" placeholder="Subjects (comma separated)" value={Array.isArray(p.subjects) ? p.subjects.join(", ") : String(p.subjects ?? "")} onChange={(e) => setP("subjects", e.target.value)} className={cn(inputClass, "sm:col-span-2")} />
                <input aria-label="Total marks" placeholder="Total marks" value={String(p.total_marks ?? "")} onChange={(e) => setP("total_marks", e.target.value)} className={inputClass} />
                <input aria-label="Time" placeholder="Time" value={String(p.time ?? "")} onChange={(e) => setP("time", e.target.value)} className={inputClass} />
                <input aria-label="Negative marking" placeholder="Negative marking" value={String(p.negative_marking ?? "")} onChange={(e) => setP("negative_marking", e.target.value)} className={inputClass} />
                <input aria-label="Note" placeholder="Note (e.g. verified from the official circular, year)" value={String(p.note ?? "")} onChange={(e) => setP("note", e.target.value)} className={inputClass} />
              </div>;
            }
          }
        })();
        return <FieldWrap key={f.name} label={f.label + (f.required ? " *" : "")} htmlFor={id} hint={f.hint} error={err} className={wide ? "sm:col-span-2" : undefined}>{input}</FieldWrap>;
      })}
      <div className="flex justify-end gap-2 sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button></div>
    </form>
  );
}

function ImageField({ value, onChange, wide }: { value: string; onChange: (u: string) => void; wide?: boolean }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="" className={cn("rounded-lg border border-ink-100 object-cover", wide ? "h-24 w-40" : "size-20")} /> : null}
      <label className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-ink-300 bg-white px-3 font-semibold hover:bg-brand-50">
        {busy ? "Uploading…" : value ? "Replace" : "Upload image"}
        <input type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
          setBusy(true);
          const fd = new FormData(); fd.set("file", f); fd.set("bucket", "public-assets"); fd.set("folder", wide ? "banners" : "images");
          const r = await uploadMediaAction(fd); setBusy(false);
          if (r.ok) onChange(r.url); else toast(r.message, "error");
        }} />
      </label>
      {value ? <button type="button" className="text-sm text-danger-600 underline" onClick={() => onChange("")}>Remove</button> : null}
    </div>
  );
}

function FaqEditor({ value, onChange }: { value: { q: string; a: string }[]; onChange: (l: { q: string; a: string }[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((it, i) => (
        <div key={i} className="grid gap-2 rounded-lg border border-ink-100 bg-white p-2 sm:grid-cols-[1fr_1.4fr_auto]">
          <input aria-label={`Question ${i + 1}`} placeholder="Question" value={it.q} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} className={inputClass} />
          <textarea aria-label={`Answer ${i + 1}`} placeholder="Answer" rows={2} value={it.a} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} className={inputClass} />
          <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded p-2 text-ink-600 hover:bg-danger-50 hover:text-danger-600"><Trash2 className="size-4" /></button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, { q: "", a: "" }])}><Plus className="size-4" aria-hidden />Add Q&A</Button>
    </div>
  );
}

export { X };
