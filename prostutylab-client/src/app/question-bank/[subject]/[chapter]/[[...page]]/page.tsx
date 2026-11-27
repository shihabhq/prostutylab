import type { Metadata } from "next";
import Link from "next/link";
import { bn } from "@/i18n/bn";
import { getChapterPage, getSampleQuestions } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { buildMetadata, breadcrumbLd, quizLd } from "@/lib/seo";
import { Breadcrumbs, Container, EmptyState, Section } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { SampleQuestionCard } from "@/components/question-card";
import { JsonLd } from "@/components/json-ld";
import { formatNumber } from "@/shared/format";

export const revalidate = 3600;
const PAGE_SIZE = 10;
type Props = { params: Promise<{ subject: string; chapter: string; page?: string[] }> };
const pageNo = (p?: string[]) => Math.max(1, Number(p?.[0] ?? 1) || 1);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, chapter, page } = await params;
  const d = await getChapterPage(subject, chapter);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  const n = pageNo(page);
  const base = `/question-bank/${subject}/${chapter}`;
  return buildMetadata({
    title: `${d.chapter.name_bn} — ${d.subject.name_bn} MCQ প্রশ্ন ও সমাধান${n > 1 ? ` (পৃষ্ঠা ${formatNumber(n)})` : ""}`,
    description: `${d.subject.name_bn}-এর ${d.chapter.name_bn} অধ্যায়ের নমুনা MCQ প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা।`,
    path: n > 1 ? `${base}/${n}` : base,
    noindex: n > 1,
  });
}

export default async function QuestionBankChapter({ params }: Props) {
  const { subject, chapter, page } = await params;
  const d = await getChapterPage(subject, chapter);
  if (!d) await notFoundOrMoved(`/question-bank/${subject}/${chapter}`);
  const { subject: s, chapter: c } = d!;
  const n = pageNo(page);
  const data = await getSampleQuestions({ chapterId: c.id }, n, PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const base = `/question-bank/${s.slug}/${c.slug}`;
  return (
    <Section>
      <Container className="max-w-4xl space-y-6">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.questionBank, href: "/question-bank" }, { name: s.name_bn, href: `/quiz/${s.slug}` }, { name: c.name_bn }]} />
        <header>
          <h1 className="text-3xl sm:text-4xl">{c.name_bn} — {s.name_bn} MCQ</h1>
          {c.description_bn ? <p className="mt-2 text-lg text-ink-600">{c.description_bn}</p> : null}
          <p className="mt-2 text-ink-600">{formatNumber(data.total)}টি নমুনা প্রশ্ন ও সমাধান</p>
        </header>
        {data.questions.length ? (
          <div className="space-y-4">{data.questions.map((q, i) => <SampleQuestionCard key={q.id} q={q} options={data.options[q.id] ?? []} index={(n - 1) * PAGE_SIZE + i + 1} />)}</div>
        ) : <EmptyState title="এই অধ্যায়ের নমুনা প্রশ্ন শীঘ্রই আসছে" />}
        {pages > 1 ? (
          <nav aria-label="পৃষ্ঠা" className="flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={p === 1 ? base : `${base}/${p}`} aria-current={p === n ? "page" : undefined}
                className={`grid size-10 place-items-center rounded-lg border font-semibold ${p === n ? "border-brand-700 bg-brand-700 text-white" : "border-ink-300 bg-white hover:bg-brand-50"}`}>{formatNumber(p)}</Link>
            ))}
          </nav>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <LinkButton href={`/quiz/${s.slug}/${c.slug}`}>{bn.quiz.practiceMore}</LinkButton>
          <LinkButton href={`/quiz/${s.slug}`} variant="outline">{s.name_bn} — সব অধ্যায়</LinkButton>
        </div>
      </Container>
      <JsonLd data={[
        breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.questionBank, path: "/question-bank" }, { name: c.name_bn, path: base }]),
        ...(data.questions.length ? [quizLd({
          name: `${c.name_bn} — ${s.name_bn} MCQ`, path: n > 1 ? `${base}/${n}` : base,
          questions: data.questions.map((q) => { const o = data.options[q.id] ?? []; return { text: q.stem_text, options: o.map((x) => x.content_text), answer: o.find((x) => x.is_correct)?.content_text }; }),
        })] : []),
      ]} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
