import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold leading-snug whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60 select-none",
  {
    variants: {
      variant: {
        primary: "bg-brand-700 text-white hover:bg-brand-800",
        secondary: "bg-brand-100 text-brand-900 hover:bg-brand-200",
        outline: "border border-ink-300 bg-white text-ink-900 hover:bg-brand-50",
        ghost: "text-ink-900 hover:bg-ink-100",
        danger: "bg-danger-600 text-white hover:bg-red-700",
        accent: "bg-accent-400 text-ink-900 hover:bg-[#f5a30f]",
      },
      size: { xs: "min-h-8 px-2.5 text-sm", sm: "min-h-9 px-3 text-sm", md: "min-h-10 px-4 text-base" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
type V = VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & V) {
  return <button className={cn(buttonStyles({ variant, size }), className)} {...p} />;
}
export function LinkButton({ className, variant, size, href, ...p }: Omit<React.ComponentProps<typeof Link>, "href"> & V & { href: string }) {
  return <Link href={href} className={cn(buttonStyles({ variant, size }), className)} {...p} />;
}

export const inputClass =
  "w-full min-h-10 rounded-lg border border-ink-300 bg-white px-3 py-1.5 text-base text-ink-900 placeholder:text-ink-600/60 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-ink-100";

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-ink-100 bg-white shadow-soft", className)} {...p} />;
}

const badge = cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold leading-snug", {
  variants: { tone: { green: "bg-brand-100 text-brand-800", amber: "bg-amber-100 text-accent-700", gray: "bg-ink-100 text-ink-600", red: "bg-danger-50 text-danger-600", blue: "bg-blue-100 text-blue-800" } },
  defaultVariants: { tone: "gray" },
});
export function Badge({ tone, className, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badge>) {
  return <span className={cn(badge({ tone }), className)} {...p} />;
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl sm:text-3xl">{title}</h1>{sub ? <p className="mt-0.5 text-ink-600">{sub}</p> : null}</div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Field({ label, hint, error, htmlFor, children, className }: { label: string; hint?: string; error?: string; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink-900">{label}</label>
      {children}
      {hint && !error ? <p className="text-sm text-ink-600">{hint}</p> : null}
      {error ? <p role="alert" className="text-sm text-danger-600">{error}</p> : null}
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: string; tone?: "warn" }) {
  return (
    <Card className={cn("p-4", tone === "warn" && "border-accent-400/60 bg-amber-50")}>
      <p className="text-sm text-ink-600">{label}</p>
      <p className="font-heading text-2xl font-bold text-ink-900">{value}</p>
      {sub ? <p className="text-sm text-ink-600">{sub}</p> : null}
    </Card>
  );
}

export function EmptyRow({ children = "Nothing here yet." }: { children?: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-ink-300 bg-white p-6 text-center text-ink-600">{children}</p>;
}

export const tableClass = "w-full text-left text-sm";
export const thClass = "px-3 py-2 font-semibold text-ink-600 whitespace-nowrap";
export const tdClass = "px-3 py-2 align-top";
