import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { safeNext } from "@/lib/safe-next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/forms";

export const metadata = buildMetadata({ title: bn.auth.loginTitle, description: "ProstutyLab-এ লগইন করো।", path: "/login", noindex: true });

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; welcome?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title={bn.auth.loginTitle}
      notice={sp.error ? <p role="alert" className="mb-4 rounded-lg bg-danger-50 px-3 py-2 text-danger-600">{bn.auth.confirmFailed}</p> : null}>
      <LoginForm next={safeNext(sp.next) ?? undefined} />
    </AuthShell>
  );
}
