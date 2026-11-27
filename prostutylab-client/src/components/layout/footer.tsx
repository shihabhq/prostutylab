import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { Container } from "@/components/ui/primitives";
import { waLink } from "@/lib/site";
import type { SiteSettings } from "@/lib/data";

const col = "space-y-2";
const lnk = "text-brand-100 hover:text-white hover:underline";

export function Footer({ settings }: { settings: SiteSettings }) {
  const social = Object.entries(settings.social ?? {}).filter(([, v]) => !!v) as [string, string][];
  const socialLabel: Record<string, string> = { facebook: "Facebook", youtube: "YouTube", telegram: "Telegram", instagram: "Instagram" };
  return (
    <footer className="brand-pattern mt-10 bg-brand-900 text-brand-100">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Image src="/brand/logo-full-white.svg" alt={bn.brandLatin} width={150} height={38} className="h-9 w-auto" />
          <p className="max-w-xs text-brand-100">{bn.footer.blurb}</p>
          {settings.admin_whatsapp ? (
            <a href={waLink(settings.admin_whatsapp, "আসসালামু আলাইকুম, ProstutyLab সম্পর্কে একটি প্রশ্ন ছিল।")} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 py-2 font-semibold text-brand-900 hover:bg-brand-100">
              {bn.footer.whatsappHelp}
            </a>
          ) : null}
        </div>
        <nav aria-label={bn.footer.explore} className={col}>
          <h2 className="font-heading text-lg text-white">{bn.footer.explore}</h2>
          <ul className="space-y-2">
            <li><Link className={lnk} href="/batches">{bn.nav.batches}</Link></li>
            <li><Link className={lnk} href="/quiz">{bn.nav.quiz}</Link></li>
            <li><Link className={lnk} href="/question-bank">{bn.nav.questionBank}</Link></li>
            <li><Link className={lnk} href="/leaderboard">{bn.nav.leaderboard}</Link></li>
            <li><Link className={lnk} href="/blog">{bn.nav.blog}</Link></li>
            <li><Link className={lnk} href="/instructors">{bn.home.instructorsTitle}</Link></li>
          </ul>
        </nav>
        <nav aria-label={bn.footer.help} className={col}>
          <h2 className="font-heading text-lg text-white">{bn.footer.help}</h2>
          <ul className="space-y-2">
            <li><Link className={lnk} href="/pricing">{bn.nav.pricing}</Link></li>
            <li><Link className={lnk} href="/faq">{bn.footer.faq}</Link></li>
            <li><Link className={lnk} href="/contact">{bn.footer.contact}</Link></li>
            <li><Link className={lnk} href="/about">{bn.footer.about}</Link></li>
          </ul>
        </nav>
        <nav aria-label="নীতিমালা" className={col}>
          <h2 className="font-heading text-lg text-white">নীতিমালা</h2>
          <ul className="space-y-2">
            <li><Link className={lnk} href="/privacy">{bn.footer.privacy}</Link></li>
            <li><Link className={lnk} href="/terms">{bn.footer.terms}</Link></li>
            <li><Link className={lnk} href="/refund-policy">{bn.footer.refund}</Link></li>
          </ul>
          {social.length ? (
            <ul className="flex flex-wrap gap-3 pt-2">
              {social.map(([k, v]) => (
                <li key={k}><a className={lnk} href={v} target="_blank" rel="noopener noreferrer me">{socialLabel[k] ?? k}</a></li>
              ))}
            </ul>
          ) : null}
        </nav>
      </Container>
      <div className="border-t border-white/10 py-4 text-center text-sm text-brand-200">
        © {new Date().getFullYear().toString().replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])} {bn.brand}। {bn.footer.rights}
      </div>
    </footer>
  );
}
