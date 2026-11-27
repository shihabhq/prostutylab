"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertStaff } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { rpcErrorMessage } from "@/shared/constants";

export type Result = { ok: boolean; message?: string; data?: unknown };
const fail = (e: unknown): Result => ({ ok: false, message: e instanceof Error && e.message === "forbidden" ? "You do not have permission." : rpcErrorMessage((e as { message?: string })?.message) });

const methodEnum = z.enum(["bkash_manual", "nagad_manual", "cash", "other"]);
const optText = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(500).optional());
const optDate = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().optional());

export async function fulfillRequestAction(input: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const v = z.object({
      request_id: z.string().uuid(), amount: z.coerce.number().int().min(0), method: methodEnum,
      trx_id: optText, paid_at: optDate, note: optText, expires_at: optDate,
    }).parse(input);
    const { error } = await supabase.rpc("fulfill_purchase_request", {
      p_request_id: v.request_id, p_amount: v.amount, p_method: v.method, p_trx_id: v.trx_id as string,
      p_paid_at: v.paid_at ? new Date(v.paid_at).toISOString() : new Date().toISOString(), p_note: v.note as string,
      p_expires_at: v.expires_at ? new Date(v.expires_at).toISOString() : (null as unknown as string),
    });
    if (error) return fail(error);
    revalidatePath("/requests");
    return { ok: true, message: "Payment recorded and access granted. The student has been emailed." };
  } catch (e) { return fail(e); }
}

export async function setRequestStatusAction(requestId: string, status: "contacted" | "cancelled" | "paid", note?: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.rpc("set_request_status", { p_request_id: requestId, p_status: status, p_note: note as string });
    if (error) return fail(error);
    revalidatePath("/requests");
    return { ok: true, message: `Marked as ${status}.` };
  } catch (e) { return fail(e); }
}

export async function checkTrxAction(trx: string): Promise<{ duplicate: boolean }> {
  const { supabase } = await assertStaff("admin");
  const t = trx.trim();
  if (!t) return { duplicate: false };
  const { count } = await supabase.from("payments").select("id", { count: "exact", head: true }).eq("trx_id", t);
  return { duplicate: (count ?? 0) > 0 };
}

const grantBase = z.object({
  user_id: z.string().uuid(), amount: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().min(0).nullable()),
  method: methodEnum.default("bkash_manual"), trx_id: optText, note: optText, paid_at: optDate,
});

export async function grantEnrollmentAction(input: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const v = grantBase.extend({ batch_id: z.string().uuid(), expires_at: optDate }).parse(input);
    const { error } = await supabase.rpc("grant_enrollment", {
      p_user_id: v.user_id, p_batch_id: v.batch_id, p_expires_at: v.expires_at ? new Date(v.expires_at).toISOString() : (null as unknown as string),
      p_amount: v.amount as number, p_method: v.method, p_trx_id: v.trx_id as string,
      p_paid_at: v.paid_at ? new Date(v.paid_at).toISOString() : new Date().toISOString(), p_note: v.note as string, p_request_id: null as unknown as string,
    });
    if (error) return fail(error);
    revalidatePath(`/users/${v.user_id}`);
    return { ok: true, message: "Enrollment granted." };
  } catch (e) { return fail(e); }
}

export async function grantSubscriptionAction(input: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const v = grantBase.extend({ plan_id: z.string().uuid(), days: z.preprocess((x) => (x === "" || x == null ? null : Number(x)), z.number().int().min(1).max(3650).nullable()) }).parse(input);
    const { error } = await supabase.rpc("grant_subscription", {
      p_user_id: v.user_id, p_plan_id: v.plan_id, p_days: v.days as number, p_amount: v.amount as number, p_method: v.method,
      p_trx_id: v.trx_id as string, p_paid_at: v.paid_at ? new Date(v.paid_at).toISOString() : new Date().toISOString(), p_note: v.note as string, p_request_id: null as unknown as string,
    });
    if (error) return fail(error);
    revalidatePath(`/users/${v.user_id}`);
    return { ok: true, message: "Subscription granted." };
  } catch (e) { return fail(e); }
}

export async function revokeEnrollmentAction(id: string, userId: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.rpc("revoke_enrollment", { p_id: id, p_reason: "revoked by admin" });
    if (error) return fail(error);
    revalidatePath(`/users/${userId}`);
    return { ok: true, message: "Enrollment revoked." };
  } catch (e) { return fail(e); }
}

export async function revokeSubscriptionAction(id: string, userId: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.rpc("revoke_subscription", { p_id: id, p_reason: "revoked by admin" });
    if (error) return fail(error);
    revalidatePath(`/users/${userId}`);
    return { ok: true, message: "Subscription revoked." };
  } catch (e) { return fail(e); }
}

export async function updateUserAction(userId: string, input: { admin_note?: string; show_on_leaderboard?: boolean }): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.rpc("admin_update_user", { p_user_id: userId, p_admin_note: input.admin_note as string, p_show_on_leaderboard: input.show_on_leaderboard as boolean });
    if (error) return fail(error);
    revalidatePath(`/users/${userId}`);
    return { ok: true, message: "Saved." };
  } catch (e) { return fail(e); }
}

export async function setUserRoleAction(userId: string, role: "student" | "moderator" | "admin" | "super_admin"): Promise<Result> {
  try {
    const { supabase } = await assertStaff("super_admin");
    const { error } = await supabase.rpc("set_user_role", { p_user_id: userId, p_role: role });
    if (error) return fail(error);
    revalidatePath("/admins");
    return { ok: true, message: "Role updated." };
  } catch (e) { return fail(e); }
}

export async function inviteStaffAction(input: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("super_admin");
    const v = z.object({ email: z.string().trim().toLowerCase().pipe(z.email()), role: z.enum(["moderator", "admin", "super_admin"]) }).parse(input);
    const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL ?? "").replace(/\/$/, "");
    // Server-only secret key: required by auth.admin.inviteUserByEmail
    const svc = createAdminClient();
    const { data, error } = await svc.auth.admin.inviteUserByEmail(v.email, { redirectTo: `${adminUrl}/auth/confirm`, data: { full_name: v.email.split("@")[0] } });
    if (error || !data.user) {
      return { ok: false, message: error?.message?.includes("already") ? "That email already has an account. Promote it from the Users page." : "Could not send the invite." };
    }
    const { error: roleErr } = await supabase.rpc("set_user_role", { p_user_id: data.user.id, p_role: v.role });
    if (roleErr) return fail(roleErr);
    revalidatePath("/admins");
    return { ok: true, message: `Invite sent to ${v.email}.` };
  } catch (e) { return fail(e); }
}
