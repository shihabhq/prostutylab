import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { getPost, getBatches, getSubjects } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { buildMetadata, breadcrumbLd, articleLd } from "@/lib/seo";
import { Badge, Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { RichHtml } from "@/components/rich";
import { JsonLd } from "@/components/json-ld";
import { POST_CATEGORY_LABEL } from "@/shared/constants";
import { formatDate } from "@/shared/format";
import { BatchCard } from "@/components/cards";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({ title: p.seo_title || p.title, description: p.seo_description || p.excerpt, path: `/blog/${slug}`, image: p.cover_url, type: "article" });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) await notFoundOrMoved(`/blog/${slug}`);
  const post = p!;
  const [batches, subjects] = await Promise.all([getBatches(), getSubjects()]);
  const relBatches = batches.filter((b) => post.related_batch_ids.includes(b.id));
  const relSubjects = subjects.filter((s) => post.related_subject_ids.includes(s.id));
  return (
    <Section>
      <Container className="max-w-3xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.blog, href: "/blog" }, { name: post.title }]} />
        <article>
          <header className="mb-6">
            <Badge tone="green">{POST_CATEGORY_LABEL[post.category]}</Badge>
            <h1 className="mt-2 text-3xl leading-tight sm:text-4xl">{post.title}</h1>
            <p className="mt-2 text-sm text-ink-600">{post.author_name ? `${post.author_name} · ` : ""}{formatDate(post.published_at)}</p>
          </header>
          {post.cover_url ? <div className="relative mb-6 aspect-video overflow-hidden rounded-card"><Image src={post.cover_url} alt="" fill priority sizes="768px" className="object-cover" /></div> : null}
          <RichHtml html={post.body_html} className="text-lg" />
        </article>
        {relBatches.length || relSubjects.length ? (
          <aside className="mt-10 space-y-4 rounded-card bg-brand-50 p-5" aria-label="সম্পর্কিত">
            <h2 className="text-xl">এরপর যা করতে পারো</h2>
            {relSubjects.length ? <p className="flex flex-wrap gap-2">{relSubjects.map((s) => <Link key={s.id} href={`/quiz/${s.slug}`} className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 font-semibold text-brand-800 hover:bg-brand-100">{s.name_bn} কুইজ</Link>)}</p> : null}
            {relBatches.length ? <ul className="grid gap-4 sm:grid-cols-2">{relBatches.slice(0, 2).map((b) => <li key={b.id}><BatchCard batch={b} /></li>)}</ul> : null}
          </aside>
        ) : null}
      </Container>
      <JsonLd data={[
        breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.blog, path: "/blog" }, { name: post.title, path: `/blog/${slug}` }]),
        articleLd({ title: post.title, description: post.seo_description || post.excerpt || post.title, slug, published: post.published_at, modified: post.updated_at, author: post.author_name, image: post.cover_url }),
      ]} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
