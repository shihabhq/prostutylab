import type { Metadata } from "next";
import { bn } from "@/i18n/bn";
import { getBatchDetail, getLeaderboard } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { LeaderboardTable } from "@/components/leaderboard-table";

export const revalidate = 600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getBatchDetail(slug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({
    title: `লিডারবোর্ড — ${d.batch.title_bn}`,
    description: `${d.batch.title_bn}: প্রকাশিত পরীক্ষাগুলোর স্কোরের যোগফলে ব্যাচের সেরা শিক্ষার্থীদের তালিকা।`,
    path: `/batches/${slug}/leaderboard`,
  });
}

export default async function BatchLeaderboardPage({ params }: Props) {
  const { slug } = await params;
  const d = await getBatchDetail(slug);
  if (!d) await notFoundOrMoved(`/batches/${slug}/leaderboard`);
  const rows = await getLeaderboard("batch", d!.batch.id, 100);
  return (
    <Section>
      <Container className="max-w-4xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: d!.batch.title_bn, href: `/batches/${slug}` }, { name: bn.leaderboard.title }]} />
        <h1 className="mb-1 text-3xl">{bn.batch.leaderboard}</h1>
        <p className="mb-6 text-ink-600">{d!.batch.title_bn} — প্রকাশিত পরীক্ষাগুলোর স্কোরের যোগফল।</p>
        <LeaderboardTable rows={rows} kind="batch" />
      </Container>
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
