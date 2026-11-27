import type { Metadata } from "next";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { getInstructor } from "@/lib/data";
import { notFoundOrMoved } from "@/lib/moved";
import { buildMetadata, breadcrumbLd, stripHtml } from "@/lib/seo";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { RichHtml } from "@/components/rich";
import { BatchCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getInstructor(slug);
  if (!d) return { title: bn.notFound.title, robots: { index: false } };
  return buildMetadata({ title: `${d.instructor.name} — শিক্ষক`, description: stripHtml(d.instructor.bio_html) || `${d.instructor.name}, ${d.instructor.designation ?? ""}`, path: `/instructors/${slug}` });
}

export default async function InstructorPage({ params }: Props) {
  const { slug } = await params;
  const d = await getInstructor(slug);
  if (!d) await notFoundOrMoved(`/instructors/${slug}`);
  const { instructor: i, batches } = d!;
  return (
    <Section>
      <Container className="max-w-4xl space-y-8">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.home.instructorsTitle, href: "/instructors" }, { name: i.name }]} />
        <header className="flex items-center gap-5">
          {i.photo_url ? <Image src={i.photo_url} alt={i.name} width={96} height={96} className="size-24 rounded-full object-cover" /> : <span className="grid size-24 place-items-center rounded-full bg-brand-100 font-heading text-4xl font-bold text-brand-800">{i.name.slice(0, 1)}</span>}
          <div><h1 className="text-3xl">{i.name}</h1><p className="text-ink-600">{[i.designation, i.institution].filter(Boolean).join(", ")}</p></div>
        </header>
        <RichHtml html={i.bio_html} />
        {batches.length ? <section><h2 className="mb-3 text-2xl">ব্যাচ</h2><ul className="grid gap-5 sm:grid-cols-2">{batches.map((b) => <li key={b.id}><BatchCard batch={b} /></li>)}</ul></section> : null}
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.home.instructorsTitle, path: "/instructors" }, { name: i.name, path: `/instructors/${slug}` }])} />
    </Section>
  );
}

// Render on first request, then cache (ISR) and revalidate by tag.
export async function generateStaticParams() { return []; }
