import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { getPosts } from "@/lib/data";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";
import { Badge, Breadcrumbs, Card, Container, EmptyState, Section } from "@/components/ui/primitives";
import { JsonLd } from "@/components/json-ld";
import { POST_CATEGORY_LABEL } from "@/shared/constants";
import { formatDate } from "@/shared/format";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "ব্লগ — প্রস্তুতির গাইড, টিপস ও পরীক্ষার খবর",
  description: "ভর্তি পরীক্ষা, HSC/SSC ও চাকরির MCQ প্রস্তুতির কৌশল, নেগেটিভ মার্কিং বোঝা এবং অনুশীলনের সঠিক পদ্ধতি নিয়ে গাইড।",
  path: "/blog",
});

export default async function BlogIndex() {
  const posts = await getPosts(50);
  return (
    <Section>
      <Container>
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.blog }]} />
        <h1 className="mb-6 text-3xl sm:text-4xl">{bn.nav.blog}</h1>
        {posts.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.id}>
                <Card className="h-full overflow-hidden transition-shadow hover:shadow-lift">
                  <Link href={`/blog/${p.slug}`} className="flex h-full flex-col">
                    {p.cover_url ? <div className="relative aspect-video"><Image src={p.cover_url} alt="" fill sizes="(min-width:1024px) 384px, 100vw" className="object-cover" /></div> : <div className="brand-pattern aspect-video bg-gradient-to-br from-brand-100 to-brand-50" aria-hidden />}
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <Badge tone="green" className="self-start">{POST_CATEGORY_LABEL[p.category]}</Badge>
                      <h2 className="text-xl leading-snug">{p.title}</h2>
                      {p.excerpt ? <p className="line-clamp-3 text-ink-600">{p.excerpt}</p> : null}
                      <p className="mt-auto text-sm text-ink-600">{formatDate(p.published_at)}</p>
                    </div>
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="লেখা শীঘ্রই আসছে" />}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.blog, path: "/blog" }])} />
    </Section>
  );
}
