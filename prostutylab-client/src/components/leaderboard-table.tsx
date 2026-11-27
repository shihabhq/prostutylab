import { bn } from "@/i18n/bn";
import { formatNumber, formatPercent, formatTaken, toBn } from "@/shared/format";
import type { LeaderRow } from "@/lib/types";
import { EmptyState } from "@/components/ui/primitives";

/** kind: exam = score + time, batch = total score, weekly = accuracy + answered */
export function LeaderboardTable({ rows, kind }: { rows: LeaderRow[]; kind: "exam" | "batch" | "weekly" }) {
  if (!rows.length) return <EmptyState title={bn.leaderboard.empty} />;
  return (
    <div className="overflow-x-auto rounded-card border border-ink-100 bg-white shadow-soft">
      <table className="w-full min-w-[480px] text-left">
        <caption className="sr-only">{bn.leaderboard.title}</caption>
        <thead className="bg-brand-50 text-sm text-ink-600">
          <tr>
            <th scope="col" className="px-4 py-3">{bn.leaderboard.rank}</th>
            <th scope="col" className="px-4 py-3">{bn.leaderboard.name}</th>
            <th scope="col" className="hidden px-4 py-3 sm:table-cell">{bn.leaderboard.institution}</th>
            <th scope="col" className="px-4 py-3 text-right">{kind === "weekly" ? bn.leaderboard.accuracy : bn.leaderboard.score}</th>
            <th scope="col" className="px-4 py-3 text-right">{kind === "weekly" ? bn.leaderboard.answered : kind === "exam" ? bn.result.time : bn.nav.batches}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.is_me ? "bg-amber-50" : i % 2 ? "bg-surface/60" : ""}>
              <td className="px-4 py-3 font-heading font-bold">{formatNumber(r.rank)}</td>
              <td className="px-4 py-3 font-semibold">{r.display_name}{r.is_me ? <span className="ml-2 rounded-full bg-accent-400 px-2 text-sm">{bn.leaderboard.you}</span> : null}</td>
              <td className="hidden px-4 py-3 text-ink-600 sm:table-cell">{r.institution ?? "—"}</td>
              <td className="px-4 py-3 text-right font-heading font-bold text-brand-800">{kind === "weekly" ? formatPercent(r.score) : toBn(r.score)}</td>
              <td className="px-4 py-3 text-right text-ink-600">{kind === "exam" ? formatTaken(r.extra) : r.extra === null ? "—" : kind === "batch" ? `${formatNumber(r.extra)}টি পরীক্ষা` : formatNumber(r.extra)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
