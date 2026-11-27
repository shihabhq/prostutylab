"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { bn } from "@/i18n/bn";
import { Badge, Card, Skeleton } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { Countdown } from "@/components/countdown";
import { StartButton } from "@/components/purchase/start-button";
import { BuyButton } from "@/components/purchase/buy-button";
import type { PricingContext } from "@/components/purchase/pricing-modal";
import { toBn } from "@/shared/format";

type Attempt = { exam_id: string; attempt_id: string; status: string; score: number | null; total_marks: number | null; rank: number | null };
type Props = {
  batch: { id: string; slug: string };
  exam: { id: string; slug: string; startsAt: string; endsAt: string; state: string; allowLate: boolean; published: boolean; practiceAfter: boolean };
  pricing: PricingContext;
};

export function ExamLobby({ batch, exam, pricing }: Props) {
  const [phase, setPhase] = useState<"loading" | "guest" | "nonmember" | "member">("loading");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 10000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const sb = createClient();
      const { data } = await sb.auth.getSession();
      if (!alive) return;
      if (!data.session) { setPhase("guest"); return; }
      const { data: info } = await sb.rpc("get_batch_member_info", { p_batch_id: batch.id });
      if (!(info as { member?: boolean } | null)?.member) { if (alive) setPhase("nonmember"); return; }
      const { data: att } = await sb.rpc("get_my_exam_attempts", { p_batch_id: batch.id });
      if (!alive) return;
      setAttempt(((att ?? []) as unknown as Attempt[]).find((a) => a.exam_id === exam.id) ?? null);
      setPhase("member");
    })();
    return () => { alive = false; };
  }, [batch.id, exam.id]);

  if (phase === "loading") return <Card className="p-5" aria-busy><Skeleton className="h-6 w-1/2" /><Skeleton className="mt-3 h-10 w-40" /></Card>;

  if (phase === "guest") {
    return (
      <Card className="space-y-3 p-5">
        <p className="text-ink-600">পরীক্ষা দিতে লগইন করো এবং ব্যাচে ভর্তি হও।</p>
        <LinkButton href={`/login?next=${encodeURIComponent(`/batches/${batch.slug}/exams/${exam.slug}`)}`}>{bn.common.login}</LinkButton>
      </Card>
    );
  }
  if (phase === "nonmember") {
    return (
      <Card className="space-y-3 p-5">
        <p className="text-ink-600">এই পরীক্ষা দিতে ব্যাচে ভর্তি হতে হবে।</p>
        <BuyButton ctx={pricing} label={bn.batch.enroll} />
        <Link href={`/batches/${batch.slug}`} className="block font-semibold text-brand-700 hover:underline">ব্যাচের পাতা দেখো →</Link>
      </Card>
    );
  }

  const started = now >= new Date(exam.startsAt).getTime();
  const ended = now >= new Date(exam.endsAt).getTime();
  return (
    <Card className="space-y-3 border-brand-200 bg-brand-50/70 p-5">
      <h2 className="text-xl">{bn.batch.lobby}</h2>
      {exam.published ? (
        attempt ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">স্কোর {toBn(attempt.score ?? 0)}/{toBn(attempt.total_marks ?? 0)}</Badge>
            {attempt.rank ? <Badge tone="amber">র‍্যাঙ্ক {toBn(attempt.rank)}</Badge> : null}
            <LinkButton href={`/dashboard/results/${attempt.attempt_id}`} variant="primary">{bn.batch.viewResult}</LinkButton>
          </div>
        ) : <p className="text-ink-600">তুমি এই পরীক্ষায় অংশ নাওনি।</p>
      ) : attempt?.status === "in_progress" ? (
        <LinkButton href={`/attempt/${attempt.attempt_id}`} size="lg">{bn.batch.resume}</LinkButton>
      ) : attempt ? (
        <><Badge tone="amber">{bn.status.awaitingResults}</Badge><p className="text-ink-600">{bn.batch.resultAwaiting}</p></>
      ) : ended ? (
        <p className="text-ink-600">{bn.batch.windowClosed}</p>
      ) : started ? (
        <StartButton kind="exam" id={exam.id} label={bn.batch.startExam} size="lg" pricing={pricing} />
      ) : (
        <div className="space-y-2"><p className="text-sm text-ink-600">{bn.batch.examStartsIn}</p><Countdown target={exam.startsAt} /></div>
      )}
      {exam.published && exam.practiceAfter ? (
        <StartButton kind="exam-practice" id={exam.id} label={bn.batch.practiceAgain} variant="secondary" />
      ) : null}
    </Card>
  );
}
