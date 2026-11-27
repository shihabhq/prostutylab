"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertStaff } from "@/lib/auth";
import { buildRich } from "@/lib/sanitize";
import { revalidateClient } from "@/lib/revalidate-client";
import { contentHash, markupToRich, normalizeText } from "@/shared/rich";
import { questionSaveSchema } from "@/shared/schemas";
import { rpcErrorMessage } from "@/shared/constants";
import { TAGS } from "@/shared/cache-tags";

export type SaveQuestionResult =
  | { ok: true; id: string }
  | { ok: false; message: string; duplicates?: { id: string; stem: string; similarity: number }[] };

type RawOpt = { content_json?: unknown; image_url?: string | null; is_correct: boolean };

export async function buildQuestionPayload(v: z.infer<typeof questionSaveSchema>) {
  const stem = buildRich(v.stem_json);
  const hasImg = /<img\s/i.test(stem.html);
  if (!stem.text && !hasImg) throw new Error("stem_required");
  const expl = v.explanation_json ? buildRich(v.explanation_json) : null;
  const options = (v.options as RawOpt[]).map((o) => {
    const r = buildRich(o.content_json);
    if (!r.text && !o.image_url && !/<img\s/i.test(r.html)) throw new Error("empty_option");
    return { content_json: r.json, content_html: r.html, content_text: r.text, image_url: o.image_url ?? null, is_correct: o.is_correct };
  });
  const explText = expl?.text ?? "";
  return {
    ...(v.id ? { id: v.id } : {}),
    subject_id: v.subject_id, chapter_id: v.chapter_id ?? null, topic_id: v.topic_id ?? null, difficulty: v.difficulty, tags: v.tags,
    stem_json: stem.json, stem_html: stem.html, stem_text: stem.text,
    explanation_json: expl?.json ?? null, explanation_html: expl?.html || null, explanation_text: explText || null,
    explanation_image_urls: v.explanation_image_urls,
    source_label: v.source_label ?? null, source_year: v.source_year ?? null, source_kind: v.source_kind, review_status: v.review_status,
    is_public_sample: v.is_public_sample, default_marks: v.default_marks,
    content_hash: contentHash(stem.text), options,
    force: v.force ?? false, regrade: v.regrade ?? false,
  };
}

export async function saveQuestionAction(input: unknown): Promise<SaveQuestionResult> {
  try {
    const { supabase } = await assertStaff("moderator");
    const parsed = questionSaveSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid question." };
    let payload;
    try { payload = await buildQuestionPayload(parsed.data); }
    catch (e) { return { ok: false, message: (e as Error).message === "empty_option" ? "Every option needs text or an image." : "The question text is empty." }; }
    const { data, error } = await supabase.rpc("save_question", { p: payload as never });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    const r = data as unknown as { saved: boolean; id?: string; duplicates?: { id: string; stem: string; similarity: number }[] };
    if (!r.saved) return { ok: false, message: "Similar questions already exist.", duplicates: r.duplicates };
    revalidatePath("/questions");
    await revalidateClient({ tags: [TAGS.questionBank, TAGS.taxonomy, TAGS.practice] });
    return { ok: true, id: r.id! };
  } catch (e) {
    return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Could not save the question." };
  }
}

export async function bulkQuestionAction(ids: string[], action: "delete" | "restore" | "set_status" | "set_public" | "move_topic", value?: unknown): Promise<{ ok: boolean; message: string }> {
  try {
    const { supabase } = await assertStaff("moderator");
    const safeIds = z.array(z.string().uuid()).min(1).max(500).parse(ids);
    const { data, error } = await supabase.rpc("admin_bulk_question_action", { p_ids: safeIds, p_action: action, p_value: (value ?? null) as never });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    revalidatePath("/questions");
    await revalidateClient({ tags: [TAGS.questionBank, TAGS.taxonomy] });
    return { ok: true, message: `${data} question${data === 1 ? "" : "s"} updated.` };
  } catch (e) {
    return { ok: false, message: (e as Error).message === "forbidden" ? "You do not have permission." : "Action failed." };
  }
}

export async function regradeQuestionAction(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    const { supabase } = await assertStaff("admin");
    const { data, error } = await supabase.rpc("regrade_question", { p_question_id: id });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    return { ok: true, message: `Regraded ${data} attempt${data === 1 ? "" : "s"}.` };
  } catch { return { ok: false, message: "Action failed." }; }
}

// ---------- bulk import ----------
export interface ImportRow {
  subject_slug: string; chapter_slug?: string; topic_slug?: string; difficulty?: string; stem: string;
  options: string[]; correct: string; explanation?: string; source_label?: string; source_year?: string; tags?: string; public_sample?: string;
}
export interface ImportCheck { row: number; ok: boolean; errors: string[]; duplicate?: boolean }

const LETTERS = ["a", "b", "c", "d", "e", "f"];
const BN_LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];
function correctIndex(v: string, n: number): number {
  const s = v.trim().toLowerCase();
  let i = LETTERS.indexOf(s);
  if (i < 0) i = BN_LETTERS.indexOf(s);
  if (i < 0 && /^[1-6]$/.test(s)) i = Number(s) - 1;
  return i >= 0 && i < n ? i : -1;
}

async function resolveTaxonomy(supabase: Awaited<ReturnType<typeof assertStaff>>["supabase"]) {
  const [s, c, t] = await Promise.all([
    supabase.from("subjects").select("id,slug"), supabase.from("chapters").select("id,slug,subject_id"), supabase.from("topics").select("id,slug,chapter_id"),
  ]);
  return { subjects: s.data ?? [], chapters: c.data ?? [], topics: t.data ?? [] };
}

function mapRow(r: ImportRow, tax: Awaited<ReturnType<typeof resolveTaxonomy>>, rowNo: number) {
  const errors: string[] = [];
  const subject = tax.subjects.find((x) => x.slug === r.subject_slug?.trim());
  if (!subject) errors.push(`subject_slug "${r.subject_slug}" not found`);
  const chapter = r.chapter_slug?.trim() ? tax.chapters.find((x) => x.slug === r.chapter_slug!.trim() && x.subject_id === subject?.id) : undefined;
  if (r.chapter_slug?.trim() && !chapter) errors.push(`chapter_slug "${r.chapter_slug}" not found in this subject`);
  const topic = r.topic_slug?.trim() ? tax.topics.find((x) => x.slug === r.topic_slug!.trim() && x.chapter_id === chapter?.id) : undefined;
  if (r.topic_slug?.trim() && !topic) errors.push(`topic_slug "${r.topic_slug}" not found in this chapter`);
  if (!r.stem?.trim()) errors.push("stem is empty");
  const opts = (r.options ?? []).map((o) => (o ?? "").trim()).filter(Boolean);
  if (opts.length < 2) errors.push("at least 2 options are required");
  const ci = correctIndex(r.correct ?? "", opts.length);
  if (ci < 0) errors.push(`correct "${r.correct}" is not valid (use A–F, ক–চ or 1–6)`);
  const diff = (r.difficulty ?? "medium").trim().toLowerCase() || "medium";
  if (!["easy", "medium", "hard"].includes(diff)) errors.push(`difficulty "${r.difficulty}" must be easy, medium or hard`);
  void rowNo;
  return { errors, subject, chapter, topic, opts, ci, diff };
}

export async function validateImportAction(rows: ImportRow[]): Promise<{ ok: boolean; checks: ImportCheck[] }> {
  const { supabase } = await assertStaff("moderator");
  const tax = await resolveTaxonomy(supabase);
  const checks: ImportCheck[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < rows.length && i < 1000; i++) {
    const m = mapRow(rows[i], tax, i + 2);
    const errors = [...m.errors];
    let duplicate = false;
    if (!errors.length) {
      const h = contentHash(markupToRich(rows[i].stem).text);
      if (seen.has(h)) { duplicate = true; errors.push("duplicate of an earlier row in this file"); }
      seen.add(h);
      if (!duplicate) {
        const { count } = await supabase.from("questions").select("id", { count: "exact", head: true }).eq("content_hash", h).is("deleted_at", null);
        if ((count ?? 0) > 0) { duplicate = true; errors.push("a question with the same text already exists"); }
      }
    }
    checks.push({ row: i + 2, ok: errors.length === 0, errors, duplicate });
  }
  return { ok: checks.every((c) => c.ok), checks };
}

export async function importQuestionsAction(rows: ImportRow[]): Promise<{ ok: boolean; imported: number; failed: ImportCheck[] }> {
  const { supabase } = await assertStaff("moderator");
  const tax = await resolveTaxonomy(supabase);
  let imported = 0;
  const failed: ImportCheck[] = [];
  for (let i = 0; i < rows.length && i < 1000; i++) {
    const r = rows[i];
    const m = mapRow(r, tax, i + 2);
    if (m.errors.length || !m.subject) { failed.push({ row: i + 2, ok: false, errors: m.errors }); continue; }
    const stem = markupToRich(r.stem);
    const expl = r.explanation?.trim() ? markupToRich(r.explanation) : null;
    const options = m.opts.map((o, idx) => { const x = markupToRich(o); return { content_json: x.json, content_html: x.html, content_text: x.text, image_url: null, is_correct: idx === m.ci }; });
    const stemB = buildRich(stem.json); const explB = expl ? buildRich(expl.json) : null;
    const optsB = options.map((o) => { const b = buildRich(o.content_json); return { ...o, content_json: b.json, content_html: b.html, content_text: b.text }; });
    const payload = {
      subject_id: m.subject.id, chapter_id: m.chapter?.id ?? null, topic_id: m.topic?.id ?? null, difficulty: m.diff,
      tags: (r.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 20),
      stem_json: stemB.json, stem_html: stemB.html, stem_text: stemB.text,
      explanation_json: explB?.json ?? null, explanation_html: explB?.html ?? null, explanation_text: explB?.text || null, explanation_image_urls: [],
      source_label: r.source_label?.trim() || null, source_year: r.source_year && /^\d{4}$/.test(r.source_year.trim()) ? Number(r.source_year) : null,
      source_kind: "original", review_status: "needs_review", is_public_sample: /^(yes|true|1|y)$/i.test((r.public_sample ?? "").trim()),
      default_marks: 1, content_hash: contentHash(normalizeText(stemB.text)), options: optsB, force: false, regrade: false,
    };
    const { data, error } = await supabase.rpc("save_question", { p: payload as never });
    const out = data as { saved?: boolean } | null;
    if (error || !out?.saved) failed.push({ row: i + 2, ok: false, errors: [error ? rpcErrorMessage(error.message) : "duplicate detected"] });
    else imported++;
  }
  revalidatePath("/questions");
  await revalidateClient({ tags: [TAGS.questionBank, TAGS.taxonomy] });
  return { ok: failed.length === 0, imported, failed };
}
