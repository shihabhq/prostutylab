import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { getBatches, getCategories } from "@/lib/data";
import {
  Breadcrumbs,
  Container,
  EmptyState,
  Section,
} from "@/components/ui/primitives";
import { BatchCard } from "@/components/cards";
import { CategoryTabs } from "@/components/category-tabs";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "পরীক্ষা ব্যাচ — ভর্তি, মেডিকেল, HSC ও চাকরির মডেল টেস্ট",
  description:
    "বিশ্ববিদ্যালয় ভর্তি, মেডিকেল, HSC/SSC ও চাকরির পরীক্ষার প্রস্তুতি ব্যাচ। নির্ধারিত রুটিনে মডেল টেস্ট, সমাধান, ফলাফল ও মেধাতালিকা।",
  path: "/batches",
});

export default async function BatchesPage() {
  const [batches, categories] = await Promise.all([
    getBatches(),
    getCategories(),
  ]);
  const catName = new Map(categories.map((c) => [c.id, c.name_bn]));
  const withBatches = categories.filter((c) =>
    batches.some((b) => b.category_id === c.id),
  );
  const grid = (items: typeof batches) => (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((b) => (
        <li key={b.id}>
          <BatchCard
            batch={b}
            categoryName={b.category_id ? catName.get(b.category_id) : null}
          />
        </li>
      ))}
    </ul>
  );
  const panels: Record<string, React.ReactNode> = { all: grid(batches) };
  for (const c of withBatches)
    panels[c.id] = grid(batches.filter((b) => b.category_id === c.id));

  return (
    <Section>
      <Container>
        <Breadcrumbs
          items={[
            { name: bn.common.home, href: "/" },
            { name: bn.nav.batches },
          ]}
        />
        <h1 className="mb-2 text-3xl sm:text-4xl">{bn.nav.batches}</h1>
        <p className="mb-6 max-w-2xl text-ink-600">
          নির্ধারিত রুটিনে পরীক্ষা, ফলাফল প্রকাশের পর সমাধান ও মেধাতালিকা। ক্যাটাগরি
          বেছে নাও।
        </p>
        {batches.length ? (
          <CategoryTabs
            allLabel={bn.common.seeAll}
            tabs={withBatches.map((c) => ({ id: c.id, label: c.name_bn }))}
            panels={panels}
          />
        ) : (
          <EmptyState
            title="ব্যাচ শীঘ্রই আসছে"
            body="নতুন ব্যাচ যোগ হলে এখানে দেখতে পাবে।"
          />
        )}
      </Container>
      <JsonLd
        data={breadcrumbLd([
          { name: bn.common.home, path: "/" },
          { name: bn.nav.batches, path: "/batches" },
        ])}
      />
    </Section>
  );
}
