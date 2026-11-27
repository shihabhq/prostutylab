"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/shared/schemas";
import { bn } from "@/i18n/bn";
import { safeNext } from "@/lib/safe-next";

export type FormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; message?: string };

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): FormState {
  const fe: Record<string, string> = {};
  for (const i of issues) { const k = String(i.path[0] ?? "form"); fe[k] ??= i.message; }
  return { fieldErrors: fe, error: Object.values(fe)[0] };
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error.issues);
  const v = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: {
        full_name: v.full_name, display_name: v.full_name, phone: v.phone, whatsapp: v.phone,
        institution: v.institution ?? "", hsc_batch: v.hsc_batch ? String(v.hsc_batch) : "", ssc_batch: v.ssc_batch ? String(v.ssc_batch) : "",
      },
    },
  });
  if (error) {
    if (/registered|already/i.test(error.message)) return { error: bn.auth.emailTaken, fieldErrors: { email: bn.auth.emailTaken } };
    if (/rate/i.test(error.message)) return { error: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করো।" };
    return { error: bn.common.error };
  }
  // Supabase returns a user with no identities when the email already exists (anti-enumeration)
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return { error: bn.auth.emailTaken, fieldErrors: { email: bn.auth.emailTaken } };
  }
  return { ok: true };
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error.issues);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: /confirm/i.test(error.message) ? bn.auth.notConfirmed : bn.auth.invalidLogin };
  redirect(safeNext(String(fd.get("next") ?? "")) ?? "/dashboard");
}

export async function forgotAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = forgotSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error.issues);
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email);
  // Always report success so account existence is not revealed
  return { ok: true, message: bn.auth.forgotSent };
}

export async function resetAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error.issues);
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: bn.auth.confirmFailed };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: bn.common.error };
  redirect("/dashboard?reset=1");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
