import { buildMetadata, faqLd } from "@/lib/seo";
import { Breadcrumbs, Container, Section } from "@/components/ui/primitives";
import { JsonLd } from "@/components/json-ld";
import { FAQ } from "@/content/faq";
import { bn } from "@/i18n/bn";

export const revalidate = 86400;
export const metadata = buildMetadata({
  title: "সচরাচর জিজ্ঞাসা (FAQ)",
  description: "ব্যাচ কেনা, বিকাশে পেমেন্ট, আনলক, ফলাফল প্রকাশ, নেগেটিভ মার্কিং ও রিফান্ড নিয়ে সচরাচর জিজ্ঞাসার উত্তর।",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.footer.faq }]} />
        <h1 className="mb-6 text-3xl sm:text-4xl">{bn.home.faqTitle}</h1>
        <div className="space-y-2">
          {FAQ.map((f) => (
            <details key={f.q} className="rounded-xl border border-ink-100 bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-ink-600">{f.a}</p></details>
          ))}
        </div>
      </Container>
      <JsonLd data={faqLd(FAQ)} />
    </Section>
  );
}
