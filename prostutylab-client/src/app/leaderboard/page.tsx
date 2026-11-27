import { bn } from "@/i18n/bn";
import { getBatches, getLeaderboard } from "@/lib/data";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { LinkButton } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 600;
export const metadata = buildMetadata({
  title: "লিডারবোর্ড — সাপ্তাহিক অনুশীলন ও ব্যাচের সেরারা",
  description: "সাপ্তাহিক অনুশীলনে সঠিক উত্তরের হারে সেরা শিক্ষার্থীরা এবং ব্যাচের মেধাতালিকার লিংক।",
  path: "/leaderboard",
});

export default async function LeaderboardPage() {
  const [rows, batches] = await Promise.all([getLeaderboard("global_weekly", null, 50), getBatches()]);
  return (
    <Section>
      <Container className="max-w-4xl space-y-8">
        <div>
          <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.leaderboard.title }]} />
          <h1 className="text-3xl sm:text-4xl">{bn.leaderboard.title}</h1>
        </div>
        <section aria-labelledby="w">
          <h2 id="w" className="text-2xl">{bn.home.leaderboardTitle}</h2>
          <p className="mb-4 text-ink-600">{bn.home.leaderboardSub}</p>
          <LeaderboardTable rows={rows} kind="weekly" />
        </section>
        {batches.filter((b) => b.status === "published").length ? (
          <section aria-labelledby="bb">
            <h2 id="bb" className="mb-3 text-2xl">ব্যাচের লিডারবোর্ড</h2>
            <div className="flex flex-wrap gap-2">
              {batches.filter((b) => b.status === "published").map((b) => <LinkButton key={b.id} href={`/batches/${b.slug}/leaderboard`} variant="outline" size="sm">{b.title_bn}</LinkButton>)}
            </div>
          </section>
        ) : null}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.leaderboard.title, path: "/leaderboard" }])} />
    </Section>
  );
}
