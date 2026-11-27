import type { Metadata } from "next";
import { bn } from "@/i18n/bn";
import { getPracticeSetCounts, getQuestionCounts, getSampleQuestions, getSubjectPage, getSubjects } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { buildMetadata } from "@/lib/seo";
import { QuizHub } from "@/components/quiz-hub";

export const revalidate = 3600;
type Props = { params: Promise<{ subject: string }> };

async function load(slug: string) {
  const d = await getSubjectPage(slug);
  if (!d) return null;
  const counts = await getQuestionCounts();
  const total = counts.find((c) => c.level === "subject" && c.id === d.subject.id)?.total ?? 0;
  return { ...d, total };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject } = await params;
  const d = await load(subject);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  const s = d.subject;
  return buildMetadata({
    title: s.seo_title || `${s.name_bn} MCQ — অধ্যায়ভিত্তিক প্রশ্ন ও সমাধান`,
    description: s.seo_description || s.description_bn || `${s.name_bn} বিষয়ের অধ্যায় ও টপিকভিত্তিক MCQ অনুশীলন, সমাধানসহ।`,
    path: `/quiz/${s.slug}`,
    noindex: d.total === 0 && d.practiceSets.length === 0,
  });
}

export default async function SubjectHub({ params }: Props) {
  const { subject } = await params;
  const d = await load(subject);
  if (!d) await notFoundOrMoved(`/quiz/${subject}`);
  const { subject: s, chapters, practiceSets } = d!;
  const [counts, setCounts, samples, pricing, allSubjects] = await Promise.all([
    getQuestionCounts(), getPracticeSetCounts(), getSampleQuestions({ subjectId: s.id }, 1, 5), getPricingContext(), getSubjects(),
  ]);
  const byChapter = new Map(counts.filter((c) => c.level === "chapter").map((c) => [c.id, c.total]));
  return (
    <QuizHub
      crumbs={[{ name: bn.common.home, href: "/" }, { name: bn.nav.quiz, href: "/quiz" }, { name: s.name_bn }]}
      title={`${s.name_bn} — MCQ অনুশীলন`}
      intro={s.description_bn}
      childrenTitle={bn.quiz.chapters}
      childList={chapters.map((c) => ({ id: c.id, type: "chapter", href: `/quiz/${s.slug}/${c.slug}`, name: `${c.chapter_number ? `${c.chapter_number}. ` : ""}${c.name_bn}`, count: byChapter.get(c.id) ?? 0, soon: c.status === "coming_soon" }))}
      sets={practiceSets} setCounts={setCounts} pricing={pricing} samples={samples}
      bankHref="/question-bank" path={`/quiz/${s.slug}`} status={s.status}
      selfWaitlist={{ type: "subject", id: s.id }}
      related={allSubjects.filter((x) => x.id !== s.id && x.status === "active").slice(0, 8).map((x) => ({ href: `/quiz/${x.slug}`, name: x.name_bn }))}
    />
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
