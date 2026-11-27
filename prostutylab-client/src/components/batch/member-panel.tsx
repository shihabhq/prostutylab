"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bn } from "@/i18n/bn";
import { Badge, Card, Skeleton } from "@/components/ui/primitives";
import { LinkButton, buttonStyles } from "@/components/ui/button";
import { Countdown } from "@/components/countdown";
import { StartButton } from "@/components/purchase/start-button";
import { BuyButton } from "@/components/purchase/buy-button";
import { WaitlistButton } from "@/components/waitlist-button";
import type { PricingContext } from "@/components/purchase/pricing-modal";
import { formatDateTime, formatDuration, formatNumber, formatPrice, toBn } from "@/shared/format";
import { cn } from "@/lib/cn";

export interface PanelExam {
  id: string; slug: string; title: string; starts_at: string; ends_at: string; duration_minutes: number;
  state: string; results_published_at: string | null; available_as_practice_after_results: boolean;
}
export interface PanelSet { id: string; title: string; access: string; status: string; count: number; duration_minutes: number | null }
type AttemptInfo = { exam_id: string; attempt_id: string; status: string; score: number | null; total_marks: number | null; rank: number | null };
type Announcement = { id: string; title: string; body: string | null; link: string | null };

type Props = {
  batch: { id: string; slug: string; title: string; price: number; status: string; enrollmentOpen: boolean; compareAt: number | null };
  exams: PanelExam[]; sets: PanelSet[]; pricing: PricingContext;
};

export function MemberPanel({ batch, exams, sets, pricing }: Props) {
  const [phase, setPhase] = useState<"loading" | "guest" | "nonmember" | "member">("loading");
  const [community, setCommunity] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Record<string, AttemptInfo>>({});
  const [news, setNews] = useState<Announcement[]>([]);
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => { clearTimeout(t0); clearInterval(id); };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const sb = createClient();
      const { data } = await sb.auth.getSession();
      if (!alive) return;
      if (!data.session) { setPhase("guest"); return; }
      const { data: info } = await sb.rpc("get_batch_member_info", { p_batch_id: batch.id });
      const member = (info as { member?: boolean } | null)?.member;
      if (!alive) return;
      if (!member) { setPhase("nonmember"); return; }
      setCommunity((info as { whatsapp_community_url?: string | null }).whatsapp_community_url ?? null);
      const [{ data: att }, { data: ann }] = await Promise.all([
        sb.rpc("get_my_exam_attempts", { p_batch_id: batch.id }),
        sb.from("announcements").select("id,title,body,link").eq("batch_id", batch.id).order("starts_at", { ascending: false }).limit(5),
      ]);
      if (!alive) return;
      setAttempts(Object.fromEntries(((att ?? []) as unknown as AttemptInfo[]).map((a) => [a.exam_id, a])));
      setNews((ann ?? []) as Announcement[]);
      setPhase("member");
    })();
    return () => { alive = false; };
  }, [batch.id]);

  const next = useMemo(() => {
    if (!now) return null;
    return exams.filter((e) => e.state === "live" || e.state === "scheduled")
      .filter((e) => new Date(e.ends_at).getTime() > now && !attempts[e.id])
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0] ?? null;
  }, [exams, attempts, now]);

  if (phase === "loading") return <Card className="p-5" aria-busy><Skeleton className="h-6 w-1/3" /><Skeleton className="mt-3 h-10 w-full" /></Card>;

  if (phase !== "member") return <PurchaseCta batch={batch} pricing={pricing} loggedIn={phase === "nonmember"} />;

  const past = exams.filter((e) => e.state === "ended" || e.state === "results_published" || !!attempts[e.id]);
  const openNow = next && new Date(next.starts_at).getTime() <= now;

  return (
    <section aria-labelledby="member-h" className="space-y-5 rounded-card border border-brand-200 bg-brand-50/70 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="member-h" className="text-2xl">{bn.batch.memberArea}</h2>
        {community ? (
          <a href={community} target="_blank" rel="noopener noreferrer" className={buttonStyles({ variant: "whatsapp" })}>
            <MessageCircle className="size-5" aria-hidden />{bn.batch.joinWhatsapp}
          </a>
        ) : null}
      </div>

      {news.length ? (
        <div className="space-y-2" aria-label={bn.batch.announcements}>
          {news.map((n) => (
            <div key={n.id} className="rounded-xl border border-accent-400/60 bg-amber-50 p-3">
              <p className="font-semibold">{n.title}</p>{n.body ? <p className="text-ink-600">{n.body}</p> : null}
              {n.link ? <a className="text-brand-700 underline" href={n.link}>বিস্তারিত</a> : null}
            </div>
          ))}
        </div>
      ) : null}

      {next ? (
        <Card className="space-y-3 p-4">
          <p className="text-sm font-semibold text-accent-700">{bn.batch.nextExam}</p>
          <p className="font-heading text-xl font-semibold">{next.title}</p>
          <p className="text-ink-600">{formatDateTime(next.starts_at)} · {formatDuration(next.duration_minutes)}</p>
          {openNow ? (
            <div className="flex flex-wrap items-center gap-3">
              <StartButton kind="exam" id={next.id} label={bn.batch.startExam} size="lg" />
              <Link href={`/batches/${batch.slug}/exams/${next.slug}`} className="font-semibold text-brand-700 hover:underline">{bn.batch.instructions}</Link>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-ink-600">{bn.batch.examStartsIn}</p>
              <Countdown target={next.starts_at} />
              <div><Link href={`/batches/${batch.slug}/exams/${next.slug}`} className="font-semibold text-brand-700 hover:underline">পরীক্ষার বিস্তারিত →</Link></div>
            </div>
          )}
        </Card>
      ) : null}

      {sets.length ? (
        <div>
          <h3 className="mb-2 text-lg">{bn.batch.practiceSets}</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {sets.filter((s) => s.status === "published").map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3">
                <div className="min-w-0">
                  <p className="font-semibold leading-snug">{s.title}</p>
                  <p className="text-sm text-ink-600">{s.count ? `${formatNumber(s.count)}টি প্রশ্ন` : ""}{s.duration_minutes ? ` · ${formatDuration(s.duration_minutes)}` : ""}</p>
                </div>
                <StartButton kind="practice" id={s.id} label="শুরু" size="sm" />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {past.length ? (
        <div>
          <h3 className="mb-2 text-lg">{bn.batch.pastExams}</h3>
          <ul className="space-y-2">
            {past.map((e) => {
              const a = attempts[e.id];
              const published = !!e.results_published_at;
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3">
                  <div className="min-w-0">
                    <Link href={`/batches/${batch.slug}/exams/${e.slug}`} className="font-semibold hover:text-brand-700">{e.title}</Link>
                    <p className="text-sm text-ink-600">{formatDateTime(e.starts_at)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {a && published ? (
                      <>
                        <Badge tone="green">স্কোর {toBn(a.score ?? 0)}/{toBn(a.total_marks ?? 0)}</Badge>
                        {a.rank ? <Badge tone="amber"><Trophy className="size-3.5" aria-hidden />র‍্যাঙ্ক {toBn(a.rank)}</Badge> : null}
                        <LinkButton href={`/dashboard/results/${a.attempt_id}`} size="sm" variant="outline">{bn.batch.viewResult}</LinkButton>
                      </>
                    ) : a && a.status === "in_progress" ? (
                      <LinkButton href={`/attempt/${a.attempt_id}`} size="sm">{bn.batch.resume}</LinkButton>
                    ) : a ? (
                      <Badge tone="amber">{bn.status.awaitingResults}</Badge>
                    ) : published ? (
                      <Badge>তুমি অংশ নাওনি</Badge>
                    ) : null}
                    {published && e.available_as_practice_after_results ? (
                      <StartButton kind="exam-practice" id={e.id} label={bn.batch.practiceAgain} size="sm" variant="secondary" />
                    ) : null}
                    {published ? <Link href={`/batches/${batch.slug}/exams/${e.slug}/merit-list`} className="text-sm font-semibold text-brand-700 hover:underline">{bn.batch.meritList}</Link> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <Link href={`/batches/${batch.slug}/leaderboard`} className={cn(buttonStyles({ variant: "outline" }))}><Trophy className="size-4" aria-hidden />{bn.batch.leaderboard}</Link>
    </section>
  );
}

function PurchaseCta({ batch, pricing, loggedIn }: { batch: Props["batch"]; pricing: PricingContext; loggedIn: boolean }) {
  if (batch.status === "coming_soon") {
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3 border-accent-400/50 bg-amber-50 p-5">
        <div><Badge tone="amber">{bn.status.comingSoon}</Badge><p className="mt-1 text-ink-600">{bn.batch.notStarted}</p></div>
        <WaitlistButton targetType="batch" targetId={batch.id} variant="primary" />
      </Card>
    );
  }
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 border-brand-200 bg-brand-50/70 p-5">
      <div>
        <p className="font-heading text-3xl font-bold text-brand-800">
          {formatPrice(batch.price)}
          {batch.compareAt && batch.compareAt > batch.price ? <span className="ml-2 text-base font-normal text-ink-600 line-through">{formatPrice(batch.compareAt)}</span> : null}
        </p>
        <p className="text-sm text-ink-600">{bn.pricing.paymentNote}</p>
      </div>
      {batch.enrollmentOpen ? (
        <div className="flex flex-wrap items-center gap-2">
          <BuyButton ctx={pricing} label={bn.batch.enroll} size="lg" />
          {!loggedIn ? <Link href={`/login?next=${encodeURIComponent(`/batches/${batch.slug}`)}`} className="font-semibold text-brand-700 hover:underline">{bn.common.login}</Link> : null}
        </div>
      ) : <Badge>{bn.batch.enrollmentClosed}</Badge>}
    </Card>
  );
}
