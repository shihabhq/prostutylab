"use server";
import { revalidatePath } from "next/cache";
import { assertStaff } from "@/lib/auth";
import { buildRich } from "@/lib/sanitize";
import { revalidateClient } from "@/lib/revalidate-client";
import { RESOURCES, BATCH_FIELDS, EXAM_FIELDS, fromDhakaInput, type Field, type Resource } from "@/lib/resources";
import { isValidSlug } from "@/shared/slug";
import { TAGS } from "@/shared/cache-tags";
import { rpcErrorMessage } from "@/shared/constants";
import type { Result } from "./commerce";

export type SaveResult = Result & { id?: string; fieldErrors?: Record<string, string> };

type Supa = Awaited<ReturnType<typeof assertStaff>>["supabase"];

const HTML_ONLY_JSON = new Set(["exams.description", "exams.instructions"]);

function coerce(field: Field, raw: unknown, table: string, out: Record<string, unknown>, errors: Record<string, string>) {
  const n = field.name;
  const empty = raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "");
  if (field.required && empty && field.type !== "bool" && field.type !== "rich") { errors[n] = `${field.label} is required`; return; }
  switch (field.type) {
    case "text": case "textarea": case "image": out[n] = empty ? null : String(raw).trim(); break;
    case "select": out[n] = empty ? (field.options?.some(([v]) => v === "") ? null : (field.def ?? null)) : String(raw); break;
    case "relation": out[n] = empty ? null : String(raw); break;
    case "slug": {
      const s = String(raw ?? "").trim();
      if (!isValidSlug(s)) { errors[n] = "Use lowercase English letters, numbers and hyphens (e.g. du-science-unit)"; return; }
      out[n] = s; break;
    }
    case "number": {
      if (empty) { out[n] = field.required ? (field.def ?? 0) : null; break; }
      const v = Number(raw);
      if (!Number.isFinite(v)) { errors[n] = `${field.label} must be a number`; return; }
      out[n] = v; break;
    }
    case "bool": out[n] = raw === true || raw === "true" || raw === "on"; break;
    case "date": out[n] = empty ? null : String(raw).slice(0, 10); break;
    case "datetime": out[n] = empty ? null : fromDhakaInput(String(raw)); break;
    case "strings": out[n] = Array.isArray(raw) ? raw.map((x) => String(x).trim()).filter(Boolean).slice(0, 60) : String(raw ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 60); break;
    case "multirel": out[n] = Array.isArray(raw) ? raw.map(String) : []; break;
    case "faq": {
      const list = Array.isArray(raw) ? raw : [];
      out[n] = list.map((x) => ({ q: String((x as { q?: string }).q ?? "").trim(), a: String((x as { a?: string }).a ?? "").trim() })).filter((x) => x.q && x.a).slice(0, 40); break;
    }
    case "pattern": {
      const p = (raw ?? {}) as Record<string, unknown>;
      const subjects = Array.isArray(p.subjects) ? p.subjects.map(String).map((s) => s.trim()).filter(Boolean) : String(p.subjects ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      out[n] = { subjects, total_marks: String(p.total_marks ?? "").trim(), time: String(p.time ?? "").trim(), negative_marking: String(p.negative_marking ?? "").trim(), note: String(p.note ?? "").trim() }; break;
    }
    case "rich": {
      const r = buildRich(raw);
      const hasContent = r.text || /<img\s/i.test(r.html);
      if (!hasContent) { out[`${n}_html`] = null; if (!HTML_ONLY_JSON.has(`${table}.${n}`) || true) out[`${n}_json`] = null; break; }
      out[`${n}_html`] = r.html; out[`${n}_json`] = r.json;
      break;
    }
  }
}

async function pathFor(supabase: Supa, res: string, row: Record<string, unknown>): Promise<string | null> {
  const s = String(row.slug ?? "");
  if (!s) return null;
  switch (res) {
    case "batches": return `/batches/${s}`;
    case "posts": return `/blog/${s}`;
    case "instructors": return `/instructors/${s}`;
    case "prep": return `/prep/${s}`;
    case "subjects": return `/quiz/${s}`;
    case "chapters": {
      const { data } = await supabase.from("subjects").select("slug").eq("id", String(row.subject_id)).maybeSingle();
      return data ? `/quiz/${data.slug}/${s}` : null;
    }
    case "topics": {
      const { data } = await supabase.from("chapters").select("slug,subjects(slug)").eq("id", String(row.chapter_id)).maybeSingle();
      const subj = (data?.subjects as unknown as { slug: string } | null)?.slug;
      return data && subj ? `/quiz/${subj}/${data.slug}/${s}` : null;
    }
    default: return null;
  }
}

async function recordRedirect(supabase: Supa, res: string, before: Record<string, unknown>, after: Record<string, unknown>) {
  if (before.slug && after.slug && before.slug !== after.slug) {
    const [oldP, newP] = await Promise.all([pathFor(supabase, res, before), pathFor(supabase, res, after)]);
    if (oldP && newP) await supabase.from("slug_redirects").upsert({ old_path: oldP, new_path: newP }, { onConflict: "old_path" });
  }
}

async function persist(table: string, resKey: string, min: "moderator" | "admin", fields: Field[], id: string | null, values: Record<string, unknown>, tags: string[], extra: Record<string, unknown> = {}): Promise<SaveResult> {
  const { supabase, staff } = await assertStaff(min);
  const row: Record<string, unknown> = { ...extra };
  const errors: Record<string, string> = {};
  for (const f of fields) coerce(f, values[f.name], table, row, errors);
  if (Object.keys(errors).length) return { ok: false, message: Object.values(errors)[0], fieldErrors: errors };

  let before: Record<string, unknown> | null = null;
  if (id) {
    const { data } = (await (supabase as unknown as { from: (t: string) => { select: (c: string) => { eq: (k: string, v: string) => { maybeSingle: () => Promise<{ data: Record<string, unknown> | null }> } } } }).from(table).select("*").eq("id", id).maybeSingle());
    before = data;
  }
  // @ts-expect-error dynamic table access: columns are validated through the field definitions above
  const q = id ? supabase.from(table).update(row).eq("id", id).select("id").single() : supabase.from(table).insert({ ...row, ...(table === "exams" || table === "questions" ? { created_by: staff.id } : {}) }).select("id").single();
  const { data, error } = await q;
  if (error) {
    if (error.code === "23505") return { ok: false, message: "That slug or value is already used.", fieldErrors: { slug: "Already used" } };
    if (error.code === "23503") return { ok: false, message: "A linked record does not exist." };
    if (error.code === "42501") return { ok: false, message: "You do not have permission." };
    return { ok: false, message: rpcErrorMessage(error.message) === "Something went wrong. Try again." ? "Could not save." : rpcErrorMessage(error.message) };
  }
  const newId = (data as unknown as { id: string }).id;
  if (before) await recordRedirect(supabase, resKey, before, { ...before, ...row });
  await supabase.rpc("log_audit", { p_action: id ? `update_${table}` : `create_${table}`, p_type: table, p_entity: newId, p_before: before ? ({ slug: before.slug, status: before.status } as never) : (null as never), p_after: { slug: row.slug, status: row.status } as never });
  await revalidateClient({ tags: [...tags, TAGS.taxonomy].filter((t, i, a) => a.indexOf(t) === i) });
  revalidatePath("/", "layout");
  return { ok: true, id: newId, message: id ? "Saved." : "Created." };
}

export async function saveResourceAction(resourceKey: string, id: string | null, values: Record<string, unknown>): Promise<SaveResult> {
  const res: Resource | undefined = RESOURCES[resourceKey];
  if (!res) return { ok: false, message: "Unknown resource." };
  try { return await persist(res.table, res.key, res.min, res.fields, id, values, res.tags); }
  catch (e) { return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Could not save." }; }
}

export async function deleteResourceAction(resourceKey: string, id: string): Promise<Result> {
  const res = RESOURCES[resourceKey];
  if (!res) return { ok: false, message: "Unknown resource." };
  try {
    const { supabase } = await assertStaff(res.min);
    // @ts-expect-error dynamic table
    const { error } = await supabase.from(res.table).delete().eq("id", id);
    if (error) return { ok: false, message: error.code === "23503" ? "This record is still used elsewhere. Hide it instead of deleting." : "Could not delete." };
    await supabase.rpc("log_audit", { p_action: `delete_${res.table}`, p_type: res.table, p_entity: id, p_before: null as never, p_after: null as never });
    await revalidateClient({ tags: res.tags });
    revalidatePath("/", "layout");
    return { ok: true, message: "Deleted." };
  } catch (e) { return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Could not delete." }; }
}

export async function saveBatchAction(id: string | null, values: Record<string, unknown>): Promise<SaveResult> {
  try {
    const r = await persist("batches", "batches", "admin", BATCH_FIELDS, id, values, [TAGS.batches, TAGS.exams]);
    if (r.ok) await revalidateClient({ paths: ["/", "/batches", "/pricing"] });
    return r;
  } catch (e) { return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Could not save." }; }
}

export async function saveExamAction(batchId: string, id: string | null, values: Record<string, unknown>): Promise<SaveResult> {
  try {
    const { supabase } = await assertStaff("admin");
    const startsOk = fromDhakaInput(String(values.starts_at ?? "")), endsOk = fromDhakaInput(String(values.ends_at ?? ""));
    if (startsOk && endsOk && new Date(endsOk) <= new Date(startsOk)) return { ok: false, message: "End time must be after the start time.", fieldErrors: { ends_at: "Must be after the start" } };
    if (String(values.status) === "scheduled") {
      if (!id) return { ok: false, message: "Create the exam as a draft, add its questions, then schedule it.", fieldErrors: { status: "Save as draft first" } };
      const { validateExamAction } = await import("./exams");
      const v = await validateExamAction(id);
      if (!v.ok) return { ok: false, message: `Cannot schedule: ${v.problems.slice(0, 3).map((p) => (p.position ? `Q${p.position}: ` : "") + p.message).join(" ")}${v.problems.length > 3 ? ` (+${v.problems.length - 3} more)` : ""}`, fieldErrors: { status: "Fix the questions first" } };
    }
    const r = await persist("exams", "exams", "admin", EXAM_FIELDS, id, values, [TAGS.exams, TAGS.batches], id ? {} : { batch_id: batchId });
    if (r.ok) {
      const { data: b } = await supabase.from("batches").select("slug").eq("id", batchId).maybeSingle();
      await revalidateClient({ tags: b ? [TAGS.batch(b.slug)] : [], paths: b ? [`/batches/${b.slug}`] : [] });
    }
    return r;
  } catch (e) { return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Could not save." }; }
}

export async function createTopicInlineAction(chapterId: string, nameBn: string, slug: string): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    const { supabase } = await assertStaff("moderator");
    if (!isValidSlug(slug)) return { ok: false, message: "Slug must be lowercase English letters, numbers and hyphens." };
    const { data, error } = await supabase.from("topics").insert({ chapter_id: chapterId, name_bn: nameBn, slug, status: "coming_soon" }).select("id").single();
    if (error) return { ok: false, message: error.code === "23505" ? "A topic with this slug already exists in the chapter." : "Could not create the topic." };
    await revalidateClient({ tags: [TAGS.taxonomy] });
    return { ok: true, id: data.id };
  } catch { return { ok: false, message: "Could not create the topic." }; }
}

export async function saveSettingAction(key: string, value: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    if (!/^[a-z0-9_.]{2,60}$/.test(key)) return { ok: false, message: "Bad key." };
    const { error } = await supabase.from("site_settings").upsert({ key, value: value as never }, { onConflict: "key" });
    if (error) return { ok: false, message: "Could not save." };
    await supabase.rpc("log_audit", { p_action: "update_setting", p_type: "site_settings", p_entity: key, p_before: null as never, p_after: { key } as never });
    await revalidateClient({ tags: [TAGS.settings, TAGS.batches], paths: ["/", "/pricing", "/contact"] });
    return { ok: true, message: "Saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function reorderAction(resourceKey: string, ids: string[]): Promise<Result> {
  const res = RESOURCES[resourceKey];
  if (!res || !res.fields.some((f) => f.name === "sort_order")) return { ok: false, message: "This list cannot be reordered." };
  try {
    const { supabase } = await assertStaff(res.min);
    const results = await Promise.all(ids.slice(0, 500).map((id, i) =>
      // @ts-expect-error dynamic table
      supabase.from(res.table).update({ sort_order: (i + 1) * 10 }).eq("id", id)));
    if (results.some((r) => r.error)) return { ok: false, message: "Could not save the new order." };
    await revalidateClient({ tags: res.tags });
    revalidatePath("/taxonomy");
    return { ok: true, message: "Order saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}
