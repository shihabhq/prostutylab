import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { ActionButton } from "@/components/ui/client";
import { GrantPanel, UserNoteForm } from "@/components/users/grant-panel";
import { revokeEnrollmentAction, revokeSubscriptionAction } from "@/app/actions/commerce";
import { PURCHASE_STATUS_LABEL } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "User" };
type Prof = { id: string; full_name: string | null; display_name: string | null; phone: string | null; whatsapp: string | null; institution: string | null; hsc_batch: number | null; ssc_batch: number | null; district: string | null; role: string; show_on_leaderboard: boolean; admin_note: string | null; created_at: string };

export default async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireStaff("admin");
  const { data: info } = await supabase.rpc("admin_get_user", { p_id: id });
  const u = info as unknown as { profile: Prof; email: string; last_sign_in_at: string | null; email_confirmed_at: string | null } | null;
  if (!u) notFound();

  const [reqs, pays, enr, subs, attempts, batches, plans, stats, notifs, audit] = await Promise.all([
    supabase.from("purchase_requests").select("id,code,status,quoted_price_bdt,item_type,batch_id,plan_id,created_at").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("payments").select("id,amount_bdt,method,trx_id,paid_at,note").eq("user_id", id).order("paid_at", { ascending: false }),
    supabase.from("enrollments").select("id,status,source,starts_at,expires_at,batches(title_bn)").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("subscriptions").select("id,status,starts_at,ends_at,plans(name_bn)").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("attempts").select("id,mode,title,status,score,total_marks,rank,submitted_at,started_at").eq("user_id", id).order("started_at", { ascending: false }).limit(20),
    supabase.from("batches").select("id,title_bn").order("created_at", { ascending: false }),
    supabase.from("plans").select("id,name_bn,duration_days").order("sort_order"),
    supabase.from("topic_stats").select("attempted,correct,topics(name_bn),subjects(name_bn)").eq("user_id", id).order("attempted", { ascending: false }).limit(10),
    supabase.from("notifications").select("id,title,created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(5),
    supabase.from("audit_log").select("id,action,entity_type,created_at,profiles(full_name)").or(`entity_id.eq.${id}`).order("created_at", { ascending: false }).limit(10),
  ]);
  const p = u.profile;
  type NamedRel = { title_bn?: string; name_bn?: string } | null;
  const rel = (x: unknown) => (x as NamedRel) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader title={p.full_name || u.email} sub={`${u.email} · ${p.role}`} actions={<Link href="/users" className="font-semibold text-brand-700 underline">← All users</Link>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-1 p-4 lg:col-span-2">
          <h2 className="mb-2 text-lg">Profile</h2>
          <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {([["Phone", p.phone], ["WhatsApp", p.whatsapp], ["Institution", p.institution], ["District", p.district], ["HSC batch", p.hsc_batch], ["SSC batch", p.ssc_batch], ["Joined", formatDateTime(p.created_at)], ["Last sign-in", formatDateTime(u.last_sign_in_at)], ["Email confirmed", u.email_confirmed_at ? "yes" : "no"]] as [string, string | number | null][]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-ink-100 py-1"><dt className="text-ink-600">{k}</dt><dd className="font-medium">{v ?? "—"}</dd></div>
            ))}
          </dl>
        </Card>
        <Card className="p-4"><UserNoteForm userId={id} note={p.admin_note ?? ""} show={p.show_on_leaderboard} /></Card>
      </div>

      <Card className="space-y-3 p-4">
        <h2 className="text-lg">Access</h2>
        <GrantPanel userId={id} batches={(batches.data ?? []).map((b) => ({ id: b.id, label: b.title_bn }))} plans={(plans.data ?? []).map((x) => ({ id: x.id, label: x.name_bn, days: x.duration_days }))} />
        <h3 className="pt-2 font-semibold">Subscriptions</h3>
        {(subs.data ?? []).length ? (
          <table className={tableClass}><thead><tr><th className={thClass}>Plan</th><th className={thClass}>Period</th><th className={thClass}>Status</th><th className={thClass} /></tr></thead>
            <tbody className="divide-y divide-ink-100">{(subs.data ?? []).map((s) => (
              <tr key={s.id}><td className={tdClass}>{rel(s.plans)?.name_bn ?? "—"}</td><td className={tdClass}>{formatDateTime(s.starts_at)} → {formatDateTime(s.ends_at)}</td><td className={tdClass}><Badge tone={s.status === "active" ? "green" : "gray"}>{s.status}</Badge></td>
                <td className={tdClass}>{s.status === "active" ? <ActionButton size="xs" variant="outline" label="Revoke" confirm="Revoke this subscription?" action={revokeSubscriptionAction.bind(null, s.id, id)} /> : null}</td></tr>))}</tbody></table>
        ) : <EmptyRow>No subscriptions.</EmptyRow>}
        <h3 className="pt-2 font-semibold">Batch enrollments</h3>
        {(enr.data ?? []).length ? (
          <table className={tableClass}><thead><tr><th className={thClass}>Batch</th><th className={thClass}>Source</th><th className={thClass}>Until</th><th className={thClass}>Status</th><th className={thClass} /></tr></thead>
            <tbody className="divide-y divide-ink-100">{(enr.data ?? []).map((e) => (
              <tr key={e.id}><td className={tdClass}>{rel(e.batches)?.title_bn ?? "—"}</td><td className={tdClass}>{e.source}</td><td className={tdClass}>{e.expires_at ? formatDateTime(e.expires_at) : "No expiry"}</td><td className={tdClass}><Badge tone={e.status === "active" ? "green" : "gray"}>{e.status}</Badge></td>
                <td className={tdClass}>{e.status === "active" ? <ActionButton size="xs" variant="outline" label="Revoke" confirm="Revoke this enrollment?" action={revokeEnrollmentAction.bind(null, e.id, id)} /> : null}</td></tr>))}</tbody></table>
        ) : <EmptyRow>No enrollments.</EmptyRow>}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4"><h2 className="mb-2 text-lg">Purchase requests</h2>
          {(reqs.data ?? []).length ? <ul className="divide-y divide-ink-100">{(reqs.data ?? []).map((r) => <li key={r.id} className="flex items-center justify-between gap-2 py-2"><span><span className="font-mono font-bold">{r.code}</span> · ৳{r.quoted_price_bdt}<br /><span className="text-xs text-ink-600">{formatDateTime(r.created_at)}</span></span><Badge tone={r.status === "fulfilled" ? "green" : "amber"}>{PURCHASE_STATUS_LABEL[r.status]}</Badge></li>)}</ul> : <EmptyRow />}</Card>
        <Card className="p-4"><h2 className="mb-2 text-lg">Payments</h2>
          {(pays.data ?? []).length ? <ul className="divide-y divide-ink-100">{(pays.data ?? []).map((x) => <li key={x.id} className="py-2"><strong>৳{x.amount_bdt}</strong> · {x.method} {x.trx_id ? <span className="font-mono">· {x.trx_id}</span> : null}<br /><span className="text-xs text-ink-600">{formatDateTime(x.paid_at)}{x.note ? ` · ${x.note}` : ""}</span></li>)}</ul> : <EmptyRow />}</Card>
        <Card className="p-4"><h2 className="mb-2 text-lg">Recent attempts</h2>
          {(attempts.data ?? []).length ? <ul className="divide-y divide-ink-100">{(attempts.data ?? []).map((a) => <li key={a.id} className="flex items-center justify-between gap-2 py-2"><span>{a.title}<br /><span className="text-xs text-ink-600">{a.mode} · {formatDateTime(a.submitted_at ?? a.started_at)}</span></span><span>{a.score !== null ? `${a.score}/${a.total_marks}` : a.status}{a.rank ? ` · #${a.rank}` : ""}</span></li>)}</ul> : <EmptyRow />}</Card>
        <Card className="p-4"><h2 className="mb-2 text-lg">Topic stats (most practised)</h2>
          {(stats.data ?? []).length ? <ul className="divide-y divide-ink-100">{(stats.data ?? []).map((s, i) => <li key={i} className="flex justify-between py-2"><span>{rel(s.topics)?.name_bn ?? rel(s.subjects)?.name_bn}</span><span>{s.correct}/{s.attempted} ({Math.round((s.correct / s.attempted) * 100)}%)</span></li>)}</ul> : <EmptyRow />}</Card>
        <Card className="p-4"><h2 className="mb-2 text-lg">Notifications sent</h2>
          {(notifs.data ?? []).length ? <ul className="divide-y divide-ink-100">{(notifs.data ?? []).map((n) => <li key={n.id} className="py-2">{n.title}<br /><span className="text-xs text-ink-600">{formatDateTime(n.created_at)}</span></li>)}</ul> : <EmptyRow />}</Card>
        <Card className="p-4"><h2 className="mb-2 text-lg">Audit trail</h2>
          {(audit.data ?? []).length ? <ul className="divide-y divide-ink-100">{(audit.data ?? []).map((a) => <li key={a.id} className="py-2">{a.action}<br /><span className="text-xs text-ink-600">{formatDateTime(a.created_at)} · by {(a.profiles as unknown as { full_name: string } | null)?.full_name ?? "system"}</span></li>)}</ul> : <EmptyRow />}</Card>
      </div>
    </div>
  );
}
