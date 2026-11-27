import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { FilterBar } from "@/components/filters";
import { EXAM_STATE_LABEL } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "Exams" };
type Row = { id: string; title: string; starts_at: string; ends_at: string; duration_minutes: number; state: string; question_count: number; batch_id: string };

export default async function ExamsPage({ searchParams }: { searchParams: Promise<{ state?: string; batch?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const sp = await searchParams;
  let q = supabase.from("exams_with_state").select("id,title,starts_at,ends_at,duration_minutes,state,question_count,batch_id").order("starts_at", { ascending: false }).limit(200);
  if (sp.batch) q = q.eq("batch_id", sp.batch);
  const [{ data }, { data: batches }] = await Promise.all([q, supabase.from("batches").select("id,title_bn").order("created_at", { ascending: false })]);
  const bm = new Map((batches ?? []).map((b) => [b.id, b.title_bn]));
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => !sp.state || r.state === sp.state);
  // group by Dhaka calendar day
  const groups = new Map<string, Row[]>();
  rows.forEach((r) => { const k = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(r.starts_at)); (groups.get(k) ?? groups.set(k, []).get(k)!).push(r); });
  return (
    <div>
      <PageHeader title="Exams" sub="Calendar of all exams across batches. Create exams from a batch." />
      <FilterBar fields={[
        { name: "batch", label: "Batch", type: "select", options: [["", "All batches"], ...((batches ?? []).map((b) => [b.id, b.title_bn]) as [string, string][])] },
        { name: "state", label: "State", type: "select", options: [["", "All"], ["draft", "Draft"], ["scheduled", "Scheduled"], ["live", "Live"], ["ended", "Ended"], ["results_published", "Results published"], ["cancelled", "Cancelled"]] },
      ]} />
      {!rows.length ? <EmptyRow>No exams.</EmptyRow> : (
        <div className="space-y-4">
          {[...groups.entries()].map(([day, list]) => (
            <Card key={day} className="overflow-x-auto"><div className="border-b border-ink-100 bg-surface px-3 py-2 font-semibold">{day}</div>
              <table className={tableClass}><tbody className="divide-y divide-ink-100">{list.map((e) => (
                <tr key={e.id}><td className={tdClass}><Link href={`/exams/${e.id}`} className="font-semibold text-brand-700 hover:underline">{e.title}</Link><div className="text-ink-600">{bm.get(e.batch_id)}</div></td>
                  <td className={tdClass}>{formatDateTime(e.starts_at)}</td><td className={tdClass}>{e.duration_minutes} min · {e.question_count} Q</td>
                  <td className={tdClass}><Badge tone={e.state === "live" ? "red" : e.state === "results_published" ? "green" : e.state === "draft" ? "gray" : "amber"}>{EXAM_STATE_LABEL[e.state]}</Badge></td></tr>))}</tbody></table></Card>
          ))}
        </div>
      )}
    </div>
  );
}
