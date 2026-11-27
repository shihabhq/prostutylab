import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { FilterBar, Pager } from "@/components/filters";
import { RequestActions } from "@/components/requests/request-actions";
import { PURCHASE_STATUS_LABEL } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";
import Link from "next/link";

export const metadata = { title: "Purchase requests" };
const SIZE = 30;
const nowMs = () => Date.now();
const tone = (s: string) => (s === "fulfilled" ? "green" : s === "pending" ? "amber" : s === "contacted" || s === "paid" ? "blue" : "gray") as "green" | "amber" | "blue" | "gray";

type Row = {
  id: string; code: string; status: string; item_type: string; item_name: string | null; price: number; created_at: string; user_note: string | null;
  user_bkash_trx_id: string | null; admin_note: string | null; user_id: string; full_name: string | null; email: string; phone: string | null; whatsapp: string | null; total: number;
};

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const status = sp.status ?? "open";
  const { data, error } = await supabase.rpc("admin_list_requests", { p_q: sp.q as string, p_status: status, p_limit: SIZE, p_offset: (page - 1) * SIZE });
  const rows = (data ?? []) as unknown as Row[];
  const ageH = (iso: string) => Math.floor((nowMs() - new Date(iso).getTime()) / 3600000);

  return (
    <div>
      <PageHeader title="Purchase requests" sub="Oldest open requests first. Find the student by the code in their WhatsApp message." />
      <FilterBar fields={[
        { name: "q", label: "Search", type: "text", placeholder: "Code, phone, email, name, trx" },
        { name: "status", label: "Status", type: "select", options: [["open", "Open (pending/contacted/paid)"], ["pending", "Pending"], ["contacted", "Contacted"], ["fulfilled", "Fulfilled"], ["cancelled", "Cancelled"], ["expired", "Expired"], ["", "All"]] },
      ]} />
      {error ? <p className="rounded-lg bg-danger-50 p-3 text-danger-600">Could not load requests.</p> : rows.length === 0 ? <EmptyRow>No requests match.</EmptyRow> : (
        <>
          <Card className="hidden overflow-x-auto md:block">
            <table className={tableClass}>
              <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Code</th><th className={thClass}>Student</th><th className={thClass}>Item</th><th className={thClass}>Price</th><th className={thClass}>Status</th><th className={thClass}>Created</th><th className={thClass}>Actions</th></tr></thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className={tdClass}><span className="font-mono font-bold tracking-wider">{r.code}</span></td>
                    <td className={tdClass}>
                      <Link href={`/users/${r.user_id}`} className="font-semibold text-brand-700 hover:underline">{r.full_name ?? "—"}</Link>
                      <div className="text-ink-600">{r.email}</div><div className="text-ink-600">{r.phone}{r.whatsapp && r.whatsapp !== r.phone ? ` · wa ${r.whatsapp}` : ""}</div>
                      {r.user_bkash_trx_id ? <div className="text-xs">trx: <span className="font-mono">{r.user_bkash_trx_id}</span></div> : null}
                      {r.user_note ? <div className="max-w-56 text-xs text-ink-600">“{r.user_note}”</div> : null}
                    </td>
                    <td className={tdClass}>{r.item_name}<div className="text-xs text-ink-600">{r.item_type}</div></td>
                    <td className={tdClass}>৳{r.price}</td>
                    <td className={tdClass}><Badge tone={tone(r.status)}>{PURCHASE_STATUS_LABEL[r.status]}</Badge></td>
                    <td className={tdClass}>{formatDateTime(r.created_at)}<div className="text-xs text-ink-600">{ageH(r.created_at)}h ago</div></td>
                    <td className={tdClass}><RequestActions id={r.id} status={r.status} price={r.price} trx={r.user_bkash_trx_id} itemType={r.item_type} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <ul className="space-y-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id}><Card className="space-y-2 p-3">
                <div className="flex items-center justify-between"><span className="font-mono text-lg font-bold tracking-wider">{r.code}</span><Badge tone={tone(r.status)}>{PURCHASE_STATUS_LABEL[r.status]}</Badge></div>
                <p><Link href={`/users/${r.user_id}`} className="font-semibold text-brand-700">{r.full_name}</Link> · {r.phone}</p>
                <p className="text-ink-600">{r.item_name} · ৳{r.price} · {ageH(r.created_at)}h ago</p>
                {r.user_bkash_trx_id ? <p className="text-sm">trx: <span className="font-mono">{r.user_bkash_trx_id}</span></p> : null}
                <RequestActions id={r.id} status={r.status} price={r.price} trx={r.user_bkash_trx_id} itemType={r.item_type} />
              </Card></li>
            ))}
          </ul>
          <Pager total={Number(rows[0]?.total ?? 0)} page={page} size={SIZE} basePath="/requests" params={{ q: sp.q, status: sp.status }} />
        </>
      )}
    </div>
  );
}
