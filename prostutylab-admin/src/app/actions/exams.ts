"use server";
import { revalidatePath } from "next/cache";
import { assertStaff } from "@/lib/auth";
import { revalidateClient } from "@/lib/revalidate-client";
import { TAGS } from "@/shared/cache-tags";
import { rpcErrorMessage } from "@/shared/constants";
import type { Result } from "./commerce";

export interface ExamProblem { position?: number; message: string }

export async function validateExamAction(examId: string): Promise<{ ok: boolean; problems: ExamProblem[]; count: number }> {
  const { supabase } = await assertStaff("admin");
  const { data } = await supabase.from("exam_questions")
    .select("position,questions(stem_text,review_status,deleted_at,explanation_text,explanation_image_urls,question_options(is_correct))" as "*")
    .eq("exam_id", examId).order("position");
  type R = { position: number; questions: { stem_text: string; review_status: string; deleted_at: string | null; explanation_text: string | null; explanation_image_urls: string[]; question_options: { is_correct: boolean }[] } | null };
  const rows = (data ?? []) as unknown as R[];
  const problems: ExamProblem[] = [];
  if (!rows.length) problems.push({ message: "The exam has no questions." });
  rows.forEach((r, i) => {
    const q = r.questions; const n = i + 1;
    if (!q || q.deleted_at) { problems.push({ position: n, message: "Question was deleted." }); return; }
    if ((q.question_options ?? []).filter((o) => o.is_correct).length !== 1) problems.push({ position: n, message: "Needs exactly one correct option." });
    if (!q.explanation_text?.trim() && !(q.explanation_image_urls ?? []).length) problems.push({ position: n, message: "Missing explanation (text or image)." });
    if (q.review_status === "draft") problems.push({ position: n, message: "Still a draft." });
  });
  return { ok: problems.length === 0, problems, count: rows.length };
}

async function ping(supabase: Awaited<ReturnType<typeof assertStaff>>["supabase"], examId: string) {
  const { data } = await supabase.from("exams").select("id,slug,batches(slug)").eq("id", examId).maybeSingle();
  const bslug = (data?.batches as unknown as { slug: string } | null)?.slug;
  await revalidateClient({
    tags: [TAGS.exams, TAGS.batches, TAGS.leaderboard("exam", examId), TAGS.leaderboard("batch"), TAGS.leaderboard("all"), ...(bslug ? [TAGS.batch(bslug)] : [])],
    paths: bslug && data ? [`/batches/${bslug}`, `/batches/${bslug}/exams/${data.slug}`, `/batches/${bslug}/exams/${data.slug}/merit-list`, `/batches/${bslug}/leaderboard`] : [],
  });
  revalidatePath(`/exams/${examId}`);
}

export async function publishResultsAction(examId: string, force = false): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { data, error } = await supabase.rpc("publish_exam_results", { p_exam_id: examId, p_force: force });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    await ping(supabase, examId);
    const n = (data as { participants: number }).participants;
    return { ok: true, message: `Results published for ${n} participant${n === 1 ? "" : "s"}. Emails are queued.` };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function unpublishResultsAction(examId: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("super_admin");
    const { error } = await supabase.rpc("unpublish_exam_results", { p_exam_id: examId });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    await ping(supabase, examId);
    return { ok: true, message: "Results unpublished." };
  } catch { return { ok: false, message: "Only a super admin can unpublish results." }; }
}

export async function getAttemptSheetAction(attemptId: string) {
  const { supabase } = await assertStaff("admin");
  const { data } = await supabase.rpc("admin_attempt_sheet", { p_attempt_id: attemptId });
  return data as unknown as {
    attempt: { score: number; total_marks: number; correct_count: number; wrong_count: number; skipped_count: number; tab_switch_count: number; time_taken_seconds: number | null };
    questions: { position: number; stem: string; selected: number | null; correct: number | null; is_correct: boolean | null }[];
  } | null;
}

export async function voidAttemptAction(attemptId: string, examId: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { data: ex } = await supabase.from("exams").select("results_published_at").eq("id", examId).maybeSingle();
    if (ex?.results_published_at) return { ok: false, message: "Unpublish results first." };
    const { error } = await supabase.from("attempts").update({ status: "voided" }).eq("id", attemptId);
    if (error) return { ok: false, message: "Could not void the attempt." };
    await supabase.rpc("log_audit", { p_action: "void_attempt", p_type: "attempt", p_entity: attemptId, p_before: null as never, p_after: null as never });
    revalidatePath(`/exams/${examId}`);
    return { ok: true, message: "Attempt voided; the student can start again." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}
