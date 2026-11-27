"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

export type FormState = { ok?: boolean; error?: string; message?: string };
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email, password: z.string().min(1, "Enter your password") }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(p.data);
  if (error || !data.user) return { error: "Wrong email or password." };
  const { data: prof } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!prof || prof.role === "student") { await supabase.auth.signOut(); redirect("/denied"); }
  redirect(safeNext(String(fd.get("next") ?? "")) ?? "/");
}

export async function forgotAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0]?.message };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(p.data.email, { redirectTo: `${(process.env.NEXT_PUBLIC_ADMIN_URL ?? "").replace(/\/$/, "")}/auth/confirm` });
  return { ok: true, message: "If that email belongs to a staff account, a reset link is on its way." };
}

export async function resetAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ password: z.string().min(8, "At least 8 characters").max(72) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "This link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: p.data.password });
  if (error) return { error: "Could not update the password." };
  redirect("/");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
