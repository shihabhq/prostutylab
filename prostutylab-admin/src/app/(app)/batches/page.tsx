import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, LinkButton, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { BATCH_STATUS_LABEL } from "@/shared/constants";
import { formatDate } from "@/shared/format";

export const metadata = { title: "Batches" };
const tone = (s: string) => (s === "published" ? "green" : s === "coming_soon" ? "amber" : "gray") as "green" | "amber" | "gray";

export default async function BatchesPage() {
  const { supabase } = await requireStaff("admin");
  const [{ data }, { data: enr }, { data: ex }] = await Promise.all([
    supabase.from("batches").select("id,title_bn,slug,status,price_bdt,start_date,is_featured,enrollment_open,exam_categories(name_bn)").order("created_at", { ascending: false }),
    supabase.from("enrollments").select("batch_id").eq("status", "active"),
    supabase.from("exams").select("batch_id,status"),
  ]);
  const enrolled = new Map<string, number>(); (enr ?? []).forEach((e) => enrolled.set(e.batch_id, (enrolled.get(e.batch_id) ?? 0) + 1));
  const exams = new Map<string, number>(); (ex ?? []).forEach((e) => exams.set(e.batch_id, (exams.get(e.batch_id) ?? 0) + 1));
  return (
    <div>
      <PageHeader title="Batches" actions={<LinkButton href="/batches/new">New batch</LinkButton>} />
      {!data?.length ? <EmptyRow>No batches yet.</EmptyRow> : (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Batch</th><th className={thClass}>Category</th><th className={thClass}>Status</th><th className={thClass}>Price</th><th className={thClass}>Starts</th><th className={thClass}>Exams</th><th className={thClass}>Students</th></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {data.map((b) => (
                <tr key={b.id}>
                  <td className={tdClass}><Link href={`/batches/${b.id}`} className="font-semibold text-brand-700 hover:underline">{b.title_bn}</Link><div className="font-mono text-xs text-ink-600">/{b.slug}</div></td>
                  <td className={tdClass}>{(b.exam_categories as unknown as { name_bn: string } | null)?.name_bn ?? "—"}</td>
                  <td className={tdClass}><Badge tone={tone(b.status)}>{BATCH_STATUS_LABEL[b.status] ?? b.status}</Badge> {b.is_featured ? <Badge tone="blue">featured</Badge> : null}{!b.enrollment_open ? <Badge>closed</Badge> : null}</td>
                  <td className={tdClass}>৳{b.price_bdt}</td><td className={tdClass}>{b.start_date ? formatDate(b.start_date) : "—"}</td>
                  <td className={tdClass}>{exams.get(b.id) ?? 0}</td><td className={tdClass}>{enrolled.get(b.id) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
