import { bn } from "@/i18n/bn";
import { requireUser } from "@/lib/session";
import { EmptyState } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { BatchCard } from "@/components/cards";
import { formatDate } from "@/shared/format";
import type { PublicBatch } from "@/lib/types";

export default async function MyBatchesPage() {
  const { supabase, user } = await requireUser("/dashboard/batches");
  const nowIso = new Date().toISOString();
  const [{ data: subs }, { data: enr }] = await Promise.all([
    supabase.from("subscriptions").select("ends_at").eq("user_id", user.id).eq("status", "active").gte("ends_at", nowIso).order("ends_at", { ascending: false }).limit(1),
    supabase.from("enrollments").select("batch_id,expires_at").eq("user_id", user.id).eq("status", "active"),
  ]);
  const sub = subs?.[0];
  const active = (enr ?? []).filter((e) => !e.expires_at || e.expires_at > nowIso);
  const q = sub
    ? supabase.from("public_batches").select("*").eq("status", "published").order("sort_order")
    : active.length ? supabase.from("public_batches").select("*").in("id", active.map((e) => e.batch_id)) : null;
  const batches = q ? (((await q).data ?? []) as unknown as PublicBatch[]) : [];
  const exp = new Map(active.map((e) => [e.batch_id, e.expires_at]));
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">{bn.dashboard.myBatches}</h1>
      {sub ? <p className="rounded-lg bg-brand-50 p-3 text-brand-800">সাবস্ক্রিপশনের কারণে সব ব্যাচ খোলা আছে (মেয়াদ: {formatDate(sub.ends_at)})।</p> : null}
      {batches.length ? (
        <ul className="grid gap-5 sm:grid-cols-2">
          {batches.map((b) => (
            <li key={b.id}><BatchCard batch={b} />{!sub && exp.get(b.id) ? <p className="mt-1 text-sm text-ink-600">মেয়াদ: {formatDate(exp.get(b.id))}</p> : null}</li>
          ))}
        </ul>
      ) : <EmptyState title={bn.dashboard.noBatches} action={<LinkButton href="/batches">{bn.hero.ctaBatches}</LinkButton>} />}
    </div>
  );
}
