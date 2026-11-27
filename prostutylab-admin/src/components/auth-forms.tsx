"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Button, Field, inputClass } from "@/components/ui/kit";
import { forgotAction, loginAction, resetAction, type FormState } from "@/app/actions/auth";

const init: FormState = {};
const Err = ({ s }: { s: FormState }) => (s.error ? <p role="alert" className="rounded-lg bg-danger-50 px-3 py-2 text-danger-600">{s.error}</p> : null);

export function LoginForm({ next }: { next?: string }) {
  const [s, action, pending] = useActionState(loginAction, init);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" autoComplete="email" required className={inputClass} /></Field>
      <Field label="Password" htmlFor="password"><input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} /></Field>
      <Err s={s} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "…" : "Sign in"}</Button>
      <p className="text-sm"><Link href="/forgot-password" className="font-semibold text-brand-700 hover:underline">Forgot password?</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [s, action, pending] = useActionState(forgotAction, init);
  if (s.ok) return <p role="status" className="rounded-lg bg-brand-50 p-3 text-brand-800">{s.message}</p>;
  return (
    <form action={action} className="space-y-4">
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" required className={inputClass} /></Field>
      <Err s={s} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "…" : "Send reset link"}</Button>
    </form>
  );
}

export function ResetForm() {
  const [s, action, pending] = useActionState(resetAction, init);
  return (
    <form action={action} className="space-y-4">
      <Field label="New password" htmlFor="password" hint="At least 8 characters"><input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required className={inputClass} /></Field>
      <Err s={s} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "…" : "Set password"}</Button>
    </form>
  );
}
