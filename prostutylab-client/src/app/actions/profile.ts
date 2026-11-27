"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/shared/schemas";
import { bn } from "@/i18n/bn";
import type { FormState } from "./auth";

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const raw = Object.fromEntries(fd);
  const parsed = profileSchema.safeParse({ ...raw, show_on_leaderboard: fd.get("show_on_leaderboard") === "on" });
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { fieldErrors: fe, error: Object.values(fe)[0] };
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "আগে লগইন করো।" };
  const v = parsed.data;
  const { error } = await supabase.from("profiles").update({
    full_name: v.full_name, display_name: v.display_name ?? null, phone: v.phone, whatsapp: v.whatsapp ?? v.phone,
    institution: v.institution ?? null, district: v.district ?? null, hsc_batch: v.hsc_batch ?? null, ssc_batch: v.ssc_batch ?? null,
    show_on_leaderboard: v.show_on_leaderboard,
  }).eq("id", auth.user.id);
  if (error) return { error: bn.common.error };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: bn.profile.saved };
}
