import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { FilterBar, Pager } from "@/components/filters";
import { formatDate } from "@/shared/format";

export const metadata = { title: "Users" };
const SIZE = 40;
type Row = { id: string; email: string; full_name: string | null; phone: string | null; institution: string | null; role: string; created_at: string; has_sub: boolean; enrolled_count: number; total: number };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string; sub?: string; batch?: string; page?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ data }, { data: batches }] = await Promise.all([
    supabase.rpc("admin_list_users", {
      p_q: sp.q as string, p_role: sp.role as string, p_has_sub: (sp.sub === "yes" ? true : sp.sub === "no" ? false : null) as boolean,
      p_batch: (sp.batch || null) as string, p_limit: SIZE, p_offset: (page - 1) * SIZE,
    }),
    supabase.from("batches").select("id,title_bn").order("created_at", { ascending: false }),
  ]);
  const rows = (data ?? []) as unknown as Row[];
  return (
    <div>
      <PageHeader title="Users" />
      <FilterBar fields={[
        { name: "q", label: "Search", type: "text", placeholder: "Name, email, phone, institution" },
        { name: "role", label: "Role", type: "select", options: [["", "All"], ["student", "Student"], ["moderator", "Moderator"], ["admin", "Admin"], ["super_admin", "Super admin"]] },
        { name: "sub", label: "Subscription", type: "select", options: [["", "Any"], ["yes", "Active"], ["no", "None"]] },
        { name: "batch", label: "Enrolled in", type: "select", options: [["", "Any batch"], ...((batches ?? []).map((b) => [b.id, b.title_bn]) as [string, string][])] },
      ]} />
      {rows.length === 0 ? <EmptyRow>No users match.</EmptyRow> : (
        <>
          <Card className="overflow-x-auto">
            <table className={tableClass}>
              <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Name</th><th className={thClass}>Email</th><th className={thClass}>Phone</th><th className={thClass}>Institution</th><th className={thClass}>Access</th><th className={thClass}>Role</th><th className={thClass}>Joined</th></tr></thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td className={tdClass}><Link href={`/users/${u.id}`} className="font-semibold text-brand-700 hover:underline">{u.full_name || "—"}</Link></td>
                    <td className={tdClass}>{u.email}</td><td className={tdClass}>{u.phone}</td><td className={tdClass}>{u.institution}</td>
                    <td className={tdClass}>{u.has_sub ? <Badge tone="green">Subscriber</Badge> : null} {u.enrolled_count ? <Badge tone="blue">{u.enrolled_count} batch{u.enrolled_count > 1 ? "es" : ""}</Badge> : null}</td>
                    <td className={tdClass}>{u.role !== "student" ? <Badge tone="amber">{u.role}</Badge> : "student"}</td>
                    <td className={tdClass}>{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pager total={Number(rows[0]?.total ?? 0)} page={page} size={SIZE} basePath="/users" params={{ q: sp.q, role: sp.role, sub: sp.sub, batch: sp.batch }} />
        </>
      )}
    </div>
  );
}
