import { requireStaff } from "@/lib/auth";
import { Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { FilterBar, Pager } from "@/components/filters";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "Audit log" };
const SIZE = 50;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string; page?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  let q = supabase.from("audit_log").select("id,action,entity_type,entity_id,before,after,created_at,profiles(full_name)", { count: "exact" }).order("created_at", { ascending: false });
  if (sp.type) q = q.eq("entity_type", sp.type);
  if (sp.q) q = q.ilike("action", `%${sp.q.replace(/[%_\\]/g, (c) => "\\" + c)}%`);
  const { data, count } = await q.range((page - 1) * SIZE, page * SIZE - 1);
  const { data: types } = await supabase.from("audit_log").select("entity_type").limit(1000);
  const typeList = [...new Set((types ?? []).map((t) => t.entity_type).filter(Boolean))] as string[];
  return (
    <div>
      <PageHeader title="Audit log" sub="Every sensitive admin action: grants, payments, roles, publishing, regrades, deletes and settings." />
      <FilterBar fields={[{ name: "q", label: "Action contains", type: "text" }, { name: "type", label: "Entity", type: "select", options: [["", "All"], ...typeList.map((t) => [t, t] as [string, string])] }]} />
      {!(data ?? []).length ? <EmptyRow>No entries.</EmptyRow> : (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>When</th><th className={thClass}>Who</th><th className={thClass}>Action</th><th className={thClass}>Entity</th><th className={thClass}>Details</th></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {(data ?? []).map((a) => (
                <tr key={a.id}>
                  <td className={`${tdClass} whitespace-nowrap`}>{formatDateTime(a.created_at)}</td>
                  <td className={tdClass}>{(a.profiles as unknown as { full_name: string } | null)?.full_name ?? "system"}</td>
                  <td className={`${tdClass} font-mono`}>{a.action}</td>
                  <td className={tdClass}>{a.entity_type}<div className="max-w-40 truncate font-mono text-xs text-ink-600">{a.entity_id}</div></td>
                  <td className={`${tdClass} max-w-sm`}><code className="line-clamp-2 break-all text-xs text-ink-600">{JSON.stringify(a.after ?? a.before ?? {})}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Pager total={count ?? 0} page={page} size={SIZE} basePath="/audit" params={{ q: sp.q, type: sp.type }} />
    </div>
  );
}
