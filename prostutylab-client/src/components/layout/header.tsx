import Link from "next/link";
import Image from "next/image";
import { bn } from "@/i18n/bn";
import { Container } from "@/components/ui/primitives";
import { AuthNav } from "./auth-nav";
import { MobileMenu } from "./mobile-menu";

export const NAV_LINKS = [
  { href: "/batches", label: bn.nav.batches },
  { href: "/quiz", label: bn.nav.quiz },
  { href: "/question-bank", label: bn.nav.questionBank },
  { href: "/leaderboard", label: bn.nav.leaderboard },
  { href: "/pricing", label: bn.nav.pricing },
  { href: "/blog", label: bn.nav.blog },
] as const;

export function Header({ banner }: { banner?: string | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {banner ? (
        <div className="bg-accent-400 px-4 py-1.5 text-center text-sm font-semibold text-ink-900" role="status">{banner}</div>
      ) : null}
      <Container className="flex h-14 items-center justify-between gap-3 sm:h-16">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${bn.brandLatin} — ${bn.common.home}`}>
          <Image src="/brand/logo-full.svg" alt={bn.brandLatin} width={150} height={38} priority className="h-8 w-auto sm:h-9" />
        </Link>
        <nav aria-label="প্রধান মেনু" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 font-medium text-ink-900 hover:bg-brand-50 hover:text-brand-800">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AuthNav />
          <MobileMenu links={NAV_LINKS.map((l) => ({ ...l }))} />
        </div>
      </Container>
    </header>
  );
}
