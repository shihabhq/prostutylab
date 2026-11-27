import { requireStaff } from "@/lib/auth";
import { Badge, Card, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { InviteForm, RoleSelect } from "@/components/ops/ops-parts";
import { formatDate } from "@/shared/format";

export const metadata = { title: "Admins" };

export default async function AdminsPage() {
  const { supabase, staff } = await requireStaff("super_admin");
  const { data } = await supabase.rpc("admin_list_users", { p_q: "" as string, p_role: "" as string, p_has_sub: null as unknown as boolean, p_batch: null as unknown as string, p_limit: 200, p_offset: 0 });
  const rows = ((data ?? []) as unknown as { id: string; email: string; full_name: string | null; role: string; created_at: string }[]).filter((u) => u.role !== "student");
  return (
    <div className="space-y-4">
      <PageHeader title="Admins" sub="Only super admins can add, promote or demote staff." />
      <InviteForm />
      <Card className="overflow-x-auto">
        <table className={tableClass}>
          <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Name</th><th className={thClass}>Email</th><th className={thClass}>Role</th><th className={thClass}>Since</th></tr></thead>
          <tbody className="divide-y divide-ink-100">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className={tdClass}>{u.full_name ?? "—"} {u.id === staff.id ? <Badge tone="blue">you</Badge> : null}</td>
                <td className={tdClass}>{u.email}</td>
                <td className={tdClass}><RoleSelect id={u.id} role={u.role} disabled={u.id === staff.id} /></td>
                <td className={tdClass}>{formatDate(u.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="text-sm text-ink-600">To promote an existing student, run <code className="rounded bg-ink-100 px-1">node scripts/make-admin.mjs &lt;email&gt; [role]</code> from the repo root.</p>
    </div>
  );
}
