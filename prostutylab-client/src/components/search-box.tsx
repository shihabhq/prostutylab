"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bn } from "@/i18n/bn";
import { inputClass } from "@/components/ui/primitives";

type Hit = { href: string; title: string; kind: string };
type Catalog = {
  batches: { slug: string; title: string }[];
  subjects: { slug: string; title: string }[];
  chapters: { subject: string; slug: string; title: string }[];
  topics: { subject: string; chapter: string; slug: string; title: string }[];
};

export function toHits(c: Catalog): Hit[] {
  return [
    ...c.batches.map((x) => ({ href: `/batches/${x.slug}`, title: x.title, kind: "ব্যাচ" })),
    ...c.subjects.map((x) => ({ href: `/quiz/${x.slug}`, title: x.title, kind: "বিষয়" })),
    ...c.chapters.map((x) => ({ href: `/quiz/${x.subject}/${x.slug}`, title: x.title, kind: "অধ্যায়" })),
    ...c.topics.map((x) => ({ href: `/quiz/${x.subject}/${x.chapter}/${x.slug}`, title: x.title, kind: "টপিক" })),
  ];
}

export function SearchBox({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [open, setOpen] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const id = ++seq.current;
    const t = setTimeout(async () => {
      const { data } = await createClient().rpc("search_catalog", { p_q: q, p_limit: 5 });
      if (id === seq.current && data) setHits(toHits(data as unknown as Catalog));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <form
      role="search" className="relative w-full"
      onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}
    >
      <label htmlFor="hero-search" className="sr-only">{bn.hero.searchLabel}</label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-600" aria-hidden />
      <input
        id="hero-search" type="search" value={q} autoFocus={autoFocus} autoComplete="off"
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={bn.hero.searchPlaceholder}
        className={inputClass + " pl-11 pr-24 shadow-soft"}
      />
      <button type="submit" className="absolute right-1.5 top-1/2 min-h-9 -translate-y-1/2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
        {bn.common.search}
      </button>
      {open && hits && q.trim().length >= 2 ? (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-ink-100 bg-white shadow-lift">
          {hits.length === 0 ? <li className="px-4 py-3 text-ink-600">{bn.hero.searchEmpty}</li> : hits.map((h) => (
            <li key={h.href}>
              <Link href={h.href} className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-brand-50">
                <span>{h.title}</span><span className="rounded-full bg-ink-100 px-2 text-sm text-ink-600">{h.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </form>
  );
}
