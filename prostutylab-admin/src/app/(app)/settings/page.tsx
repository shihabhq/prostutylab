import { requireStaff } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui/kit";
import { SettingsForm, type SettingsValues } from "@/components/ops/ops-parts";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase } = await requireStaff("admin");
  const { data } = await supabase.from("site_settings").select("key,value");
  const m = Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, unknown>;
  const s = (k: string) => (typeof m[k] === "string" ? (m[k] as string) : "");
  const social = (m.social ?? {}) as Record<string, string>;
  const v: SettingsValues = {
    admin_whatsapp: s("admin_whatsapp"), default_community_url: s("default_community_url"), bkash_instructions: s("bkash_instructions"),
    support_email: s("support_email"), support_phone: s("support_phone"),
    facebook: social.facebook ?? "", youtube: social.youtube ?? "", telegram: social.telegram ?? "", instagram: social.instagram ?? "",
    maintenance_banner: s("maintenance_banner"), default_seo_description: s("default_seo_description"), require_approved_questions: m.require_approved_questions === true,
  };
  return (
    <div className="space-y-4">
      <PageHeader title="Settings" sub="Changes refresh the public site automatically." />
      <Card className="p-4"><SettingsForm initial={v} /></Card>
    </div>
  );
}
