"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Field, inputClass } from "@/components/ui/kit";
import { ActionButton, useToast } from "@/components/ui/client";
import { inviteStaffAction, setUserRoleAction, updateUserAction } from "@/app/actions/commerce";
import { notifyWaitlistAction, recomputeLeaderboardsAction, searchUsersAction } from "@/app/actions/ops";
import { saveSettingAction } from "@/app/actions/resources";

export function NotifyButton({ type, id, title, link, pending }: { type: "batch" | "subject" | "chapter" | "topic" | "practice_set"; id: string; title: string; link: string; pending: number }) {
  const router = useRouter();
  return <ActionButton size="sm" label={`Notify ${pending}`} confirm={`Email ${pending} waiting student(s) that “${title}” has launched?`} action={notifyWaitlistAction.bind(null, type, id, title, link)} onDone={() => router.refresh()} />;
}

export function RecomputeButton() {
  return <ActionButton label="Refresh public leaderboards" variant="outline" action={recomputeLeaderboardsAction} />;
}

export function LeaderboardUsers() {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ id: string; email: string; name: string; institution: string }[]>([]);
  const [pending, start] = useTransition();
  return (
    <Card className="space-y-3 p-4">
      <h3 className="text-lg">Hide a user from public boards</h3>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => setRes(await searchUsersAction(q))); }}>
        <input aria-label="Find user" placeholder="Name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} className={inputClass} />
        <Button type="submit" disabled={pending}>Search</Button>
      </form>
      <ul className="divide-y divide-ink-100">{res.map((u) => (
        <li key={u.id} className="flex items-center justify-between gap-2 py-2"><span><strong>{u.name || "—"}</strong> <span className="text-ink-600">{u.email}</span></span>
          <Button size="xs" variant="outline" onClick={async () => { const r = await updateUserAction(u.id, { show_on_leaderboard: false }); toast(r.message ?? "", r.ok ? "ok" : "error"); router.refresh(); }}>Hide</Button></li>))}</ul>
    </Card>
  );
}

export function UnhideButton({ id }: { id: string }) {
  const router = useRouter();
  return <ActionButton size="xs" variant="outline" label="Show again" action={() => updateUserAction(id, { show_on_leaderboard: true })} onDone={() => router.refresh()} />;
}

export function RoleSelect({ id, role, disabled }: { id: string; role: string; disabled?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  return (
    <select aria-label="Role" defaultValue={role} disabled={disabled} className="rounded-lg border border-ink-300 bg-white px-2 py-1.5"
      onChange={async (e) => { const r = await setUserRoleAction(id, e.target.value as "student"); toast(r.message ?? "", r.ok ? "ok" : "error"); router.refresh(); }}>
      <option value="student">student (remove staff)</option><option value="moderator">moderator</option><option value="admin">admin</option><option value="super_admin">super_admin</option>
    </select>
  );
}

export function InviteForm() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"moderator" | "admin" | "super_admin">("moderator");
  const [pending, start] = useTransition();
  return (
    <Card className="p-4">
      <h3 className="mb-2 text-lg">Invite staff</h3>
      <form className="grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await inviteStaffAction({ email, role }); toast(r.message ?? "", r.ok ? "ok" : "error"); if (r.ok) { setEmail(""); router.refresh(); } }); }}>
        <Field label="Email" htmlFor="ie"><input id="ie" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>
        <Field label="Role" htmlFor="ir"><select id="ir" value={role} onChange={(e) => setRole(e.target.value as typeof role)} className={inputClass}><option value="moderator">Moderator (content only)</option><option value="admin">Admin</option><option value="super_admin">Super admin</option></select></Field>
        <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send invite"}</Button>
      </form>
      <p className="mt-2 text-sm text-ink-600">They receive an email with a link to set a password on this admin site. Existing students can be promoted from this list after searching under Users.</p>
    </Card>
  );
}

export interface SettingsValues { admin_whatsapp: string; default_community_url: string; bkash_instructions: string; support_email: string; support_phone: string; facebook: string; youtube: string; telegram: string; instagram: string; maintenance_banner: string; default_seo_description: string; require_approved_questions: boolean }

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const [v, setV] = useState(initial);
  const toast = useToast();
  const [pending, start] = useTransition();
  const set = <K extends keyof SettingsValues>(k: K, val: SettingsValues[K]) => setV((s) => ({ ...s, [k]: val }));
  const text = (k: keyof SettingsValues, label: string, hint?: string, area = false) => (
    <Field label={label} htmlFor={`s-${k}`} hint={hint} className={area ? "sm:col-span-2" : undefined}>
      {area ? <textarea id={`s-${k}`} rows={4} value={String(v[k])} onChange={(e) => set(k, e.target.value as never)} className={inputClass} /> : <input id={`s-${k}`} value={String(v[k])} onChange={(e) => set(k, e.target.value as never)} className={inputClass} />}
    </Field>
  );
  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      start(async () => {
        const wa = v.admin_whatsapp.replace(/\D/g, "");
        const results = await Promise.all([
          saveSettingAction("admin_whatsapp", wa), saveSettingAction("default_community_url", v.default_community_url.trim()), saveSettingAction("bkash_instructions", v.bkash_instructions),
          saveSettingAction("support_email", v.support_email.trim()), saveSettingAction("support_phone", v.support_phone.trim()),
          saveSettingAction("social", { facebook: v.facebook.trim(), youtube: v.youtube.trim(), telegram: v.telegram.trim(), instagram: v.instagram.trim() }),
          saveSettingAction("maintenance_banner", v.maintenance_banner), saveSettingAction("default_seo_description", v.default_seo_description),
          saveSettingAction("require_approved_questions", v.require_approved_questions),
        ]);
        const bad = results.find((r) => !r.ok);
        toast(bad ? (bad.message ?? "Could not save.") : "Settings saved.", bad ? "error" : "ok");
      });
    }}>
      {text("admin_whatsapp", "Admin WhatsApp number", "International format without +, e.g. 8801XXXXXXXXX")}
      {text("default_community_url", "Default WhatsApp community link", "Used when a batch has no link of its own")}
      {text("bkash_instructions", "bKash payment instructions (Bengali)", "Shown in the pricing modal and on /pricing", true)}
      {text("support_email", "Support email")}{text("support_phone", "Support phone")}
      {text("facebook", "Facebook URL")}{text("youtube", "YouTube URL")}{text("telegram", "Telegram URL")}{text("instagram", "Instagram URL")}
      {text("maintenance_banner", "Site banner / maintenance notice", "Shown at the top of every public page. Empty = hidden", true)}
      {text("default_seo_description", "Default SEO description", undefined, true)}
      <label className="flex items-start gap-2 sm:col-span-2"><input type="checkbox" checked={v.require_approved_questions} onChange={(e) => set("require_approved_questions", e.target.checked)} className="mt-1 size-4 accent-brand-700" />
        <span><strong>Serve only approved questions to students.</strong> <span className="text-ink-600">Off: “needs review” questions are also served (useful while the seed bank is being reviewed). Turn this on once questions are approved.</span></span></label>
      <div className="sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button></div>
    </form>
  );
}
