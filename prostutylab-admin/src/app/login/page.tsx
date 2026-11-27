import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/auth-forms";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Staff sign in" note={sp.error ? <p role="alert" className="mb-3 rounded-lg bg-danger-50 px-3 py-2 text-danger-600">That link is invalid or expired.</p> : null}>
      <LoginForm next={safeNext(sp.next) ?? undefined} />
    </AuthShell>
  );
}
