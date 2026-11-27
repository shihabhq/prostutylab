import type { Metadata } from "next";
import Link from "next/link";
import { bn } from "@/i18n/bn";
import { getPracticeSetCounts, getPrepHub } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { buildMetadata, breadcrumbLd, faqLd, stripHtml } from "@/lib/seo";
import { Badge, Breadcrumbs, Card, Container, Section } from "@/components/ui/primitives";
import { BatchCard, PracticeSetCard } from "@/components/cards";
import { RichHtml } from "@/components/rich";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
type Pattern = { subjects?: string[]; total_marks?: string; time?: string; negative_marking?: string; note?: string } | null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getPrepHub(slug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({
    title: d.hub.seo_title || `${d.hub.title} — প্রস্তুতি গাইড`,
    description: d.hub.seo_description || stripHtml(d.hub.intro_html),
    path: `/prep/${slug}`,
    noindex: d.hub.status === "coming_soon" && !d.hub.intro_html,
  });
}

export default async function PrepHubPage({ params }: Props) {
  const { slug } = await params;
  const d = await getPrepHub(slug);
  if (!d) await notFoundOrMoved(`/prep/${slug}`);
  const { hub, batches, sets, posts } = d!;
  const [counts, pricing] = await Promise.all([getPracticeSetCounts(), getPricingContext()]);
  const pattern = hub.exam_pattern as Pattern;
  const faq = (hub.faq as { q: string; a: string }[]) ?? [];
  return (
    <Section>
      <Container className="space-y-10">
        <div>
          <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: hub.title }]} />
          <h1 className="text-3xl sm:text-4xl">{hub.title}</h1>
        </div>
        <RichHtml html={hub.intro_html} className="max-w-3xl text-lg" />

        {pattern && (pattern.subjects?.length || pattern.total_marks || pattern.time || pattern.negative_marking) ? (
          <section aria-labelledby="pattern">
            <h2 id="pattern" className="mb-3 text-2xl">পরীক্ষার কাঠামো</h2>
            <Card className="p-5">
              <dl className="grid gap-3 sm:grid-cols-2">
                {pattern.subjects?.length ? <div><dt className="text-ink-600">বিষয়</dt><dd className="font-semibold">{pattern.subjects.join(", ")}</dd></div> : null}
                {pattern.total_marks ? <div><dt className="text-ink-600">মোট নম্বর</dt><dd className="font-semibold">{pattern.total_marks}</dd></div> : null}
                {pattern.time ? <div><dt className="text-ink-600">সময়</dt><dd className="font-semibold">{pattern.time}</dd></div> : null}
                {pattern.negative_marking ? <div><dt className="text-ink-600">{bn.batch.negative}</dt><dd className="font-semibold">{pattern.negative_marking}</dd></div> : null}
              </dl>
              {pattern.note ? <p className="mt-3 text-sm text-ink-600">{pattern.note}</p> : null}
            </Card>
          </section>
        ) : null}

        {batches.length ? (
          <section aria-labelledby="b"><h2 id="b" className="mb-3 text-2xl">সম্পর্কিত ব্যাচ</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{batches.map((b) => <li key={b.id}><BatchCard batch={b} /></li>)}</ul></section>
        ) : null}
        {sets.length ? (
          <section aria-labelledby="s"><h2 id="s" className="mb-3 text-2xl">{bn.quiz.practiceSets}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{sets.map((s) => <li key={s.id}><PracticeSetCard set={s} count={counts[s.id]} pricing={pricing} /></li>)}</ul></section>
        ) : null}
        {posts.length ? (
          <section aria-labelledby="p"><h2 id="p" className="mb-3 text-2xl">গাইড ও টিপস</h2>
            <ul className="grid gap-3 sm:grid-cols-2">{posts.map((p) => (
              <li key={p.id}><Link href={`/blog/${p.slug}`} className="block rounded-card border border-ink-100 bg-white p-4 hover:shadow-lift"><Badge tone="green">{p.category}</Badge><p className="mt-2 font-heading text-lg font-semibold">{p.title}</p>{p.excerpt ? <p className="line-clamp-2 text-ink-600">{p.excerpt}</p> : null}</Link></li>
            ))}</ul></section>
        ) : null}
        {faq.length ? (
          <section aria-labelledby="f" className="max-w-3xl"><h2 id="f" className="mb-3 text-2xl">{bn.home.faqTitle}</h2>
            <div className="space-y-2">{faq.map((f) => <details key={f.q} className="rounded-xl border border-ink-100 bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-ink-600">{f.a}</p></details>)}</div></section>
        ) : null}
      </Container>
      <JsonLd data={[breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: hub.title, path: `/prep/${slug}` }]), ...(faq.length ? [faqLd(faq)] : [])]} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
