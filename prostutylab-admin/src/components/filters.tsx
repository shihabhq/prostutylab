"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { inputClass } from "@/components/ui/kit";

/** GET-style filter bar: updates URL search params. fields: text inputs and selects. */
export function FilterBar({ fields }: { fields: ({ name: string; label: string; type: "text"; placeholder?: string } | { name: string; label: string; type: "select"; options: [string, string][] })[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, sp.get(f.name) ?? ""])));
  const apply = (next: Record<string, string>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    router.push(`${path}${q.size ? `?${q}` : ""}`);
  };
  return (
    <form className="mb-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); apply(vals); }}>
      {fields.map((f) => (
        <label key={f.name} className="block min-w-36 flex-1 text-sm font-semibold sm:flex-none">
          <span className="mb-1 block">{f.label}</span>
          {f.type === "text" ? (
            <input value={vals[f.name]} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} placeholder={f.placeholder} className={inputClass} />
          ) : (
            <select value={vals[f.name]} onChange={(e) => { const n = { ...vals, [f.name]: e.target.value }; setVals(n); apply(n); }} className={inputClass}>
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          )}
        </label>
      ))}
      <button type="submit" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand-700 px-4 font-semibold text-white hover:bg-brand-800"><Search className="size-4" aria-hidden />Filter</button>
      <button type="button" onClick={() => { const e = Object.fromEntries(fields.map((f) => [f.name, ""])); setVals(e); apply(e); }} className="min-h-10 rounded-lg px-3 font-semibold text-ink-600 hover:bg-ink-100">Reset</button>
    </form>
  );
}

export function Pager({ total, page, size, basePath, params }: { total: number; page: number; size: number; basePath: string; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return <p className="mt-3 text-sm text-ink-600">{total} result{total === 1 ? "" : "s"}</p>;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
    q.set("page", String(p));
    return `${basePath}?${q}`;
  };
  return (
    <nav aria-label="Pages" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-ink-600">{total} results · page {page} of {pages}</span>
      {page > 1 ? <a className="rounded-lg border border-ink-300 bg-white px-3 py-1.5 font-semibold hover:bg-brand-50" href={href(page - 1)}>← Prev</a> : null}
      {page < pages ? <a className="rounded-lg border border-ink-300 bg-white px-3 py-1.5 font-semibold hover:bg-brand-50" href={href(page + 1)}>Next →</a> : null}
    </nav>
  );
}
