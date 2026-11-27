"use server";
import { revalidatePath } from "next/cache";
import { assertStaff } from "@/lib/auth";
import { revalidateClient } from "@/lib/revalidate-client";
import { TAGS } from "@/shared/cache-tags";
import { rpcErrorMessage } from "@/shared/constants";
import type { Result } from "./commerce";

export async function notifyWaitlistAction(type: "batch" | "subject" | "chapter" | "topic" | "practice_set", id: string, title: string, link: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { data, error } = await supabase.rpc("notify_waitlist", { p_target_type: type, p_target_id: id, p_title: title, p_link: link });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    revalidatePath("/waitlist");
    return { ok: true, message: `${data} people queued for an email.` };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function retryEmailAction(id: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.from("email_outbox").update({ status: "queued", attempts: 0, last_error: null, send_after: new Date().toISOString() }).eq("id", id);
    if (error) return { ok: false, message: "Could not retry." };
    revalidatePath("/outbox");
    return { ok: true, message: "Queued again." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function deleteEmailAction(id: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.from("email_outbox").delete().eq("id", id);
    if (error) return { ok: false, message: "Could not delete." };
    revalidatePath("/outbox");
    return { ok: true, message: "Deleted." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function recomputeLeaderboardsAction(): Promise<Result> {
  try {
    await assertStaff("admin");
    const r = await revalidateClient({ tags: [TAGS.leaderboard("all"), TAGS.leaderboard("global_weekly", "all"), TAGS.exams, TAGS.batches], paths: ["/leaderboard", "/"] });
    return r.ok ? { ok: true, message: "Public leaderboards refreshed." } : { ok: false, message: "Could not reach the public site to refresh its cache." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function searchUsersAction(q: string) {
  const { supabase } = await assertStaff("admin");
  const { data } = await supabase.rpc("admin_list_users", { p_q: q, p_role: "" as string, p_has_sub: null as unknown as boolean, p_batch: null as unknown as string, p_limit: 8, p_offset: 0 });
  return ((data ?? []) as unknown as { id: string; email: string; full_name: string | null; institution: string | null }[]).map((u) => ({ id: u.id, email: u.email, name: u.full_name ?? "", institution: u.institution ?? "" }));
}
