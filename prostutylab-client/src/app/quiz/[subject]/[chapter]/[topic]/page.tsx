import type { Metadata } from "next";
import { bn } from "@/i18n/bn";
import { getPracticeSetCounts, getQuestionCounts, getSampleQuestions, getTopicPage } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { buildMetadata } from "@/lib/seo";
import { QuizHub } from "@/components/quiz-hub";

export const revalidate = 3600;
type Props = { params: Promise<{ subject: string; chapter: string; topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, chapter, topic } = await params;
  const d = await getTopicPage(subject, chapter, topic);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  const counts = await getQuestionCounts();
  const total = counts.find((c) => c.level === "topic" && c.id === d.topic.id)?.total ?? 0;
  return buildMetadata({
    title: d.topic.seo_title || `${d.topic.name_bn} — ${d.subject.name_bn} MCQ ও সমাধান`,
    description: d.topic.seo_description || d.topic.description_bn || `${d.subject.name_bn} (${d.chapter.name_bn}) অধ্যায়ের ${d.topic.name_bn} টপিকের MCQ অনুশীলন, সমাধানসহ।`,
    path: `/quiz/${subject}/${chapter}/${topic}`,
    noindex: total === 0 && d.practiceSets.length === 0,
  });
}

export default async function TopicHub({ params }: Props) {
  const { subject, chapter, topic } = await params;
  const d = await getTopicPage(subject, chapter, topic);
  if (!d) await notFoundOrMoved(`/quiz/${subject}/${chapter}/${topic}`);
  const { subject: s, chapter: c, topic: t, siblings, practiceSets } = d!;
  const [setCounts, samples, pricing] = await Promise.all([getPracticeSetCounts(), getSampleQuestions({ topicId: t.id }, 1, 5), getPricingContext()]);
  return (
    <QuizHub
      crumbs={[{ name: bn.common.home, href: "/" }, { name: bn.nav.quiz, href: "/quiz" }, { name: s.name_bn, href: `/quiz/${s.slug}` }, { name: c.name_bn, href: `/quiz/${s.slug}/${c.slug}` }, { name: t.name_bn }]}
      title={`${t.name_bn} — ${s.name_bn} MCQ`}
      intro={t.description_bn}
      childrenTitle=""
      childList={[]}
      sets={practiceSets} setCounts={setCounts} pricing={pricing} samples={samples}
      bankHref={`/question-bank/${s.slug}/${c.slug}`} path={`/quiz/${s.slug}/${c.slug}/${t.slug}`} status={t.status}
      selfWaitlist={{ type: "topic", id: t.id }}
      related={siblings.filter((x) => x.id !== t.id).slice(0, 8).map((x) => ({ href: `/quiz/${s.slug}/${c.slug}/${x.slug}`, name: x.name_bn }))}
    />
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
