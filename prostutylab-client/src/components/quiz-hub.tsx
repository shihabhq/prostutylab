import Link from "next/link";
import { bn } from "@/i18n/bn";
import { Badge, Breadcrumbs, Card, Container, EmptyState, Section } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { PracticeSetCard } from "@/components/cards";
import { SampleQuestionCard } from "@/components/question-card";
import { RichHtml } from "@/components/rich";
import { JsonLd } from "@/components/json-ld";
import { WaitlistButton } from "@/components/waitlist-button";
import { formatNumber } from "@/shared/format";
import { quizLd, breadcrumbLd } from "@/lib/seo";
import type { PracticeSet, SampleOption, SampleQuestion } from "@/lib/types";
import type { PricingContext } from "@/components/purchase/pricing-modal";

export interface HubChild { href: string; name: string; count: number; soon: boolean; id: string; type: "subject" | "chapter" | "topic" }

export function QuizHub(props: {
  crumbs: { name: string; href?: string }[];
  title: string;
  intro: string | null;
  childrenTitle: string;
  childList: HubChild[];
  sets: PracticeSet[];
  setCounts: Record<string, number>;
  pricing: PricingContext;
  samples: { questions: SampleQuestion[]; options: Record<string, SampleOption[]>; total: number };
  bankHref: string;
  path: string;
  related?: { href: string; name: string }[];
  status: "active" | "coming_soon" | "hidden";
  selfWaitlist?: { type: "subject" | "chapter" | "topic"; id: string };
}) {
  const { crumbs, title, intro, childList, sets, setCounts, pricing, samples, bankHref, path } = props;
  const ldCrumbs = crumbs.map((c, i) => ({ name: c.name, path: c.href ?? path })).slice(0, crumbs.length);
  return (
    <Section>
      <Container className="space-y-10">
        <div>
          <Breadcrumbs items={crumbs} />
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl">{title}</h1>
            {props.status === "coming_soon" ? <Badge tone="amber">{bn.common.comingSoon}</Badge> : null}
          </div>
          {intro ? <p className="mt-3 max-w-3xl whitespace-pre-line text-lg text-ink-600">{intro}</p> : null}
          {props.status === "coming_soon" && props.selfWaitlist ? <div className="mt-4"><WaitlistButton targetType={props.selfWaitlist.type} targetId={props.selfWaitlist.id} variant="primary" /></div> : null}
        </div>

        {childList.length ? (
          <section aria-labelledby="children">
            <h2 id="children" className="mb-3 text-2xl">{props.childrenTitle}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {childList.map((c) => (
                <li key={c.id}>
                  <Link href={c.href} className={`flex h-full items-center justify-between gap-3 rounded-card border p-4 transition-shadow hover:shadow-lift ${c.soon ? "border-ink-100 bg-ink-100/60 text-ink-600" : "border-brand-100 bg-white"}`}>
                    <span className="font-semibold leading-snug">{c.name}</span>
                    <span className="shrink-0 text-sm">{c.soon ? bn.common.comingSoon : c.count ? `${formatNumber(c.count)}টি প্রশ্ন` : "প্রস্তুত হচ্ছে"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {sets.length ? (
          <section aria-labelledby="sets">
            <h2 id="sets" className="mb-3 text-2xl">{bn.quiz.practiceSets}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sets.map((s) => <li key={s.id}><PracticeSetCard set={s} count={setCounts[s.id]} pricing={pricing} /></li>)}
            </ul>
          </section>
        ) : null}

        {samples.questions.length ? (
          <section aria-labelledby="samples">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <h2 id="samples" className="text-2xl">{bn.quiz.sampleQuestions}</h2>
              <Link href={bankHref} className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll} →</Link>
            </div>
            <div className="space-y-4">
              {samples.questions.map((q, i) => <SampleQuestionCard key={q.id} q={q} options={samples.options[q.id] ?? []} index={i + 1} />)}
            </div>
            <Card className="mt-5 flex flex-wrap items-center justify-between gap-3 border-brand-200 bg-brand-50/70 p-4">
              <p className="font-semibold">{bn.quiz.moreInBank}</p>
              <LinkButton href="/practice/custom">{bn.quiz.custom}</LinkButton>
            </Card>
          </section>
        ) : !childList.length && !sets.length ? (
          <EmptyState title={bn.quiz.emptyHub} body="প্রশ্ন যোগ হলে এখানে অনুশীলন সেট ও নমুনা প্রশ্ন দেখতে পাবে।" />
        ) : null}

        {props.related?.length ? (
          <nav aria-label="সম্পর্কিত" className="flex flex-wrap gap-2">
            {props.related.map((r) => <Link key={r.href} href={r.href} className="rounded-full border border-ink-300 bg-white px-3.5 py-1.5 hover:border-brand-200 hover:bg-brand-50">{r.name}</Link>)}
          </nav>
        ) : null}
      </Container>
      <JsonLd data={[
        breadcrumbLd(ldCrumbs),
        ...(samples.questions.length ? [quizLd({
          name: title, path,
          questions: samples.questions.map((q) => {
            const opts = samples.options[q.id] ?? [];
            return { text: q.stem_text, options: opts.map((o) => o.content_text), answer: opts.find((o) => o.is_correct)?.content_text };
          }),
        })] : []),
      ]} />
    </Section>
  );
}

export { RichHtml };
