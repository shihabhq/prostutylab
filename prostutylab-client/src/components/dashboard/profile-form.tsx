"use client";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/primitives";
import { updateProfileAction } from "@/app/actions/profile";
import type { FormState } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/client";
import { bn } from "@/i18n/bn";

type P = { full_name: string; display_name: string; phone: string; whatsapp: string; institution: string; district: string; hsc_batch: string; ssc_batch: string; show_on_leaderboard: boolean };

export function ProfileForm({ p }: { p: P }) {
  const [s, action, pending] = useActionState<FormState, FormData>(updateProfileAction, {});
  const fe = s.fieldErrors ?? {};
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) { setPwMsg("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"); return; }
    const { error } = await createClient().auth.updateUser({ password: pw });
    setPwMsg(error ? bn.common.error : bn.auth.resetDone);
    if (!error) setPw("");
  }

  return (
    <div className="space-y-8">
      <form action={action} className="space-y-4" noValidate>
        <Field label={bn.auth.fullName} htmlFor="full_name" error={fe.full_name}><input id="full_name" name="full_name" defaultValue={p.full_name} required className={inputClass} /></Field>
        <Field label={bn.profile.displayName} htmlFor="display_name" error={fe.display_name}><input id="display_name" name="display_name" defaultValue={p.display_name} className={inputClass} /></Field>
        <Field label={bn.auth.phone} htmlFor="phone" error={fe.phone}><input id="phone" name="phone" type="tel" defaultValue={p.phone} required className={inputClass} /></Field>
        <Field label={bn.profile.whatsapp} htmlFor="whatsapp" error={fe.whatsapp}><input id="whatsapp" name="whatsapp" type="tel" defaultValue={p.whatsapp} className={inputClass} /></Field>
        <Field label={bn.auth.institution} htmlFor="institution" error={fe.institution}><input id="institution" name="institution" defaultValue={p.institution} className={inputClass} /></Field>
        <Field label={bn.profile.district} htmlFor="district" error={fe.district}><input id="district" name="district" defaultValue={p.district} className={inputClass} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={bn.auth.hscYear} htmlFor="hsc_batch" error={fe.hsc_batch}><input id="hsc_batch" name="hsc_batch" inputMode="numeric" defaultValue={p.hsc_batch} className={inputClass} /></Field>
          <Field label={bn.auth.sscYear} htmlFor="ssc_batch" error={fe.ssc_batch}><input id="ssc_batch" name="ssc_batch" inputMode="numeric" defaultValue={p.ssc_batch} className={inputClass} /></Field>
        </div>
        <label className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white p-3">
          <input type="checkbox" name="show_on_leaderboard" defaultChecked={p.show_on_leaderboard} className="size-5 accent-brand-700" />
          <span>{bn.profile.showOnLeaderboard}</span>
        </label>
        {s.error && !s.fieldErrors ? <p role="alert" className="text-danger-600">{s.error}</p> : null}
        {s.ok ? <p role="status" className="rounded-lg bg-brand-50 p-3 text-brand-800">{s.message}</p> : null}
        <Button type="submit" disabled={pending}>{pending ? "…" : bn.common.save}</Button>
      </form>

      <form onSubmit={changePassword} className="space-y-3 border-t border-ink-100 pt-6">
        <h2 className="text-xl">{bn.profile.changePassword}</h2>
        <Field label="নতুন পাসওয়ার্ড" htmlFor="newpw"><input id="newpw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputClass} /></Field>
        {pwMsg ? <p role="status" className="text-ink-600">{pwMsg}</p> : null}
        <Button type="submit" variant="outline">{bn.profile.changePassword}</Button>
      </form>
    </div>
  );
}
