"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, buttonStyles } from "@/components/ui/button";
import { PricingModal, type PricingContext } from "./pricing-modal";
import { useToast } from "@/components/ui/toast";
import { rpcErrorMessage } from "@/shared/constants";
import type { VariantProps } from "class-variance-authority";

type Kind = "exam" | "practice" | "exam-practice";
export function StartButton({
  kind, id, label, pricing, variant, size, block, className,
}: {
  kind: Kind; id: string; label: string; pricing?: PricingContext;
  variant?: VariantProps<typeof buttonStyles>["variant"]; size?: VariantProps<typeof buttonStyles>["size"]; block?: boolean; className?: string;
}) {
  const router = useRouter();
  const path = usePathname();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(false);

  async function go() {
    setBusy(true);
    const sb = createClient();
    const { data: s } = await sb.auth.getSession();
    if (!s.session) { router.push(`/login?next=${encodeURIComponent(path)}`); return; }
    const { data, error } =
      kind === "exam" ? await sb.rpc("start_attempt", { p_exam_id: id })
      : kind === "practice" ? await sb.rpc("start_attempt", { p_practice_set_id: id })
      : await sb.rpc("start_exam_practice", { p_exam_id: id });
    if (error) {
      setBusy(false);
      if (error.message.includes("no_access") && pricing) { setModal(true); return; }
      toast(rpcErrorMessage(error.message), "error");
      return;
    }
    router.push(`/attempt/${data}`);
  }

  return (
    <>
      <Button onClick={go} disabled={busy} variant={variant} size={size} block={block} className={className}>{busy ? "…" : label}</Button>
      {pricing ? <PricingModal open={modal} onClose={() => setModal(false)} ctx={pricing} /> : null}
    </>
  );
}
