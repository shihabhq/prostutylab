"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, buttonStyles } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { bn } from "@/i18n/bn";
import type { VariantProps } from "class-variance-authority";

type Target = "batch" | "subject" | "chapter" | "topic" | "practice_set";

export function WaitlistButton({ targetType, targetId, size, variant = "outline" }: {
  targetType: Target; targetId: string; size?: VariantProps<typeof buttonStyles>["size"]; variant?: VariantProps<typeof buttonStyles>["variant"];
}) {
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const path = usePathname();
  const toast = useToast();

  useEffect(() => {
    const sb = createClient();
    sb.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: row } = await sb.from("waitlist").select("id").eq("user_id", data.user.id).eq("target_type", targetType).eq("target_id", targetId).maybeSingle();
      if (row) setJoined(true);
    });
  }, [targetType, targetId]);

  async function join() {
    setBusy(true);
    const sb = createClient();
    const { data } = await sb.auth.getUser();
    if (!data.user) { router.push(`/login?next=${encodeURIComponent(path)}`); return; }
    const { error } = await sb.from("waitlist").insert({ user_id: data.user.id, target_type: targetType, target_id: targetId });
    setBusy(false);
    if (error && !error.message.includes("duplicate")) { toast(bn.common.error, "error"); return; }
    setJoined(true);
    toast("চালু হলে তোমাকে ইমেইলে জানানো হবে।");
  }

  return joined ? (
    <span className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-brand-100 px-3 font-semibold text-brand-800"><Check className="size-4" aria-hidden />{bn.common.notifyDone}</span>
  ) : (
    <Button onClick={join} disabled={busy} variant={variant} size={size}><Bell className="size-4" aria-hidden />{bn.common.notifyMe}</Button>
  );
}
