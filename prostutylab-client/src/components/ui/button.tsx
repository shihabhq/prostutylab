import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold leading-snug whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60 select-none",
  {
    variants: {
      variant: {
        primary: "bg-brand-700 text-white hover:bg-brand-800 shadow-soft",
        secondary: "bg-brand-100 text-brand-900 hover:bg-brand-200",
        outline: "border border-ink-300 bg-white text-ink-900 hover:bg-brand-50 hover:border-brand-200",
        ghost: "text-ink-900 hover:bg-brand-50",
        whatsapp: "bg-[#0f7a3d] text-white hover:bg-[#0c6633] shadow-soft",
        danger: "bg-danger-600 text-white hover:bg-red-700",
        accent: "bg-accent-400 text-ink-900 hover:bg-[#f5a30f]",
      },
      size: { sm: "min-h-9 px-3 py-1.5 text-sm", md: "min-h-11 px-5 py-2.5 text-base", lg: "min-h-12 px-6 py-3 text-lg" },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

type Variants = VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, block, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & Variants) {
  return <button className={cn(buttonStyles({ variant, size, block }), className)} {...props} />;
}

export function LinkButton({
  className, variant, size, block, href, ...props
}: Omit<React.ComponentProps<typeof Link>, "href"> & Variants & { href: string }) {
  return <Link href={href} className={cn(buttonStyles({ variant, size, block }), className)} {...props} />;
}
