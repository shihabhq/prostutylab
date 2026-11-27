import { requireStaff } from "@/lib/auth";
import { Card, EmptyRow, PageHeader, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { LeaderboardUsers, RecomputeButton, UnhideButton } from "@/components/ops/ops-parts";

export const metadata = { title: "Leaderboards" };
type L = { rank: number; display_name: string; institution: string | null; score: number; extra: number };

export default async function LeaderboardsPage() {
  const { supabase } = await requireStaff("admin");
  const [{ data: weekly }, { data: hidden }] = await Promise.all([
    supabase.rpc("get_leaderboard", { p_scope: "global_weekly", p_id: null as unknown as string, p_limit: 20 }),
    supabase.from("profiles").select("id,full_name,institution").eq("show_on_leaderboard", false).limit(100),
  ]);
  return (
    <div className="space-y-5">
      <PageHeader title="Leaderboards" sub="Exam and batch boards come from published results; the weekly board from practice accuracy." actions={<RecomputeButton />} />
      <Card className="overflow-x-auto">
        <div className="border-b border-ink-100 px-3 py-2 font-semibold">This week (practice accuracy, min 30 answers)</div>
        {(weekly ?? []).length ? (
          <table className={tableClass}>
            <thead className="bg-surface"><tr><th className={thClass}>#</th><th className={thClass}>Name</th><th className={thClass}>Institution</th><th className={thClass}>Accuracy</th><th className={thClass}>Answered</th></tr></thead>
            <tbody className="divide-y divide-ink-100">
              {((weekly ?? []) as unknown as L[]).map((r) => (
                <tr key={r.rank + r.display_name}><td className={tdClass}>{r.rank}</td><td className={tdClass}>{r.display_name}</td><td className={tdClass}>{r.institution ?? "—"}</td><td className={tdClass}>{r.score}%</td><td className={tdClass}>{r.extra}</td></tr>
              ))}
            </tbody>
          </table>
        ) : <div className="p-3"><EmptyRow>No qualifying students this week.</EmptyRow></div>}
      </Card>
      <LeaderboardUsers />
      <Card className="p-4">
        <h3 className="mb-2 text-lg">Hidden from public boards ({(hidden ?? []).length})</h3>
        {(hidden ?? []).length ? (
          <ul className="divide-y divide-ink-100">
            {(hidden ?? []).map((u) => <li key={u.id} className="flex items-center justify-between gap-2 py-2"><span>{u.full_name ?? u.id}<span className="text-ink-600"> {u.institution ?? ""}</span></span><UnhideButton id={u.id} /></li>)}
          </ul>
        ) : <p className="text-ink-600">Nobody is hidden. Students can also hide themselves from their profile.</p>}
      </Card>
    </div>
  );
}
