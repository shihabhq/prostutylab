import Link from "next/link";
import { bn } from "@/i18n/bn";
import { requireUser } from "@/lib/session";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { formatDateTime, formatNumber, toBn } from "@/shared/format";

type Row = { id: string; mode: string; title: string; status: string; submitted_at: string | null; published: boolean; score: number | null; total_marks: number | null; correct: number | null; rank: number | null; total: number };
const MODE: Record<string, string> = { exam: "পরীক্ষা", practice: "অনুশীলন", custom: "কাস্টম" };

export default async function ResultsPage() {
  const { supabase } = await requireUser("/dashboard/results");
  const { data } = await supabase.rpc("get_my_attempts", { p_limit: 100 });
  const rows = (data ?? []) as unknown as Row[];
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">{bn.dashboard.results}</h1>
      {rows.length ? (
        <ul className="space-y-2">
          {rows.map((a) => (
            <li key={a.id}>
              <Link href={a.status === "in_progress" ? `/attempt/${a.id}` : `/dashboard/results/${a.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-4 hover:bg-brand-50">
                <span className="min-w-0"><span className="block font-semibold">{a.title}</span><span className="text-sm text-ink-600">{MODE[a.mode]} · {a.status === "in_progress" ? "চলমান" : formatDateTime(a.submitted_at)}</span></span>
                <span className="flex flex-wrap items-center gap-2">
                  {a.status === "in_progress" ? <Badge tone="amber">চালিয়ে যাও</Badge>
                    : a.published ? <><Badge tone="green">{toBn(a.score ?? 0)}/{toBn(a.total_marks ?? 0)}</Badge>{a.correct !== null ? <span className="text-sm text-ink-600">সঠিক {formatNumber(a.correct)}/{formatNumber(a.total)}</span> : null}{a.rank ? <Badge tone="amber">র‍্যাঙ্ক {formatNumber(a.rank)}</Badge> : null}</>
                    : <Badge>{bn.status.awaitingResults}</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <EmptyState title={bn.result.empty} action={<LinkButton href="/quiz">{bn.hero.ctaFree}</LinkButton>} />}
    </div>
  );
}
