import { bn } from "@/i18n/bn";
import { getBatches, getPlans, getSettings } from "@/lib/data";
import { buildMetadata, breadcrumbLd, faqLd } from "@/lib/seo";
import { Breadcrumbs, Card, Container, Section } from "@/components/ui/primitives";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site";
import { LinkButton, buttonStyles } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { FAQ } from "@/content/faq";
import { formatNumber, formatPrice } from "@/shared/format";

export const revalidate = 3600;
export const metadata = buildMetadata({
  title: "মূল্য ও পেমেন্ট — ব্যাচ বনাম মাসিক সাবস্ক্রিপশন",
  description: "একটি ব্যাচ কেনা আর মাসিক সাবস্ক্রিপশনের পার্থক্য এবং WhatsApp ও বিকাশের মাধ্যমে পেমেন্টের ধাপে ধাপে নিয়ম।",
  path: "/pricing",
});

export default async function PricingPage() {
  const [plans, batches, settings] = await Promise.all([getPlans(), getBatches(), getSettings()]);
  const open = batches.filter((b) => b.status === "published" && b.enrollment_open);
  return (
    <Section>
      <Container className="max-w-5xl space-y-10">
        <div>
          <Breadcrumbs items={[{ name: bn.common.home, href: "/" }, { name: bn.nav.pricing }]} />
          <h1 className="text-3xl sm:text-4xl">{bn.pricing.title}</h1>
          <p className="mt-2 max-w-2xl text-ink-600">নিজের প্রয়োজন অনুযায়ী বেছে নাও। দুটোতেই পেমেন্ট হয় বিকাশে, WhatsApp-এ অ্যাডমিনের সঙ্গে কথা বলে।</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col p-6">
            <h2 className="text-2xl">{bn.pricing.onlyBatch}</h2>
            <p className="mt-1 text-ink-600">নির্দিষ্ট একটি পরীক্ষার প্রস্তুতির জন্য।</p>
            <ul className="mt-4 space-y-2">{bn.pricing.batchPoints.map((p) => <li key={p}>✓ {p}</li>)}</ul>
            <div className="mt-auto pt-5">
              {open.length ? (
                <ul className="space-y-2">{open.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-2 rounded-xl border border-ink-100 p-3">
                    <span><span className="block font-semibold leading-snug">{b.title_bn}</span><span className="text-brand-800">{formatPrice(b.price_bdt)}</span></span>
                    <LinkButton href={`/batches/${b.slug}`} size="sm" variant="outline">দেখো</LinkButton>
                  </li>))}</ul>
              ) : <LinkButton href="/batches" variant="outline">{bn.hero.ctaBatches}</LinkButton>}
            </div>
          </Card>
          <Card className="flex flex-col border-brand-200 bg-brand-50/60 p-6">
            <h2 className="text-2xl">{bn.pricing.monthly}</h2>
            <p className="mt-1 text-ink-600">{bn.pricing.monthlyDesc}</p>
            {plans.map((p) => <p key={p.id} className="mt-3 font-heading text-3xl font-bold text-brand-800">{formatPrice(p.price_bdt)}<span className="text-base font-normal text-ink-600"> / {formatNumber(p.duration_days)} দিন</span></p>)}
            <ul className="mt-4 space-y-2">{bn.pricing.subPoints.map((p) => <li key={p}>✓ {p}</li>)}</ul>
            <div className="mt-auto pt-5">
              {plans.length && settings.admin_whatsapp ? (
                <a
                  href={waLink(settings.admin_whatsapp, bn.pricing.waSubText(plans[0].name_bn, formatPrice(plans[0].price_bdt)))}
                  target="_blank" rel="noopener noreferrer"
                  className={buttonStyles({ variant: "whatsapp", size: "lg" })}
                >
                  <MessageCircle className="size-5" aria-hidden />সাবস্ক্রিপশন কিনুন
                </a>
              ) : <p className="text-ink-600">শীঘ্রই আসছে।</p>}
            </div>
          </Card>
        </div>

        <section aria-labelledby="steps">
          <h2 id="steps" className="mb-4 text-2xl">{bn.pricing.stepsTitle}</h2>
          <ol className="space-y-3">
            {bn.pricing.steps.map((s, i) => (
              <li key={i} className="flex gap-4 rounded-card border border-ink-100 bg-white p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-700 font-heading font-bold text-white" aria-hidden>{formatNumber(i + 1)}</span><p>{s}</p></li>
            ))}
          </ol>
          {settings.bkash_instructions ? <Card className="mt-4 border-accent-400/50 bg-amber-50 p-4"><p className="font-semibold">পেমেন্টের তথ্য</p><p className="mt-1 whitespace-pre-line text-ink-600">{settings.bkash_instructions}</p></Card> : null}
        </section>

        <section aria-labelledby="faq" className="max-w-3xl">
          <h2 id="faq" className="mb-3 text-2xl">{bn.home.faqTitle}</h2>
          <div className="space-y-2">{FAQ.slice(0, 4).map((f) => <details key={f.q} className="rounded-xl border border-ink-100 bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-ink-600">{f.a}</p></details>)}</div>
        </section>
      </Container>
      <JsonLd data={[breadcrumbLd([{ name: bn.common.home, path: "/" }, { name: bn.nav.pricing, path: "/pricing" }]), faqLd(FAQ.slice(0, 4))]} />
    </Section>
  );
}
