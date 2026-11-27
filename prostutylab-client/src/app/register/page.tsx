import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/forms";

export const metadata = buildMetadata({ title: bn.auth.registerTitle, description: "বিনা খরচে ProstutyLab-এ অ্যাকাউন্ট খোলো।", path: "/register", noindex: true });

export default function RegisterPage() {
  return <AuthShell title={bn.auth.registerTitle}><RegisterForm /></AuthShell>;
}
