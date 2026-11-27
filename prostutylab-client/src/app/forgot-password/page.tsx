import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotForm } from "@/components/auth/forms";

export const metadata = buildMetadata({ title: bn.auth.forgotTitle, description: "পাসওয়ার্ড রিসেট লিংক নাও।", path: "/forgot-password", noindex: true });

export default function ForgotPage() {
  return <AuthShell title={bn.auth.forgotTitle}><ForgotForm /></AuthShell>;
}
