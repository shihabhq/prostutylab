import { bn } from "@/i18n/bn";
import { getProfile, requireUser } from "@/lib/session";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default async function ProfilePage() {
  const { user } = await requireUser("/dashboard/profile");
  const p = await getProfile();
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-3xl">{bn.profile.title}</h1>
      <p className="text-ink-600">ইমেইল: <strong>{user.email}</strong></p>
      <ProfileForm p={{
        full_name: p?.full_name ?? "", display_name: p?.display_name ?? "", phone: p?.phone ?? "", whatsapp: p?.whatsapp ?? "",
        institution: p?.institution ?? "", district: p?.district ?? "", hsc_batch: p?.hsc_batch ? String(p.hsc_batch) : "",
        ssc_batch: p?.ssc_batch ? String(p.ssc_batch) : "", show_on_leaderboard: p?.show_on_leaderboard ?? true,
      }} />
    </div>
  );
}
