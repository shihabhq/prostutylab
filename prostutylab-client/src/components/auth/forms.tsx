"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/primitives";
import { forgotAction, loginAction, registerAction, resetAction, type FormState } from "@/app/actions/auth";
import { bn } from "@/i18n/bn";

const init: FormState = {};
const ErrorBox = ({ s }: { s: FormState }) => (s.error && !s.fieldErrors ? <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-danger-600">{s.error}</p> : null);

export function LoginForm({ next }: { next?: string }) {
  const [s, action, pending] = useActionState(loginAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label={bn.auth.email} htmlFor="email" error={s.fieldErrors?.email}>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label={bn.auth.password} htmlFor="password" error={s.fieldErrors?.password}>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <ErrorBox s={s} />
      {s.error && s.fieldErrors ? null : null}
      <Button type="submit" block size="lg" disabled={pending}>{pending ? "…" : bn.auth.loginBtn}</Button>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <Link href="/forgot-password" className="font-semibold text-brand-700 hover:underline">{bn.auth.forgot}</Link>
        <span>{bn.auth.noAccount} <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-700 hover:underline">{bn.common.register}</Link></span>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [s, action, pending] = useActionState(registerAction, init);
  if (s.ok) {
    return (
      <div className="space-y-3 text-center" role="status">
        <p className="font-heading text-2xl font-bold text-brand-800">{bn.auth.checkEmailTitle}</p>
        <p className="text-ink-600">{bn.auth.checkEmailBody}</p>
      </div>
    );
  }
  const fe = s.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label={bn.auth.fullName} htmlFor="full_name" error={fe.full_name}><input id="full_name" name="full_name" autoComplete="name" required className={inputClass} /></Field>
      <Field label={bn.auth.email} htmlFor="email" error={fe.email}><input id="email" name="email" type="email" autoComplete="email" required className={inputClass} /></Field>
      <Field label={bn.auth.password} htmlFor="password" hint="কমপক্ষে ৮ অক্ষর" error={fe.password}><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} /></Field>
      <Field label={bn.auth.phone} htmlFor="phone" hint={bn.auth.phoneHint} error={fe.phone}><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="০১৭XXXXXXXX" required className={inputClass} /></Field>
      <Field label={bn.auth.institution} htmlFor="institution" error={fe.institution}><input id="institution" name="institution" autoComplete="organization" className={inputClass} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label={bn.auth.hscYear} htmlFor="hsc_batch" error={fe.hsc_batch}><input id="hsc_batch" name="hsc_batch" inputMode="numeric" placeholder="২০২৬" className={inputClass} /></Field>
        <Field label={bn.auth.sscYear} htmlFor="ssc_batch" error={fe.ssc_batch}><input id="ssc_batch" name="ssc_batch" inputMode="numeric" placeholder="২০২৪" className={inputClass} /></Field>
      </div>
      <ErrorBox s={s} />
      <Button type="submit" block size="lg" disabled={pending}>{pending ? "…" : bn.auth.registerBtn}</Button>
      <p className="text-sm text-ink-600">{bn.auth.terms}</p>
      <p className="text-sm">{bn.auth.haveAccount} <Link href="/login" className="font-semibold text-brand-700 hover:underline">{bn.common.login}</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [s, action, pending] = useActionState(forgotAction, init);
  if (s.ok) return <p role="status" className="rounded-lg bg-brand-50 p-4 text-brand-800">{s.message}</p>;
  return (
    <form action={action} className="space-y-4" noValidate>
      <p className="text-ink-600">{bn.auth.forgotBody}</p>
      <Field label={bn.auth.email} htmlFor="email" error={s.fieldErrors?.email}><input id="email" name="email" type="email" autoComplete="email" required className={inputClass} /></Field>
      <ErrorBox s={s} />
      <Button type="submit" block size="lg" disabled={pending}>{pending ? "…" : bn.auth.sendLink}</Button>
    </form>
  );
}

export function ResetForm() {
  const [s, action, pending] = useActionState(resetAction, init);
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label={bn.auth.password} htmlFor="password" hint="কমপক্ষে ৮ অক্ষর" error={s.fieldErrors?.password}><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} /></Field>
      <ErrorBox s={s} />
      <Button type="submit" block size="lg" disabled={pending}>{pending ? "…" : bn.auth.resetBtn}</Button>
    </form>
  );
}
