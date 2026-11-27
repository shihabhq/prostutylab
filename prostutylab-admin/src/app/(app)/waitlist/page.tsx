import { requireStaff } from "@/lib/auth";
import { Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { NotifyButton } from "@/components/ops/ops-parts";

export const metadata = { title: "Waitlist" };
type D = { target_type: "batch" | "subject" | "chapter" | "topic" | "practice_set"; target_id: string; total: number; pending: number };
type Info = { name: string; link: string; status: string };

export default async function WaitlistPage() {
  const { supabase } = await requireStaff("admin");
  const { data } = await supabase.rpc("get_waitlist_demand");
  const rows = ((data ?? []) as unknown as D[]).sort((a, b) => Number(b.pending) - Number(a.pending));
  const ids = (t: string) => rows.filter((r) => r.target_type === t).map((r) => r.target_id);
  const info = new Map<string, Info>();

  if (ids("batch").length) {
    const { data: b } = await supabase.from("batches").select("id,title_bn,slug,status").in("id", ids("batch"));
    (b ?? []).forEach((x) => info.set(x.id, { name: x.title_bn, link: `/batches/${x.slug}`, status: x.status }));
  }
  if (ids("subject").length) {
    const { data: s } = await supabase.from("subjects").select("id,name_bn,slug,status").in("id", ids("subject"));
    (s ?? []).forEach((x) => info.set(x.id, { name: x.name_bn, link: `/quiz/${x.slug}`, status: x.status }));
  }
  if (ids("chapter").length) {
    const { data: c } = await supabase.from("chapters").select("id,name_bn,slug,status,subjects(slug)").in("id", ids("chapter"));
    (c ?? []).forEach((x) => info.set(x.id, { name: x.name_bn, link: `/quiz/${(x.subjects as unknown as { slug: string } | null)?.slug}/${x.slug}`, status: x.status }));
  }
  if (ids("topic").length) {
    const { data: t } = await supabase.from("topics").select("id,name_bn,slug,status,chapters(slug,subjects(slug))").in("id", ids("topic"));
    (t ?? []).forEach((x) => {
      const ch = x.chapters as unknown as { slug: string; subjects: { slug: string } | null } | null;
      info.set(x.id, { name: x.name_bn, link: `/quiz/${ch?.subjects?.slug}/${ch?.slug}/${x.slug}`, status: x.status });
    });
  }
  if (ids("practice_set").length) {
    const { data: p } = await supabase.from("practice_sets").select("id,title,status").in("id", ids("practice_set"));
    (p ?? []).forEach((x) => info.set(x.id, { name: x.title, link: "/quiz", status: x.status }));
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Waitlist" sub="Demand for coming-soon items. After launching an item, notify everyone who asked." />
      {!rows.length ? <EmptyRow>Nobody is waiting yet.</EmptyRow> : (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Item</th><th className={thClass}>Type</th><th className={thClass}>Status</th><th className={thClass}>Waiting</th><th className={thClass}>Total</th><th className={thClass} /></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {rows.map((r) => {
                const i = info.get(r.target_id);
                return (
                  <tr key={r.target_type + r.target_id}>
                    <td className={tdClass}>{i?.name ?? r.target_id}</td><td className={tdClass}>{r.target_type.replace("_", " ")}</td><td className={tdClass}>{i?.status ?? "—"}</td>
                    <td className={tdClass}><strong>{Number(r.pending)}</strong></td><td className={tdClass}>{Number(r.total)}</td>
                    <td className={tdClass}>{Number(r.pending) > 0 && i ? <NotifyButton type={r.target_type} id={r.target_id} title={i.name} link={i.link} pending={Number(r.pending)} /> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
