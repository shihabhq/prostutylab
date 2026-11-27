import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { FilterBar } from "@/components/filters";
import { ActionButton } from "@/components/ui/client";
import { deleteEmailAction, retryEmailAction } from "@/app/actions/ops";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "Email outbox" };

export default async function OutboxPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const status = (await searchParams).status;
  let q = supabase.from("email_outbox").select("id,to_email,template,status,attempts,last_error,send_after,sent_at,created_at").order("created_at", { ascending: false }).limit(100);
  if (status) q = q.eq("status", status as "queued");
  const [{ data }, { data: counts }] = await Promise.all([q, supabase.from("email_outbox").select("status")]);
  const c = (counts ?? []).reduce<Record<string, number>>((a, r) => ({ ...a, [r.status]: (a[r.status] ?? 0) + 1 }), {});
  return (
    <div className="space-y-4">
      <PageHeader title="Email outbox" sub={`Queued ${c.queued ?? 0} · sent ${c.sent ?? 0} · failed ${c.failed ?? 0}. The sender runs from the public site's /api/cron/email job.`} />
      <FilterBar fields={[{ name: "status", label: "Status", type: "select", options: [["", "All"], ["queued", "Queued"], ["sending", "Sending"], ["sent", "Sent"], ["failed", "Failed"]] }]} />
      {!(data ?? []).length ? <EmptyRow>No emails.</EmptyRow> : (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>To</th><th className={thClass}>Template</th><th className={thClass}>Status</th><th className={thClass}>Attempts</th><th className={thClass}>When</th><th className={thClass}>Error</th><th className={thClass} /></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {(data ?? []).map((m) => (
                <tr key={m.id}>
                  <td className={tdClass}>{m.to_email}</td><td className={tdClass}>{m.template}</td>
                  <td className={tdClass}><Badge tone={m.status === "sent" ? "green" : m.status === "failed" ? "red" : "amber"}>{m.status}</Badge></td>
                  <td className={tdClass}>{m.attempts}</td><td className={tdClass}>{formatDateTime(m.sent_at ?? m.send_after)}</td><td className={`${tdClass} max-w-xs text-danger-600`}>{m.last_error}</td>
                  <td className={tdClass}>
                    <div className="flex gap-1">
                      {m.status !== "sent" ? <ActionButton size="xs" variant="outline" label="Retry" action={retryEmailAction.bind(null, m.id)} /> : null}
                      <ActionButton size="xs" variant="ghost" label="Delete" confirm="Delete this email?" action={deleteEmailAction.bind(null, m.id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
