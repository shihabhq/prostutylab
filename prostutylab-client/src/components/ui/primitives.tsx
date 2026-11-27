import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export function Container({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)} {...p} />;
}

export function Section({ className, children, ...p }: React.HTMLAttributes<HTMLElement>) {
  return <section className={cn("py-10 sm:py-14", className)} {...p}>{children}</section>;
}

export function SectionHead({ title, sub, action, id }: { title: string; sub?: string; action?: React.ReactNode; id?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="text-2xl sm:text-3xl text-ink-900">{title}</h2>
        {sub ? <p className="mt-1 text-ink-600">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-card border border-ink-100 bg-white shadow-soft", className)} {...p} />;
}

const badge = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold leading-snug", {
  variants: {
    tone: {
      green: "bg-brand-100 text-brand-800",
      amber: "bg-amber-100 text-accent-700",
      gray: "bg-ink-100 text-ink-600",
      red: "bg-danger-50 text-danger-600",
      live: "bg-danger-600 text-white",
      dark: "bg-brand-800 text-white",
    },
  },
  defaultVariants: { tone: "gray" },
});
export function Badge({ tone, className, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...p} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton h-4", className)} />;
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="ব্রেডক্রাম্ব" className="mb-4 text-sm text-ink-600">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:text-brand-700 hover:underline">{it.name}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined} className="text-ink-900">{it.name}</span>
            )}
            {i < items.length - 1 ? <ChevronRight className="size-3.5 text-ink-300" aria-hidden /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ title, body, action, className }: { title: string; body?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-card border border-dashed border-brand-200 bg-brand-50/60 px-6 py-10 text-center", className)}>
      <svg viewBox="0 0 64 64" className="mx-auto mb-3 size-14" fill="none" aria-hidden>
        <path d="M26 10h12M27.5 10.5v14L17.6 44.6A4.2 4.2 0 0 0 21.3 51h21.4a4.2 4.2 0 0 0 3.7-6.4L36.5 24.5v-14" stroke="#12B76A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="30" cy="42" r="2" fill="#FDB022" /><circle cx="37" cy="38" r="1.5" fill="#32D583" />
      </svg>
      <p className="font-heading text-lg font-semibold text-ink-900">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-md text-ink-600">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export const inputClass =
  "w-full min-h-11 rounded-xl border border-ink-300 bg-white px-3.5 py-2 text-base text-ink-900 placeholder:text-ink-600/70 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-ink-100";

export function Field({ label, hint, error, htmlFor, children }: { label: string; hint?: string; error?: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink-900">{label}</label>
      {children}
      {hint && !error ? <p className="text-sm text-ink-600">{hint}</p> : null}
      {error ? <p role="alert" className="text-sm text-danger-600">{error}</p> : null}
    </div>
  );
}
