"use server";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertStaff } from "@/lib/auth";
import { revalidateClient } from "@/lib/revalidate-client";
import { TAGS } from "@/shared/cache-tags";

type Kind = "exam" | "practice";
const kindSchema = z.enum(["exam", "practice"]);
const T = (k: Kind) => (k === "exam" ? { table: "exam_questions" as const, owner: "exam_id" as const, min: "admin" as const } : { table: "practice_set_questions" as const, owner: "practice_set_id" as const, min: "moderator" as const });

export interface LinkedQ { link_id: string; question_id: string; position: number; marks: number | null; stem: string; review_status: string; difficulty: string; deleted: boolean; correct_count: number }
export interface SearchFilters { q?: string; subject_id?: string; chapter_id?: string; topic_id?: string; difficulty?: string; review_status?: string; tag?: string; exclude?: string[] }
export interface FoundQ { id: string; stem: string; review_status: string; difficulty: string; subject: string | null; chapter: string | null; topic: string | null }

export async function getLinkedAction(kind: Kind, ownerId: string): Promise<LinkedQ[]> {
  const k = kindSchema.parse(kind); const t = T(k);
  const { supabase: sb } = await assertStaff(t.min);
    const supabase = sb as any;
  const { data } = await supabase.from(t.table).select("id,question_id,position,marks,questions(stem_text,review_status,difficulty,deleted_at,question_options(is_correct))" as "*").eq(t.owner, z.string().uuid().parse(ownerId)).order("position");
  type Row = { id: string; question_id: string; position: number; marks: number | null; questions: { stem_text: string; review_status: string; difficulty: string; deleted_at: string | null; question_options: { is_correct: boolean }[] } | null };
  return ((data ?? []) as unknown as Row[]).map((r) => ({
    link_id: r.id, question_id: r.question_id, position: r.position, marks: r.marks, stem: (r.questions?.stem_text ?? "").slice(0, 160),
    review_status: r.questions?.review_status ?? "draft", difficulty: r.questions?.difficulty ?? "medium", deleted: !!r.questions?.deleted_at,
    correct_count: (r.questions?.question_options ?? []).filter((o) => o.is_correct).length,
  }));
}

export async function searchQuestionsAction(f: SearchFilters): Promise<FoundQ[]> {
  const { supabase } = await assertStaff("moderator");
  let q = supabase.from("questions").select("id,stem_text,review_status,difficulty,subjects(name_bn),chapters(name_bn),topics(name_bn)").is("deleted_at", null);
  if (f.subject_id) q = q.eq("subject_id", f.subject_id);
  if (f.chapter_id) q = q.eq("chapter_id", f.chapter_id);
  if (f.topic_id) q = q.eq("topic_id", f.topic_id);
  if (f.difficulty) q = q.eq("difficulty", f.difficulty as "easy");
  if (f.review_status) q = q.eq("review_status", f.review_status as "draft");
  if (f.tag) q = q.contains("tags", [f.tag]);
  if (f.q?.trim()) q = q.ilike("stem_text", `%${f.q.trim().replace(/[%_\\]/g, (c) => "\\" + c)}%`);
  if (f.exclude?.length) q = q.not("id", "in", `(${f.exclude.filter((x) => /^[0-9a-f-]{36}$/i.test(x)).join(",")})`);
  const { data } = await q.order("created_at", { ascending: false }).limit(40);
  type R = { id: string; stem_text: string; review_status: string; difficulty: string; subjects: { name_bn: string } | null; chapters: { name_bn: string } | null; topics: { name_bn: string } | null };
  return ((data ?? []) as unknown as R[]).map((r) => ({ id: r.id, stem: r.stem_text.slice(0, 160), review_status: r.review_status, difficulty: r.difficulty, subject: r.subjects?.name_bn ?? null, chapter: r.chapters?.name_bn ?? null, topic: r.topics?.name_bn ?? null }));
}

async function after(k: Kind, ownerId: string) {
  revalidatePath("/exams"); revalidatePath("/practice-sets");
  await revalidateClient({ tags: [k === "exam" ? TAGS.exams : TAGS.practice, TAGS.batches] });
  void ownerId;
}

export async function addQuestionsAction(kind: Kind, ownerId: string, ids: string[]): Promise<{ ok: boolean; message: string }> {
  try {
    const k = kindSchema.parse(kind); const t = T(k);
    const { supabase: sb } = await assertStaff(t.min);
    const supabase = sb as any;
    const owner = z.string().uuid().parse(ownerId);
    const list = z.array(z.string().uuid()).max(300).parse(ids);
    const { data: existing } = await supabase.from(t.table).select("question_id,position").eq(t.owner, owner);
    const have = new Set(((existing ?? []) as any[]).map((e: any) => e.question_id));
    let pos = Math.max(0, ...((existing ?? []) as any[]).map((e: any) => e.position)) + 1;
    const rows = list.filter((id) => !have.has(id)).map((id) => ({ [t.owner]: owner, question_id: id, position: pos++ }));
    if (!rows.length) return { ok: true, message: "Already added." };
    const { error } = await supabase.from(t.table).insert(rows);
    if (error) return { ok: false, message: "Could not add questions." };
    await supabase.rpc("log_audit", { p_action: `add_${t.table}`, p_type: k, p_entity: owner, p_before: null as never, p_after: { count: rows.length } as never });
    await after(k, owner);
    return { ok: true, message: `${rows.length} question${rows.length > 1 ? "s" : ""} added.` };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function randomFillAction(kind: Kind, ownerId: string, f: { subject_id?: string; chapter_id?: string; topic_id?: string; count: number }): Promise<{ ok: boolean; message: string }> {
  try {
    const k = kindSchema.parse(kind); const t = T(k);
    const { supabase: sb } = await assertStaff(t.min);
    const supabase = sb as any;
    const count = Math.min(Math.max(1, Math.floor(f.count)), 200);
    let q = supabase.from("questions").select("id").is("deleted_at", null).neq("review_status", "draft");
    if (f.topic_id) q = q.eq("topic_id", f.topic_id); else if (f.chapter_id) q = q.eq("chapter_id", f.chapter_id); else if (f.subject_id) q = q.eq("subject_id", f.subject_id); else return { ok: false, message: "Choose a subject, chapter or topic." };
    const { data: have } = await supabase.from(t.table).select("question_id").eq(t.owner, ownerId);
    const haveSet = new Set(((have ?? []) as any[]).map((h: any) => h.question_id));
    const { data } = await q.limit(2000);
    const pool = ((data ?? []) as any[]).map((d: any) => d.id as string).filter((id: string) => !haveSet.has(id));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const pick = pool.slice(0, count);
    if (!pick.length) return { ok: false, message: "No matching questions available." };
    const r = await addQuestionsAction(kind, ownerId, pick);
    return r.ok ? { ok: true, message: `${pick.length} random question${pick.length > 1 ? "s" : ""} added.` } : r;
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function removeLinkAction(kind: Kind, linkId: string): Promise<{ ok: boolean; message: string }> {
  try {
    const k = kindSchema.parse(kind); const t = T(k);
    const { supabase: sb } = await assertStaff(t.min);
    const supabase = sb as any;
    const { error } = await supabase.from(t.table).delete().eq("id", linkId);
    if (error) return { ok: false, message: "Could not remove." };
    await after(k, "");
    return { ok: true, message: "Removed." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function reorderLinksAction(kind: Kind, orderedLinkIds: string[]): Promise<{ ok: boolean; message: string }> {
  try {
    const k = kindSchema.parse(kind); const t = T(k);
    const { supabase: sb } = await assertStaff(t.min);
    const supabase = sb as any;
    const results = await Promise.all(orderedLinkIds.slice(0, 500).map((id, i) => supabase.from(t.table).update({ position: i + 1 }).eq("id", id)));
    if (results.some((r) => r.error)) return { ok: false, message: "Could not save the order." };
    await after(k, "");
    return { ok: true, message: "Order saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function setLinkMarksAction(linkId: string, marks: number | null): Promise<{ ok: boolean; message: string }> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.from("exam_questions").update({ marks }).eq("id", linkId);
    return error ? { ok: false, message: "Could not save." } : { ok: true, message: "Saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}
