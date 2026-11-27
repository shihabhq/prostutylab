import Link from "next/link";
import { bn } from "@/i18n/bn";
import { Container } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { SearchBox } from "@/components/search-box";

export const metadata = { title: bn.notFound.title, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <Container className="max-w-2xl py-16 text-center">
      <p className="font-heading text-6xl font-bold text-brand-600" aria-hidden>৪০৪</p>
      <h1 className="mt-2 text-3xl">{bn.notFound.title}</h1>
      <p className="mt-2 text-ink-600">{bn.notFound.body}</p>
      <div className="mx-auto mt-6 max-w-md"><SearchBox /></div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton href="/">{bn.common.home}</LinkButton>
        <LinkButton href="/batches" variant="outline">{bn.nav.batches}</LinkButton>
        <LinkButton href="/quiz" variant="outline">{bn.nav.quiz}</LinkButton>
      </div>
      <p className="mt-6 text-sm text-ink-600"><Link href="/contact" className="underline">সাহায্য লাগলে যোগাযোগ করো</Link></p>
    </Container>
  );
}
