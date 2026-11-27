import type { Metadata } from "next";
import { bn } from "@/i18n/bn";
import { getExamPage, getLeaderboard } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs, Container, EmptyState, Section } from "@/components/ui/primitives";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 600;
type Props = { params: Promise<{ slug: string; examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examSlug } = await params;
  const d = await getExamPage(slug, examSlug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({
    title: `মেধাতালিকা — ${d.exam.title}`,
    description: `${d.exam.title} (${d.batch.title_bn}) পরীক্ষার মেধাতালিকা: র‍্যাঙ্ক, স্কোর ও সময়।`,
    path: `/batches/${slug}/exams/${examSlug}/merit-list`,
    noindex: !d.exam.results_published_at,
  });
}

export default async function MeritListPage({ params }: Props) {
  const { slug, examSlug } = await params;
  const d = await getExamPage(slug, examSlug);
  if (!d) await notFoundOrMoved(`/batches/${slug}/exams/${examSlug}`);
  const { batch: b, exam: e } = d!;
  const rows = e.results_published_at ? await getLeaderboard("exam", e.id, 500) : [];
  return (
    <Section>
      <Container className="max-w-4xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: b.title_bn, href: `/batches/${b.slug}` }, { name: e.title, href: `/batches/${b.slug}/exams/${e.slug}` }, { name: bn.batch.meritList }]} />
        <h1 className="mb-1 text-3xl">{bn.batch.meritList}</h1>
        <p className="mb-6 text-ink-600">{e.title} · {b.title_bn}</p>
        {e.results_published_at ? <LeaderboardTable rows={rows} kind="exam" /> : <EmptyState title={bn.batch.resultAwaiting} body="ফলাফল প্রকাশিত হলে মেধাতালিকা এখানে দেখা যাবে।" />}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: b.title_bn, path: `/batches/${b.slug}` }, { name: bn.batch.meritList, path: `/batches/${b.slug}/exams/${e.slug}/merit-list` }])} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
