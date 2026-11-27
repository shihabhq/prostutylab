import { bn } from "@/i18n/bn";
import { requireUser } from "@/lib/session";
import { getSettings } from "@/lib/data";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { PURCHASE_STATUS_LABEL } from "@/shared/constants";
import { formatDateTime, formatPrice } from "@/shared/format";
import { waLink } from "@/lib/site";

const tone = (s: string) => (s === "fulfilled" ? "green" : s === "cancelled" || s === "expired" ? "gray" : "amber") as "green" | "gray" | "amber";

export default async function RequestsPage() {
  const { supabase, user } = await requireUser("/dashboard/requests");
  const [{ data }, settings] = await Promise.all([
    supabase.from("purchase_requests").select("id,code,item_type,batch_id,plan_id,quoted_price_bdt,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
    getSettings(),
  ]);
  const rows = data ?? [];
  const batchIds = rows.map((r) => r.batch_id).filter(Boolean) as string[];
  const planIds = rows.map((r) => r.plan_id).filter(Boolean) as string[];
  const [{ data: bs }, { data: ps }] = await Promise.all([
    batchIds.length ? supabase.from("public_batches").select("id,title_bn").in("id", batchIds) : Promise.resolve({ data: [] }),
    planIds.length ? supabase.from("plans").select("id,name_bn").in("id", planIds) : Promise.resolve({ data: [] }),
  ]);
  const name = (r: (typeof rows)[number]) =>
    r.item_type === "batch" ? ((bs ?? []) as { id: string; title_bn: string }[]).find((b) => b.id === r.batch_id)?.title_bn ?? "ব্যাচ" : ((ps ?? []) as { id: string; name_bn: string }[]).find((p) => p.id === r.plan_id)?.name_bn ?? "সাবস্ক্রিপশন";
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">{bn.requests.title}</h1>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-ink-100 bg-white p-4 shadow-soft">
              <div>
                <p className="font-heading text-xl font-bold tracking-wider text-brand-800" translate="no">{r.code}</p>
                <p className="font-semibold">{name(r)} · {formatPrice(r.quoted_price_bdt)}</p>
                <p className="text-sm text-ink-600">{formatDateTime(r.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={tone(r.status)}>{PURCHASE_STATUS_LABEL[r.status]}</Badge>
                {(r.status === "pending" || r.status === "contacted") && settings.admin_whatsapp ? (
                  <LinkButton href={waLink(settings.admin_whatsapp, bn.pricing.waText(name(r), formatPrice(r.quoted_price_bdt), r.code))} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="sm">{bn.requests.whatsapp}</LinkButton>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : <EmptyState title={bn.requests.empty} action={<LinkButton href="/batches">{bn.hero.ctaBatches}</LinkButton>} />}
    </div>
  );
}
