import { requireStaff } from "@/lib/auth";
import { LinkButton, PageHeader } from "@/components/ui/kit";
import { FilterBar, Pager } from "@/components/filters";
import { QuestionTable, type QRow } from "@/components/questions/question-table";
import { getTaxonomyAction } from "@/app/actions/taxonomy-data";

export const metadata = { title: "Question bank" };
const SIZE = 40;
type SP = { q?: string; subject?: string; chapter?: string; topic?: string; difficulty?: string; status?: string; kind?: string; image?: string; used?: string; by?: string; deleted?: string; page?: string };

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { supabase } = await requireStaff("moderator");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const tax = await getTaxonomyAction();

  let q = supabase.from("questions")
    .select("id,stem_text,stem_html,difficulty,review_status,source_kind,is_public_sample,subjects(name_bn),chapters(name_bn),topics(name_bn)", { count: "exact" });
  q = sp.deleted === "yes" ? q.not("deleted_at", "is", null) : q.is("deleted_at", null);
  if (sp.subject) q = q.eq("subject_id", sp.subject);
  if (sp.chapter) q = q.eq("chapter_id", sp.chapter);
  if (sp.topic) q = q.eq("topic_id", sp.topic);
  if (sp.difficulty) q = q.eq("difficulty", sp.difficulty as "easy");
  if (sp.status) q = q.eq("review_status", sp.status as "draft");
  if (sp.kind) q = q.eq("source_kind", sp.kind as "original");
  if (sp.image === "yes") q = q.ilike("stem_html", "%<img%");
  if (sp.by) q = q.eq("created_by", sp.by);
  if (sp.q?.trim()) q = q.ilike("stem_text", `%${sp.q.trim().replace(/[%_\\]/g, (c) => "\\" + c)}%`);

  if (sp.used === "yes" || sp.used === "no") {
    const { data: used } = await supabase.from("exam_questions").select("question_id").limit(5000);
    const ids = [...new Set((used ?? []).map((u) => u.question_id))];
    if (sp.used === "yes") q = ids.length ? q.in("id", ids) : q.eq("id", "00000000-0000-0000-0000-000000000000");
    else if (ids.length) q = q.not("id", "in", `(${ids.join(",")})`);
  }
  const { data, count, error } = await q.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  const ids = (data ?? []).map((r) => r.id);
  const { data: usedRows } = ids.length ? await supabase.from("exam_questions").select("question_id").in("question_id", ids) : { data: [] };
  const usedSet = new Set((usedRows ?? []).map((u) => u.question_id));
  const rows: QRow[] = ((data ?? []) as unknown as (Omit<QRow, "subject" | "chapter" | "topic" | "has_image" | "used"> & { stem_html: string; subjects: { name_bn: string } | null; chapters: { name_bn: string } | null; topics: { name_bn: string } | null })[]).map((r) => ({
    id: r.id, stem_text: r.stem_text, difficulty: r.difficulty, review_status: r.review_status, source_kind: r.source_kind, is_public_sample: r.is_public_sample,
    subject: r.subjects?.name_bn ?? null, chapter: r.chapters?.name_bn ?? null, topic: r.topics?.name_bn ?? null, has_image: /<img\s/i.test(r.stem_html), used: usedSet.has(r.id),
  }));
  const chapters = tax.chapters.filter((c) => !sp.subject || c.subject_id === sp.subject);
  const topics = tax.topics.filter((t) => !sp.chapter || t.chapter_id === sp.chapter);

  return (
    <div>
      <PageHeader title="Question bank" sub="Search, filter and bulk-edit questions." actions={<>
        <LinkButton href="/questions/new">New question</LinkButton>
        <LinkButton href="/questions/import" variant="outline">Bulk import</LinkButton>
        <LinkButton href="/questions/coverage" variant="outline">Coverage</LinkButton>
      </>} />
      <FilterBar fields={[
        { name: "q", label: "Search text", type: "text", placeholder: "Part of the question…" },
        { name: "subject", label: "Subject", type: "select", options: [["", "All"], ...tax.subjects.map((s) => [s.id, s.name_bn] as [string, string])] },
        { name: "chapter", label: "Chapter", type: "select", options: [["", "All"], ...chapters.map((c) => [c.id, c.name_bn] as [string, string])] },
        { name: "topic", label: "Topic", type: "select", options: [["", "All"], ...topics.map((t) => [t.id, t.name_bn] as [string, string])] },
        { name: "difficulty", label: "Difficulty", type: "select", options: [["", "All"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] },
        { name: "status", label: "Review", type: "select", options: [["", "All"], ["draft", "Draft"], ["needs_review", "Needs review"], ["approved", "Approved"]] },
        { name: "kind", label: "Source", type: "select", options: [["", "All"], ["original", "Original"], ["past_paper", "Past paper"], ["seed_ai", "Seed (AI)"]] },
        { name: "used", label: "Used in exams", type: "select", options: [["", "Any"], ["yes", "Yes"], ["no", "No"]] },
        { name: "image", label: "Has image", type: "select", options: [["", "Any"], ["yes", "Yes"]] },
        { name: "deleted", label: "Deleted", type: "select", options: [["", "Hide"], ["yes", "Show deleted"]] },
      ]} />
      {error ? <p className="rounded-lg bg-danger-50 p-3 text-danger-600">Could not load questions.</p> : <QuestionTable rows={rows} tax={tax} />}
      <Pager total={count ?? 0} page={page} size={SIZE} basePath="/questions" params={{ ...sp, page: undefined }} />
    </div>
  );
}
