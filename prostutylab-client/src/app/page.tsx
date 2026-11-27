import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import {
  getBatches, getCategories, getInstructors, getLeaderboard, getPlans, getPublicStats, getSubjects, getUpcomingExams, getQuestionCounts,
} from "@/lib/data";
import { Badge, Card, Container, EmptyState, Section, SectionHead } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { SearchBox } from "@/components/search-box";
import { HeroArt } from "@/components/hero-art";
import { BatchCard } from "@/components/cards";
import { CategoryTabs } from "@/components/category-tabs";
import { Countdown } from "@/components/countdown";
import { SubjectIcon } from "@/components/subject-icon";
import { JsonLd } from "@/components/json-ld";
import { faqLd } from "@/lib/seo";
import { FAQ } from "@/content/faq";
import { formatDateTime, formatNumber, formatPrice, formatPercent } from "@/shared/format";
import Image from "next/image";

export const revalidate = 3600;
export const metadata = buildMetadata({ title: bn.seo.home, description: bn.seo.homeDesc, path: "/" });

export default async function HomePage() {
  const [batches, categories, subjects, upcoming, stats, counts, board, instructors, plans] = await Promise.all([
    getBatches(), getCategories(), getSubjects(), getUpcomingExams(6), getPublicStats(), getQuestionCounts(),
    getLeaderboard("global_weekly", null, 5), getInstructors(), getPlans(),
  ]);
  const countBySubject = new Map(counts.filter((c) => c.level === "subject").map((c) => [c.id, c.total]));
  const catName = new Map(categories.map((c) => [c.id, c.name_bn]));
  const shown = batches.slice(0, 24);
  const withBatches = categories.filter((c) => shown.some((b) => b.category_id === c.id));

  const panels: Record<string, React.ReactNode> = {
    all: <BatchGrid items={shown.slice(0, 6)} catName={catName} />,
  };
  for (const c of withBatches) panels[c.id] = <BatchGrid items={shown.filter((b) => b.category_id === c.id)} catName={catName} />;

  return (
    <>
      {/* 2. Hero */}
      <section className="brand-pattern relative overflow-hidden bg-gradient-to-b from-brand-50 to-surface">
        <Container className="grid items-center gap-8 py-10 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="text-3xl leading-tight text-ink-900 sm:text-5xl sm:leading-tight">{bn.hero.title}</h1>
            <p className="mt-4 max-w-xl text-lg text-ink-600">{bn.hero.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/batches" size="lg">{bn.hero.ctaBatches}<ArrowRight className="size-5" aria-hidden /></LinkButton>
              <LinkButton href="/quiz" size="lg" variant="outline">{bn.hero.ctaFree}</LinkButton>
            </div>
            <div className="mt-6 max-w-xl"><SearchBox /></div>
            {stats.questions > 0 ? (
              <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-ink-600">
                <div><dt className="sr-only">প্রশ্ন</dt><dd><span className="font-heading text-2xl font-bold text-brand-800">{formatNumber(stats.questions)}</span> টি প্রশ্ন</dd></div>
                {stats.subjects > 0 ? <div><dt className="sr-only">বিষয়</dt><dd><span className="font-heading text-2xl font-bold text-brand-800">{formatNumber(stats.subjects)}</span> টি বিষয়</dd></div> : null}
                {stats.batches > 0 ? <div><dt className="sr-only">ব্যাচ</dt><dd><span className="font-heading text-2xl font-bold text-brand-800">{formatNumber(stats.batches)}</span> টি ব্যাচ</dd></div> : null}
              </dl>
            ) : null}
          </div>
          <HeroArt className="mx-auto w-full max-w-md lg:max-w-none" />
        </Container>
      </section>

      {/* 3 + 4. Categories and featured batches */}
      <Section aria-labelledby="featured">
        <Container>
          <SectionHead id="featured" title={bn.home.featuredBatches} sub={bn.home.featuredBatchesSub}
            action={<Link href="/batches" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>} />
          {shown.length ? (
            <CategoryTabs allLabel={bn.common.seeAll} tabs={withBatches.map((c) => ({ id: c.id, label: c.name_bn }))} panels={panels} />
          ) : (
            <EmptyState title="ব্যাচ শীঘ্রই আসছে" body="নতুন ব্যাচ যোগ হলে এখানে দেখতে পাবে।" />
          )}
        </Container>
      </Section>

      {/* 5. Upcoming exams */}
      {upcoming.length ? (
        <Section className="bg-white" aria-labelledby="upcoming">
          <Container>
            <SectionHead id="upcoming" title={bn.home.upcomingExams} />
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <Link href={`/batches/${e.batch.slug}/exams/${e.slug}`} className="flex h-full flex-col gap-3 rounded-card border border-ink-100 bg-brand-50/50 p-4 transition-shadow hover:shadow-lift">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={e.state === "live" ? "live" : "amber"}>{e.state === "live" ? bn.status.live : bn.status.scheduled}</Badge>
                      <span className="text-sm text-ink-600">{e.batch.title_bn}</span>
                    </div>
                    <p className="font-heading text-lg font-semibold leading-snug">{e.title}</p>
                    <p className="text-sm text-ink-600">{formatDateTime(e.starts_at)}</p>
                    <Countdown target={e.starts_at} doneText={e.state === "live" ? "চলছে" : "শুরু হয়েছে"} />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* 6. Subjects */}
      <Section aria-labelledby="subjects">
        <Container>
          <SectionHead id="subjects" title={bn.home.subjectsTitle} sub={bn.home.subjectsSub}
            action={<Link href="/quiz" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {subjects.map((s) => {
              const soon = s.status === "coming_soon";
              const n = countBySubject.get(s.id) ?? 0;
              return (
                <li key={s.id}>
                  <Link href={`/quiz/${s.slug}`} className={`flex h-full items-center gap-3 rounded-card border p-3.5 transition-shadow hover:shadow-lift ${soon ? "border-ink-100 bg-ink-100/60 text-ink-600" : "border-brand-100 bg-white"}`}>
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${soon ? "bg-ink-100 text-ink-600" : "bg-brand-100 text-brand-800"}`}>
                      <SubjectIcon name={s.icon} className="size-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug">{s.name_bn}</span>
                      <span className="block text-sm">{soon ? bn.common.comingSoon : n ? `${formatNumber(n)}টি প্রশ্ন` : "প্রস্তুত হচ্ছে"}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>

      {/* 7. How it works */}
      <Section className="bg-white" aria-labelledby="how">
        <Container>
          <SectionHead id="how" title={bn.home.howTitle} />
          <ol className="grid gap-4 md:grid-cols-3">
            {bn.home.steps.map((s, i) => (
              <li key={s.t} className="rounded-card border border-brand-100 bg-brand-50/50 p-5">
                <span className="mb-3 grid size-10 place-items-center rounded-full bg-brand-700 font-heading text-lg font-bold text-white" aria-hidden>{["১", "২", "৩"][i]}</span>
                <h3 className="text-lg">{s.t}</h3>
                <p className="mt-1 text-ink-600">{s.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* 8. Practice vs exam */}
      <Section aria-labelledby="explain">
        <Container>
          <SectionHead id="explain" title={bn.home.explainerTitle} />
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5"><Badge tone="green">অনুশীলন</Badge><h3 className="mt-2 text-xl">{bn.home.practiceTitle}</h3><p className="mt-1 text-ink-600">{bn.home.practiceBody}</p></Card>
            <Card className="p-5"><Badge tone="amber">পরীক্ষা</Badge><h3 className="mt-2 text-xl">{bn.home.examTitle}</h3><p className="mt-1 text-ink-600">{bn.home.examBody}</p></Card>
          </div>
        </Container>
      </Section>

      {/* 9. Leaderboard snapshot (only with real data) */}
      {board.length ? (
        <Section className="bg-white" aria-labelledby="lb">
          <Container>
            <SectionHead id="lb" title={bn.home.leaderboardTitle} sub={bn.home.leaderboardSub}
              action={<Link href="/leaderboard" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>} />
            <ol className="grid gap-2 md:grid-cols-2">
              {board.map((r) => (
                <li key={r.rank + r.display_name} className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white p-3">
                  <span className="grid size-9 place-items-center rounded-full bg-accent-400 font-heading font-bold"><Trophy className="size-4 sr-only" />{formatNumber(r.rank)}</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{r.display_name}</span>{r.institution ? <span className="block truncate text-sm text-ink-600">{r.institution}</span> : null}</span>
                  <span className="font-heading text-lg font-bold text-brand-800">{formatPercent(r.score)}</span>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
      ) : null}

      {/* 10. Pricing teaser */}
      <Section aria-labelledby="pricing">
        <Container>
          <SectionHead id="pricing" title={bn.home.pricingTitle} action={<Link href="/pricing" className="font-semibold text-brand-700 hover:underline">{bn.pricing.stepsTitle} →</Link>} />
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <h3 className="text-xl">{bn.pricing.onlyBatch}</h3>
              <ul className="mt-3 space-y-1.5 text-ink-600">{bn.pricing.batchPoints.map((p) => <li key={p}>✓ {p}</li>)}</ul>
              <LinkButton href="/batches" variant="outline" className="mt-4">{bn.hero.ctaBatches}</LinkButton>
            </Card>
            <Card className="border-brand-200 bg-brand-50/60 p-5">
              <h3 className="text-xl">{bn.pricing.monthly}</h3>
              {plans[0] ? <p className="mt-1 font-heading text-2xl font-bold text-brand-800">{formatPrice(plans[0].price_bdt)}<span className="text-base font-normal text-ink-600"> / {formatNumber(plans[0].duration_days)} দিন</span></p> : null}
              <ul className="mt-3 space-y-1.5 text-ink-600">{bn.pricing.subPoints.map((p) => <li key={p}>✓ {p}</li>)}</ul>
              <LinkButton href="/pricing" className="mt-4">বিস্তারিত দেখো</LinkButton>
            </Card>
          </div>
        </Container>
      </Section>

      {/* 11. Instructors */}
      {instructors.length ? (
        <Section className="bg-white" aria-labelledby="ins">
          <Container>
            <SectionHead id="ins" title={bn.home.instructorsTitle} action={<Link href="/instructors" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>} />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {instructors.slice(0, 4).map((i) => (
                <li key={i.id}>
                  <Link href={`/instructors/${i.slug}`} className="flex items-center gap-3 rounded-card border border-ink-100 p-3 hover:shadow-lift">
                    {i.photo_url ? <Image src={i.photo_url} alt="" width={56} height={56} className="size-14 rounded-full object-cover" /> : <span className="grid size-14 place-items-center rounded-full bg-brand-100 font-heading text-xl font-bold text-brand-800">{i.name.slice(0, 1)}</span>}
                    <span><span className="block font-semibold leading-snug">{i.name}</span><span className="block text-sm text-ink-600">{i.designation}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* 12. FAQ */}
      <Section aria-labelledby="faq">
        <Container className="max-w-3xl">
          <SectionHead id="faq" title={bn.home.faqTitle} action={<Link href="/faq" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>} />
          <div className="space-y-2">
            {FAQ.slice(0, 5).map((f) => (
              <details key={f.q} className="group rounded-xl border border-ink-100 bg-white p-4 open:shadow-soft">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
                <p className="mt-2 text-ink-600">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>
      <JsonLd data={faqLd(FAQ.slice(0, 5))} />
    </>
  );
}

function BatchGrid({ items, catName }: { items: Awaited<ReturnType<typeof getBatches>>; catName: Map<string, string> }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((b, i) => (
        <li key={b.id}><BatchCard batch={b} categoryName={b.category_id ? catName.get(b.category_id) : null} priority={i === 0} /></li>
      ))}
    </ul>
  );
}
