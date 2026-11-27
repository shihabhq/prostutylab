import Link from "next/link";
import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { createPublicClient } from "@/lib/supabase/public";
import { Breadcrumbs, Container, EmptyState, Section } from "@/components/ui/primitives";
import { SearchBox, toHits } from "@/components/search-box";

export const metadata = buildMetadata({ title: "খোঁজো", description: "ব্যাচ, বিষয়, অধ্যায় ও টপিক খোঁজো।", path: "/search", noindex: true });

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 80);
  const hits = query.length >= 2
    ? toHits(((await createPublicClient().rpc("search_catalog", { p_q: query, p_limit: 12 })).data ?? { batches: [], subjects: [], chapters: [], topics: [] }) as Parameters<typeof toHits>[0])
    : [];
  return (
    <Section>
      <Container className="max-w-3xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.common.search }]} />
        <h1 className="mb-4 text-3xl">{query ? `“${query}” খোঁজার ফল` : bn.common.search}</h1>
        <SearchBox />
        <div className="mt-6">
          {query.length >= 2 ? (hits.length ? (
            <ul className="space-y-2">{hits.map((h) => (
              <li key={h.href}><Link href={h.href} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-4 hover:bg-brand-50"><span className="font-semibold">{h.title}</span><span className="rounded-full bg-ink-100 px-2.5 text-sm text-ink-600">{h.kind}</span></Link></li>
            ))}</ul>
          ) : <EmptyState title={bn.hero.searchEmpty} />) : null}
        </div>
      </Container>
    </Section>
  );
}
