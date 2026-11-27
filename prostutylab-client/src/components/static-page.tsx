import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { bn } from "@/i18n/bn";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd } from "@/lib/seo";

export function StaticPage({ title, path, updated, children }: { title: string; path: string; updated?: string; children: React.ReactNode }) {
  return (
    <Section>
      <Container className="max-w-3xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: title }]} />
        <h1 className="mb-2 text-3xl sm:text-4xl">{title}</h1>
        {updated ? <p className="mb-6 text-sm text-ink-600">সর্বশেষ হালনাগাদ: {updated}</p> : <div className="mb-6" />}
        <div className="rich text-lg">{children}</div>
      </Container>
      <JsonLd data={breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: title, path }])} />
    </Section>
  );
}
