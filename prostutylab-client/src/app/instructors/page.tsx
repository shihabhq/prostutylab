import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { getInstructors } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs, Container, EmptyState, Section } from "@/components/ui/primitives";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "শিক্ষক ও একাডেমিক টিম",
  description: "ProstutyLab-এর ব্যাচগুলোর শিক্ষক ও একাডেমিক টিমের পরিচিতি।",
  path: "/instructors",
});

export default async function InstructorsPage() {
  const list = await getInstructors();
  return (
    <Section>
      <Container>
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.home.instructorsTitle }]} />
        <h1 className="mb-6 text-3xl sm:text-4xl">{bn.home.instructorsTitle}</h1>
        {list.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((i) => (
              <li key={i.id}>
                <Link href={`/instructors/${i.slug}`} className="flex items-center gap-4 rounded-card border border-ink-100 bg-white p-4 hover:shadow-lift">
                  {i.photo_url ? <Image src={i.photo_url} alt="" width={64} height={64} className="size-16 rounded-full object-cover" /> : <span className="grid size-16 place-items-center rounded-full bg-brand-100 font-heading text-2xl font-bold text-brand-800">{i.name.slice(0, 1)}</span>}
                  <span><span className="block font-heading text-lg font-semibold">{i.name}</span><span className="block text-ink-600">{[i.designation, i.institution].filter(Boolean).join(", ")}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="এখনো কেউ যুক্ত হননি" />}
      </Container>
    </Section>
  );
}
