// GENERATED FROM /shared. DO NOT EDIT HERE.
// Scoring helpers (mirror of the SQL grading; the database is authoritative).
export interface ScoreInput {
  correct: number;
  wrong: number;
  marksPerQuestion?: number;
  negativePerWrong?: number;
}

/** correct * marks - wrong * negative, never rounded to a negative-zero */
export function computeScore({ correct, wrong, marksPerQuestion = 1, negativePerWrong = 0 }: ScoreInput): number {
  const raw = correct * marksPerQuestion - wrong * negativePerWrong;
  return Math.round(raw * 10000) / 10000 || 0;
}

export function accuracy(correct: number, wrong: number): number | null {
  const answered = correct + wrong;
  return answered === 0 ? null : Math.round((correct / answered) * 1000) / 10;
}

export function percentage(score: number, total: number): number | null {
  return total > 0 ? Math.round((score / total) * 1000) / 10 : null;
}

/** Share of takers who scored strictly lower */
export function percentile(score: number, allScores: number[]): number | null {
  if (!allScores.length) return null;
  const lower = allScores.filter((s) => s < score).length;
  return Math.round((lower / allScores.length) * 1000) / 10;
}

export interface RankRow { id: string; score: number; timeTakenSeconds: number; submittedAt: string }
/** score desc, then time taken asc, then submitted_at asc. Ties share a rank. */
export function rankAttempts(rows: RankRow[]): Map<string, number> {
  const sorted = [...rows].sort(
    (a, b) => b.score - a.score || a.timeTakenSeconds - b.timeTakenSeconds || a.submittedAt.localeCompare(b.submittedAt),
  );
  const out = new Map<string, number>();
  let rank = 0;
  let prev: RankRow | null = null;
  sorted.forEach((r, i) => {
    if (!prev || r.score !== prev.score || r.timeTakenSeconds !== prev.timeTakenSeconds || r.submittedAt !== prev.submittedAt) rank = i + 1;
    out.set(r.id, rank);
    prev = r;
  });
  return out;
}
