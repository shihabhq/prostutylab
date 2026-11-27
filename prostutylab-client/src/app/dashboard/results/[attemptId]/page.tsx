import "katex/dist/katex.min.css";
import { notFound } from "next/navigation";
import Link from "next/link";
import { bn } from "@/i18n/bn";
import { requireUser } from "@/lib/session";
import { Card, EmptyState } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { ReviewList, type ReviewQuestion } from "@/components/result/review-list";
import { signSolutionImages } from "@/lib/storage";
import { accuracy } from "@/shared/scoring";
import { formatNumber, formatPercent, formatTaken, toBn } from "@/shared/format";

type RawQ = {
  id: string; position: number; stem_html: string;
  options: { id: string; html: string; image_url: string | null; is_correct: boolean }[];
  selected_option_id: string | null; is_correct: boolean | null; explanation_html: string | null; explanation_image_urls: string[];
};
type Result =
  | { published: false; mode: string; title: string; answered: number; total: number }
  | { published: true; mode: string; title: string; exam_id: string | null;
      summary: { score: number; total_marks: number; correct: number; wrong: number; skipped: number; time_taken_seconds: number | null; rank: number | null; percentile: number | null; participants: number | null; negative: number; total: number };
      questions: RawQ[] };

export default async function ResultPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) notFound();
  const { supabase } = await requireUser(`/dashboard/results/${attemptId}`);
  const { data, error } = await supabase.rpc("get_attempt_result", { p_attempt_id: attemptId });
  if (error) {
    if (error.message.includes("attempt_open")) return <EmptyState title="এই অ্যাটেম্পট এখনো চলছে" action={<LinkButton href={`/attempt/${attemptId}`}>{bn.batch.resume}</LinkButton>} />;
    notFound();
  }
  const r = data as unknown as Result;

  if (!r.published) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl">{r.title}</h1>
        <Card className="space-y-2 border-accent-400/60 bg-amber-50 p-6 text-center">
          <p className="font-heading text-2xl font-bold">{bn.result.pendingTitle}</p>
          <p className="text-ink-600">{bn.result.pendingBody}</p>
          <p>তুমি {formatNumber(r.answered)}/{formatNumber(r.total)}টি প্রশ্নের উত্তর দিয়েছ।</p>
        </Card>
      </div>
    );
  }

  const s = r.summary;
  const acc = accuracy(s.correct, s.wrong);
  const questions: ReviewQuestion[] = await Promise.all(
    r.questions.map(async (q) => ({
      id: q.id, position: q.position, stem_html: q.stem_html, options: q.options, selected_option_id: q.selected_option_id,
      is_correct: q.is_correct, explanation_html: q.explanation_html, images: await signSolutionImages(q.explanation_image_urls),
    })),
  );
  const stat = (label: string, value: string, tone = "text-ink-900") => (
    <div className="rounded-xl bg-white p-3 text-center shadow-soft"><p className="text-sm text-ink-600">{label}</p><p className={`font-heading text-2xl font-bold ${tone}`}>{value}</p></div>
  );
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">{r.title}</h1>
        <p className="text-ink-600"><Link href="/dashboard/results" className="underline">← {bn.dashboard.results}</Link></p>
      </header>
      <section aria-label={bn.result.title} className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stat(bn.result.score, `${toBn(s.score)}/${toBn(s.total_marks)}`, "text-brand-800")}
        {stat(bn.result.correct, formatNumber(s.correct), "text-success-600")}
        {stat(bn.result.wrong, formatNumber(s.wrong), "text-danger-600")}
        {stat(bn.result.skipped, formatNumber(s.skipped))}
        {stat(bn.result.accuracy, formatPercent(acc))}
        {stat(bn.result.time, formatTaken(s.time_taken_seconds))}
        {s.rank ? stat(bn.result.rank, `${formatNumber(s.rank)}${s.participants ? ` / ${formatNumber(s.participants)}` : ""}`, "text-accent-700") : null}
        {s.percentile !== null && s.percentile !== undefined ? stat(bn.result.percentile, formatPercent(s.percentile)) : null}
      </section>
      {s.negative > 0 ? <p className="text-sm text-ink-600">{bn.batch.negative}: প্রতি ভুলে {toBn(s.negative)} নম্বর কাটা হয়েছে।</p> : null}
      <div className="flex flex-wrap gap-3">
        {r.mode !== "exam" ? <LinkButton href="/quiz" variant="outline">{bn.result.retake}</LinkButton> : null}
        {r.exam_id ? <LinkButton href="/batches" variant="outline">{bn.nav.batches}</LinkButton> : null}
      </div>
      <ReviewList questions={questions} />
    </div>
  );
}
