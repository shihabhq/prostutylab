"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { PricingModal, type PricingContext } from "./pricing-modal";
import { bn } from "@/i18n/bn";
import type { VariantProps } from "class-variance-authority";
import { buttonStyles } from "@/components/ui/button";

type Props = {
  ctx: PricingContext;
  label?: string;
  variant?: VariantProps<typeof buttonStyles>["variant"];
  size?: VariantProps<typeof buttonStyles>["size"];
  block?: boolean;
  className?: string;
};

/** Opens the pricing modal for logged-in users; sends guests to login first. */
export function BuyButton({ ctx, label = bn.common.buy, variant, size, block, className }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const path = usePathname();

  async function onClick() {
    setBusy(true);
    const { data } = await createClient().auth.getSession();
    setBusy(false);
    if (!data.session) { router.push(`/login?next=${encodeURIComponent(path)}`); return; }
    setOpen(true);
  }
  return (
    <>
      <Button onClick={onClick} disabled={busy} variant={variant} size={size} block={block} className={className}>{label}</Button>
      <PricingModal open={open} onClose={() => setOpen(false)} ctx={ctx} />
    </>
  );
}
