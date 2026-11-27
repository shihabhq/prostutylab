import type { Metadata } from "next";
import Link from "next/link";
import { bn } from "@/i18n/bn";
import { getExamPage } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { Badge, Breadcrumbs, Card, Container, Section } from "@/components/ui/primitives";
import { ExamStateBadge } from "@/components/cards";
import { RichHtml } from "@/components/rich";
import { JsonLd } from "@/components/json-ld";
import { ExamLobby } from "@/components/batch/exam-lobby";
import { formatDateTime, formatDuration, formatNumber, toBn } from "@/shared/format";

export const revalidate = 1800;
type Props = { params: Promise<{ slug: string; examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examSlug } = await params;
  const d = await getExamPage(slug, examSlug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({
    title: `${d.exam.title} — ${d.batch.title_bn}`,
    description: `${d.exam.title}: সময় ${formatDuration(d.exam.duration_minutes)}, ${d.exam.negative_marks_per_wrong > 0 ? "নেগেটিভ মার্কিং আছে" : "নেগেটিভ মার্কিং নেই"}। ${d.batch.title_bn}-এর পরীক্ষার সিলেবাস, সময়সূচি ও নিয়ম।`,
    path: `/batches/${slug}/exams/${examSlug}`,
  });
}

export default async function ExamPage({ params }: Props) {
  const { slug, examSlug } = await params;
  const d = await getExamPage(slug, examSlug);
  if (!d) await notFoundOrMoved(`/batches/${slug}/exams/${examSlug}`);
  const { batch: b, exam: e } = d!;
  const pricing = await getPricingContext({ id: b.id, title: b.title_bn, price: b.price_bdt });
  const rows: [string, string][] = [
    ["শুরু", formatDateTime(e.starts_at)],
    ["শেষ (জয়েন করার সীমা)", formatDateTime(e.ends_at)],
    [bn.batch.duration, formatDuration(e.duration_minutes)],
    [bn.batch.totalMarks, e.question_count ? `${formatNumber(e.question_count)}টি` : "—"],
    ["প্রতি প্রশ্নের নম্বর", toBn(e.marks_per_question)],
    [bn.batch.negative, e.negative_marks_per_wrong > 0 ? `${bn.batch.perWrong} ${toBn(e.negative_marks_per_wrong)} কাটা যাবে` : bn.batch.noNegative],
  ];
  if (e.pass_marks) rows.push(["পাস নম্বর", toBn(e.pass_marks)]);

  return (
    <Section>
      <Container className="max-w-4xl space-y-6">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.batches, href: "/batches" }, { name: b.title_bn, href: `/batches/${b.slug}` }, { name: e.title }]} />
        <header className="space-y-2">
          <ExamStateBadge state={e.state} />
          <h1 className="text-3xl sm:text-4xl">{e.title}</h1>
          <p className="text-ink-600">{b.title_bn}</p>
        </header>

        <ExamLobby
          batch={{ id: b.id, slug: b.slug }}
          exam={{ id: e.id, slug: e.slug, startsAt: e.starts_at, endsAt: e.ends_at, state: e.state, allowLate: e.allow_late_start, published: !!e.results_published_at, practiceAfter: e.available_as_practice_after_results }}
          pricing={pricing}
        />

        <Card className="p-5">
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-ink-100 pb-2"><dt className="text-ink-600">{k}</dt><dd className="font-semibold">{v}</dd></div>
            ))}
          </dl>
        </Card>

        {e.description_html ? <RichHtml html={e.description_html} /> : null}
        {e.syllabus_text ? (
          <section aria-labelledby="syl"><h2 id="syl" className="mb-2 text-2xl">{bn.batch.syllabus}</h2><p className="whitespace-pre-line text-ink-700">{e.syllabus_text}</p></section>
        ) : null}
        {e.instructions_html ? (
          <section aria-labelledby="ins"><h2 id="ins" className="mb-2 text-2xl">{bn.batch.instructions}</h2><RichHtml html={e.instructions_html} /></section>
        ) : null}

        {e.results_published_at ? (
          <p><Link href={`/batches/${b.slug}/exams/${e.slug}/merit-list`} className="inline-flex items-center gap-2 font-semibold text-brand-700 hover:underline">{bn.batch.meritList} দেখো <Badge tone="green">প্রকাশিত</Badge></Link></p>
        ) : null}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.batches, path: "/batches" }, { name: b.title_bn, path: `/batches/${b.slug}` }, { name: e.title, path: `/batches/${b.slug}/exams/${e.slug}` }])} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
