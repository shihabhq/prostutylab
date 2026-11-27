import { notFound } from "next/navigation";
import type { JSONContent } from "@tiptap/react";
import { requireStaff, allows } from "@/lib/auth";
import { PageHeader, Badge } from "@/components/ui/kit";
import { ActionButton } from "@/components/ui/client";
import { QuestionEditor, type QuestionInitial } from "@/components/questions/question-editor";
import { getTaxonomyAction } from "@/app/actions/taxonomy-data";
import { bulkQuestionAction, regradeQuestionAction } from "@/app/actions/questions";

export const metadata = { title: "Edit question" };

export default async function EditQuestion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, staff } = await requireStaff("moderator");
  const [{ data: q }, { data: opts }, tax, { count: graded }, { count: inExams }] = await Promise.all([
    supabase.from("questions").select("*").eq("id", id).maybeSingle(),
    supabase.from("question_options").select("*").eq("question_id", id).order("position"),
    getTaxonomyAction(),
    supabase.from("attempt_answers").select("id", { count: "exact", head: true }).eq("question_id", id).not("is_correct", "is", null),
    supabase.from("exam_questions").select("id", { count: "exact", head: true }).eq("question_id", id),
  ]);
  if (!q) notFound();
  const initial: QuestionInitial = {
    id: q.id, subject_id: q.subject_id, chapter_id: q.chapter_id, topic_id: q.topic_id, difficulty: q.difficulty, tags: q.tags,
    stem_json: q.stem_json as JSONContent | null, explanation_json: q.explanation_json as JSONContent | null, explanation_image_urls: q.explanation_image_urls,
    source_label: q.source_label, source_year: q.source_year, source_kind: q.source_kind, review_status: q.review_status, is_public_sample: q.is_public_sample,
    default_marks: Number(q.default_marks),
    options: (opts ?? []).map((o) => ({ content_json: o.content_json as JSONContent | null, image_url: o.image_url, is_correct: o.is_correct })),
    used_in_graded: (graded ?? 0) > 0,
  };
  return (
    <div>
      <PageHeader title="Edit question" sub={q.deleted_at ? "This question is deleted." : undefined} actions={<>
        {q.deleted_at ? <ActionButton label="Restore" variant="outline" action={bulkQuestionAction.bind(null, [id], "restore", undefined)} /> : null}
        {allows(staff.role, "admin") && (graded ?? 0) > 0 ? <ActionButton label="Regrade attempts now" variant="outline" confirm="Re-score every attempt that answered this question?" action={regradeQuestionAction.bind(null, id)} /> : null}
      </>} />
      {(inExams ?? 0) > 0 ? <p className="mb-3 rounded-lg bg-amber-50 p-3 text-accent-700">This question is used in {inExams} exam(s){(graded ?? 0) > 0 ? ` and has ${graded} graded answer(s)` : ""}. Editing text is allowed; changing the correct option requires the <strong>Change answer and regrade</strong> option.</p> : null}
      {!q.deleted_at ? <QuestionEditor initial={initial} tax={tax} /> : <Badge tone="red">deleted</Badge>}
    </div>
  );
}
