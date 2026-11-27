import Link from "next/link";
import { bn } from "@/i18n/bn";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";
import { getQuestionCounts, getSubjects } from "@/lib/data";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { SubjectIcon } from "@/components/subject-icon";
import { JsonLd } from "@/components/json-ld";
import { LinkButton } from "@/components/ui/button";
import { formatNumber } from "@/shared/format";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "বিষয়ভিত্তিক MCQ কুইজ — অধ্যায় ও টপিক ধরে অনুশীলন",
  description: "পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত, জীববিজ্ঞান, ইংরেজি ও সাধারণ জ্ঞানসহ বিষয় ধরে অধ্যায় ও টপিকভিত্তিক MCQ অনুশীলন। সমাধানসহ।",
  path: "/quiz",
});

export default async function QuizIndex() {
  const [subjects, counts] = await Promise.all([getSubjects(), getQuestionCounts()]);
  const by = new Map(counts.filter((c) => c.level === "subject").map((c) => [c.id, c.total]));
  return (
    <Section>
      <Container>
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.quiz }]} />
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl sm:text-4xl">{bn.quiz.title}</h1>
            <p className="mt-2 max-w-2xl text-ink-600">বিষয় বেছে অধ্যায় ও টপিক ধরে অনুশীলন করো। প্রতিটি প্রশ্নের সঙ্গে সমাধান থাকে।</p>
          </div>
          <LinkButton href="/practice/custom" variant="outline">{bn.quiz.custom}</LinkButton>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => {
            const soon = s.status === "coming_soon";
            const n = by.get(s.id) ?? 0;
            return (
              <li key={s.id}>
                <Link href={`/quiz/${s.slug}`} className={`flex h-full gap-4 rounded-card border p-5 transition-shadow hover:shadow-lift ${soon ? "border-ink-100 bg-ink-100/60" : "border-brand-100 bg-white"}`}>
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${soon ? "bg-ink-100 text-ink-600" : "bg-brand-100 text-brand-800"}`}><SubjectIcon name={s.icon} className="size-6" /></span>
                  <span>
                    <span className="block font-heading text-lg font-semibold">{s.name_bn}</span>
                    <span className="block text-sm text-ink-600">{soon ? bn.common.comingSoon : n ? `${formatNumber(n)}টি প্রশ্ন` : "প্রস্তুত হচ্ছে"}</span>
                    {s.description_bn ? <span className="mt-1 line-clamp-2 block text-ink-600">{s.description_bn}</span> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.quiz, path: "/quiz" }])} />
    </Section>
  );
}
