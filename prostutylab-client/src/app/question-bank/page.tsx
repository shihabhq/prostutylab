import Link from "next/link";
import { bn } from "@/i18n/bn";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";
import { getQuestionCounts, getSubjects } from "@/lib/data";
import { createPublicClient } from "@/lib/supabase/public";
import { unstable_cache } from "next/cache";
import { TAGS } from "@/shared/cache-tags";
import { Breadcrumbs, Card, Container, EmptyState, Section } from "@/components/ui/primitives";
import { JsonLd } from "@/components/json-ld";
import { formatNumber } from "@/shared/format";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "প্রশ্নব্যাংক — নমুনা MCQ প্রশ্ন ও সমাধান",
  description: "বিষয় ও অধ্যায় অনুযায়ী নমুনা MCQ প্রশ্ন, সঠিক উত্তর ও বিস্তারিত ব্যাখ্যা। আরও অনুশীলনের জন্য কুইজ বা ব্যাচ বেছে নাও।",
  path: "/question-bank",
});

const getChapterLinks = unstable_cache(async () => {
  const sb = createPublicClient();
  const { data } = await sb.from("chapters").select("id,slug,name_bn,chapter_number,subject_id,status").in("status", ["active", "coming_soon"]).order("chapter_number");
  return data ?? [];
}, ["qb-chapters"], { tags: [TAGS.taxonomy], revalidate: 3600 });

export default async function QuestionBankIndex() {
  const [subjects, counts, chapters] = await Promise.all([getSubjects(), getQuestionCounts(), getChapterLinks()]);
  const samplesByChapter = new Map(counts.filter((c) => c.level === "chapter").map((c) => [c.id, c.public_samples]));
  const blocks = subjects.map((s) => ({ s, chs: chapters.filter((c) => c.subject_id === s.id && (samplesByChapter.get(c.id) ?? 0) > 0) })).filter((b) => b.chs.length);
  return (
    <Section>
      <Container>
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.questionBank }]} />
        <h1 className="mb-2 text-3xl sm:text-4xl">{bn.nav.questionBank}</h1>
        <p className="mb-8 max-w-2xl text-ink-600">অধ্যায় অনুযায়ী নমুনা প্রশ্ন, সঠিক উত্তর ও ব্যাখ্যা। আরও অনুশীলনের জন্য <Link href="/quiz" className="font-semibold text-brand-700 underline">বিষয়ভিত্তিক কুইজ</Link> দাও।</p>
        {blocks.length ? (
          <div className="space-y-6">
            {blocks.map(({ s, chs }) => (
              <Card key={s.id} className="p-5">
                <h2 className="mb-3 text-xl"><Link href={`/quiz/${s.slug}`} className="hover:text-brand-700">{s.name_bn}</Link></h2>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {chs.map((c) => (
                    <li key={c.id}><Link href={`/question-bank/${s.slug}/${c.slug}`} className="flex justify-between gap-2 rounded-xl border border-ink-100 px-3 py-2 hover:bg-brand-50"><span>{c.name_bn}</span><span className="text-sm text-ink-600">{formatNumber(samplesByChapter.get(c.id) ?? 0)}টি</span></Link></li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        ) : <EmptyState title="নমুনা প্রশ্ন শীঘ্রই আসছে" />}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.questionBank, path: "/question-bank" }])} />
    </Section>
  );
}
