import "katex/dist/katex.min.css";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { PageHeader, Card, LinkButton } from "@/components/ui/kit";
import { optionLabel } from "@/shared/constants";

export const metadata = { title: "Exam preview" };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireStaff("admin");
  const [{ data: e }, { data: qs }] = await Promise.all([
    supabase.from("exams").select("title,duration_minutes,negative_marks_per_wrong").eq("id", id).maybeSingle(),
    supabase.from("exam_questions").select("position,questions(stem_html,question_options(position,content_html,image_url))" as "*").eq("exam_id", id).order("position"),
  ]);
  if (!e) notFound();
  type Q = { position: number; questions: { stem_html: string; question_options: { position: number; content_html: string; image_url: string | null }[] } | null };
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title={`Preview: ${e.title}`} sub={`${e.duration_minutes} min · negative ${e.negative_marks_per_wrong}`} actions={<LinkButton variant="outline" href={`/exams/${id}?tab=questions`}>← Back</LinkButton>} />
      {((qs ?? []) as unknown as Q[]).map((r, i) => (
        <Card key={i} className="p-4">
          <p className="mb-2 font-semibold text-brand-800">প্রশ্ন {i + 1}</p>
          <div className="rich text-lg" dangerouslySetInnerHTML={{ __html: r.questions?.stem_html ?? "" }} />
          <ol className="mt-3 space-y-2">{[...(r.questions?.question_options ?? [])].sort((a, b) => a.position - b.position).map((o, j) => (
            <li key={j} className="flex items-start gap-3 rounded-xl border-2 border-ink-100 p-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-100 font-semibold">{optionLabel(j)}</span>
              <span className="rich" dangerouslySetInnerHTML={{ __html: o.content_html }} />{/* eslint-disable-next-line @next/next/no-img-element */}{o.image_url ? <img src={o.image_url} alt="" className="max-h-32 rounded" /> : null}</li>))}</ol>
        </Card>
      ))}
    </div>
  );
}
