import type { Metadata } from "next";
import { bn } from "@/i18n/bn";
import { getChapterPage, getPracticeSetCounts, getQuestionCounts, getSampleQuestions } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { buildMetadata } from "@/lib/seo";
import { QuizHub } from "@/components/quiz-hub";

export const revalidate = 3600;
type Props = { params: Promise<{ subject: string; chapter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, chapter } = await params;
  const d = await getChapterPage(subject, chapter);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  const counts = await getQuestionCounts();
  const total = counts.find((c) => c.level === "chapter" && c.id === d.chapter.id)?.total ?? 0;
  return buildMetadata({
    title: d.chapter.seo_title || `${d.subject.name_bn}: ${d.chapter.name_bn} — MCQ ও সমাধান`,
    description: d.chapter.seo_description || d.chapter.description_bn || `${d.subject.name_bn}-এর ${d.chapter.name_bn} অধ্যায়ের টপিকভিত্তিক MCQ অনুশীলন, সমাধানসহ।`,
    path: `/quiz/${subject}/${chapter}`,
    noindex: total === 0 && d.practiceSets.length === 0,
  });
}

export default async function ChapterHub({ params }: Props) {
  const { subject, chapter } = await params;
  const d = await getChapterPage(subject, chapter);
  if (!d) await notFoundOrMoved(`/quiz/${subject}/${chapter}`);
  const { subject: s, chapter: c, topics, practiceSets } = d!;
  const [counts, setCounts, samples, pricing] = await Promise.all([
    getQuestionCounts(), getPracticeSetCounts(), getSampleQuestions({ chapterId: c.id }, 1, 5), getPricingContext(),
  ]);
  const byTopic = new Map(counts.filter((x) => x.level === "topic").map((x) => [x.id, x.total]));
  return (
    <QuizHub
      crumbs={[{ name: bn.common.home, href: "/" }, { name: bn.nav.quiz, href: "/quiz" }, { name: s.name_bn, href: `/quiz/${s.slug}` }, { name: c.name_bn }]}
      title={`${s.name_bn}: ${c.name_bn}`}
      intro={c.description_bn}
      childrenTitle={bn.quiz.topics}
      childList={topics.map((t) => ({ id: t.id, type: "topic", href: `/quiz/${s.slug}/${c.slug}/${t.slug}`, name: t.name_bn, count: byTopic.get(t.id) ?? 0, soon: t.status === "coming_soon" }))}
      sets={practiceSets} setCounts={setCounts} pricing={pricing} samples={samples}
      bankHref={`/question-bank/${s.slug}/${c.slug}`} path={`/quiz/${s.slug}/${c.slug}`} status={c.status}
      selfWaitlist={{ type: "chapter", id: c.id }}
      related={[{ href: `/quiz/${s.slug}`, name: `${s.name_bn} — সব অধ্যায়` }]}
    />
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
