import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { getBatchDetail, getPracticeSetCounts } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { getPricingContext } from "@/lib/pricing";
import { buildMetadata, breadcrumbLd, courseLd, faqLd, stripHtml } from "@/lib/seo";
import { abs } from "@/lib/site";
import { Badge, Breadcrumbs, Card, Container, Section } from "@/components/ui/primitives";
import { BannerImage, BatchCard, BatchStatusBadge, ExamRow } from "@/components/cards";
import { RichHtml } from "@/components/rich";
import { JsonLd } from "@/components/json-ld";
import { MemberPanel } from "@/components/batch/member-panel";
import { formatDate, formatNumber, formatPrice } from "@/shared/format";
import { CheckCircle2 } from "lucide-react";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getBatchDetail(slug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  const b = d.batch;
  return buildMetadata({
    title: b.seo_title || `${b.title_bn} — পরীক্ষা ব্যাচ`,
    description: b.seo_description || b.subtitle || stripHtml(b.description_html),
    path: `/batches/${b.slug}`,
    image: b.og_image_url || b.banner_url,
    noindex: b.status === "coming_soon" && !b.description_html,
  });
}

export default async function BatchPage({ params }: Props) {
  const { slug } = await params;
  const d = await getBatchDetail(slug);
  if (!d) await notFoundOrMoved(`/batches/${slug}`);
  const { batch: b, category, instructors, curriculum, exams, practiceSets, related } = d!;
  const [counts, pricing] = await Promise.all([getPracticeSetCounts(), getPricingContext({ id: b.id, title: b.title_bn, price: b.price_bdt })]);
  const description = b.seo_description || b.subtitle || stripHtml(b.description_html);

  const panelExams = exams.map((e) => ({
    id: e.id, slug: e.slug, title: e.title, starts_at: e.starts_at, ends_at: e.ends_at, duration_minutes: e.duration_minutes,
    state: e.state, results_published_at: e.results_published_at, available_as_practice_after_results: e.available_as_practice_after_results,
  }));
  const panelSets = practiceSets.map((s) => ({ id: s.id, title: s.title, access: s.access, status: s.status, count: counts[s.id] ?? 0, duration_minutes: s.duration_minutes }));
  const examById = new Map(exams.map((e) => [e.id, e]));

  return (
    <article>
      <Container className="pt-6">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.batches, href: "/batches" }, { name: b.title_bn }]} />
      </Container>

      <Container className="grid gap-6 pb-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-card shadow-soft">
          <BannerImage src={b.banner_url} alt={b.title_bn} priority sizes="(min-width:1024px) 640px, 100vw" />
        </div>
        <div className="flex flex-col justify-center gap-3">
          <div className="flex flex-wrap items-center gap-2"><BatchStatusBadge status={b.status} />{category ? <Badge>{category.name_bn}</Badge> : null}</div>
          <h1 className="text-3xl leading-tight sm:text-4xl">{b.title_bn}</h1>
          {b.subtitle ? <p className="text-lg text-ink-600">{b.subtitle}</p> : null}
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-ink-600">
            {b.total_exams ? <div><dt className="inline">{bn.batch.exams}: </dt><dd className="inline font-semibold text-ink-900">{formatNumber(b.total_exams)}টি</dd></div> : null}
            {b.start_date ? <div><dt className="inline">{bn.batch.startsOn}: </dt><dd className="inline font-semibold text-ink-900">{formatDate(b.start_date)}</dd></div> : null}
            <div><dt className="inline">{bn.batch.price}: </dt><dd className="inline font-semibold text-ink-900">{formatPrice(b.price_bdt)}</dd></div>
          </dl>
        </div>
      </Container>

      <Container className="pb-8">
        <MemberPanel
          batch={{ id: b.id, slug: b.slug, title: b.title_bn, price: b.price_bdt, status: b.status, enrollmentOpen: b.enrollment_open, compareAt: b.compare_at_price_bdt }}
          exams={panelExams} sets={panelSets} pricing={pricing}
        />
      </Container>

      <Container className="grid gap-10 pb-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {b.highlights.length ? (
            <section aria-labelledby="hl">
              <h2 id="hl" className="mb-3 text-2xl">{bn.batch.highlights}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {b.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 rounded-xl bg-white p-3 shadow-soft"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />{h}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {b.description_html ? (
            <section aria-labelledby="about"><h2 id="about" className="mb-3 text-2xl">{bn.batch.about}</h2><RichHtml html={b.description_html} /></section>
          ) : null}

          {instructors.length ? (
            <section aria-labelledby="ins">
              <h2 id="ins" className="mb-3 text-2xl">{bn.batch.instructors}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {instructors.map((i) => (
                  <li key={i.id}>
                    <Link href={`/instructors/${i.slug}`} className="flex items-center gap-3 rounded-card border border-ink-100 bg-white p-3 hover:shadow-lift">
                      {i.photo_url ? <Image src={i.photo_url} alt="" width={56} height={56} className="size-14 rounded-full object-cover" /> : <span className="grid size-14 place-items-center rounded-full bg-brand-100 font-heading text-xl font-bold text-brand-800">{i.name.slice(0, 1)}</span>}
                      <span><span className="block font-semibold">{i.name}</span><span className="block text-sm text-ink-600">{i.role_label || i.designation}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {curriculum.length ? (
            <section aria-labelledby="cur">
              <h2 id="cur" className="mb-3 text-2xl">{bn.batch.curriculum}</h2>
              <ol className="space-y-2">
                {curriculum.map((c, i) => {
                  const ex = c.exam_id ? examById.get(c.exam_id) : null;
                  return (
                    <li key={c.id} className="flex gap-3 rounded-xl border border-ink-100 bg-white p-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-100 font-heading font-bold text-brand-800" aria-hidden>{formatNumber(i + 1)}</span>
                      <div><p className="font-semibold">{c.title}</p>{c.description ? <p className="text-ink-600">{c.description}</p> : null}{ex ? <p className="text-sm text-ink-600">{formatDate(ex.starts_at)}</p> : null}</div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}

          {exams.length ? (
            <section aria-labelledby="sch">
              <h2 id="sch" className="mb-3 text-2xl">{bn.batch.schedule}</h2>
              <ul className="space-y-2">{exams.map((e) => <ExamRow key={e.id} exam={e} href={`/batches/${b.slug}/exams/${e.slug}`} />)}</ul>
            </section>
          ) : null}

          {b.prizes_html ? (
            <section aria-labelledby="prz" className="rounded-card border border-accent-400/50 bg-amber-50 p-5">
              <h2 id="prz" className="mb-2 text-2xl">{bn.batch.prizes}</h2><RichHtml html={b.prizes_html} />
            </section>
          ) : null}

          {b.faq.length ? (
            <section aria-labelledby="faq">
              <h2 id="faq" className="mb-3 text-2xl">{bn.batch.faq}</h2>
              <div className="space-y-2">
                {b.faq.map((f) => (
                  <details key={f.q} className="rounded-xl border border-ink-100 bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-ink-600">{f.a}</p></details>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4" aria-label="অতিরিক্ত তথ্য">
          <Card className="space-y-2 p-4">
            <h2 className="text-lg">{bn.pricing.batchVsSub}</h2>
            <p className="text-ink-600">এই ব্যাচ আলাদাভাবে কিনতে পারো, অথবা মাসিক সাবস্ক্রিপশনে সব ব্যাচ ও কুইজ পাবে।</p>
            <Link href="/pricing" className="font-semibold text-brand-700 hover:underline">বিস্তারিত →</Link>
          </Card>
        </aside>
      </Container>

      {related.length ? (
        <Section className="bg-white">
          <Container>
            <h2 className="mb-4 text-2xl">{bn.batch.related}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <li key={r.id}><BatchCard batch={r} /></li>)}</ul>
          </Container>
        </Section>
      ) : null}

      <JsonLd data={[
        breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.batches, path: "/batches" }, { name: b.title_bn, path: `/batches/${b.slug}` }]),
        courseLd({ title: b.title_bn, description, slug: b.slug, price: b.price_bdt, start: b.start_date, end: b.end_date, image: b.banner_url ?? abs("/brand/og-default.png"), available: b.status === "published" }),
        ...(b.faq.length ? [faqLd(b.faq)] : []),
      ]} />
    </article>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
