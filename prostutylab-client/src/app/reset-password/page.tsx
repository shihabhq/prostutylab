import { redirect } from "next/navigation";
import { bn } from "@/i18n/bn";
import { buildMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetForm } from "@/components/auth/forms";

export const metadata = buildMetadata({ title: bn.auth.resetTitle, description: "নতুন পাসওয়ার্ড দাও।", path: "/reset-password", noindex: true });

export default async function ResetPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?error=confirm");
  return <AuthShell title={bn.auth.resetTitle}><ResetForm /></AuthShell>;
}
