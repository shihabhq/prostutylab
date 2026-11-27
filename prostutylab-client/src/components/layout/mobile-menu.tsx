"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { bn } from "@/i18n/bn";

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path; // closes automatically when the route changes
  const setOpen = (v: boolean) => setOpenAt(v ? path : null);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" aria-label={bn.nav.openMenu} aria-expanded={open} onClick={() => setOpen(true)}
        className="grid size-10 place-items-center rounded-lg text-ink-900 hover:bg-brand-50">
        <Menu className="size-6" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={bn.nav.menu}>
          <button type="button" aria-label={bn.nav.closeMenu} className="absolute inset-0 bg-ink-900/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink-300" />
            <div className="mb-2 flex items-center justify-between">
              <p className="font-heading text-lg font-bold">{bn.nav.menu}</p>
              <button type="button" aria-label={bn.nav.closeMenu} onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-ink-100"><X className="size-5" /></button>
            </div>
            <nav aria-label="মোবাইল মেনু" className="flex flex-col">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-3 py-3 text-lg font-medium text-ink-900 hover:bg-brand-50">{l.label}</Link>
              ))}
              <Link href="/pricing" className="rounded-xl px-3 py-3 text-lg font-medium text-ink-900 hover:bg-brand-50">{bn.nav.pricing}</Link>
              <Link href="/login" className="mt-2 rounded-xl bg-brand-50 px-3 py-3 text-lg font-semibold text-brand-800">{bn.common.login}</Link>
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}
