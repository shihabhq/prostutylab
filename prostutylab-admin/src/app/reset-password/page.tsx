import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { ResetForm } from "@/components/auth-forms";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Set password" };
export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?error=confirm");
  return <AuthShell title="Set a new password"><ResetForm /></AuthShell>;
}
