import Link from "next/link";
import { bn } from "@/i18n/bn";
import { requireUser, getProfile } from "@/lib/session";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";
import { Notifications } from "@/components/dashboard/notifications";
import { Countdown } from "@/components/countdown";
import { formatDateTime, formatDaysLeft, formatNumber, formatPercent, formatDate, toBn } from "@/shared/format";
import type { ExamWithState, PublicBatch } from "@/lib/types";

type AttemptRow = { id: string; mode: string; title: string; status: string; submitted_at: string | null; published: boolean; score: number | null; total_marks: number | null; rank: number | null; total: number; correct: number | null };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ reset?: string; welcome?: string }> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const profile = await getProfile();
  const nowIso = new Date().toISOString();

  const [subs, enrolls, notifs, attemptsRes, weakRes] = await Promise.all([
    supabase.from("subscriptions").select("id,status,starts_at,ends_at").eq("user_id", user.id).eq("status", "active").gte("ends_at", nowIso).order("ends_at", { ascending: false }),
    supabase.from("enrollments").select("id,batch_id,expires_at,status").eq("user_id", user.id).eq("status", "active"),
    supabase.from("notifications").select("id,title,body,link,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(8),
    supabase.rpc("get_my_attempts", { p_limit: 6 }),
    supabase.rpc("get_my_topic_weakness", { p_limit: 5 }),
  ]);
  const activeSub = (subs.data ?? []).find((s) => new Date(s.starts_at) <= new Date());
  const memberBatchIds = (enrolls.data ?? []).filter((e) => !e.expires_at || e.expires_at > nowIso).map((e) => e.batch_id);

  let batches: PublicBatch[] = [];
  if (activeSub) {
    batches = ((await supabase.from("public_batches").select("*").eq("status", "published").order("sort_order")).data ?? []) as unknown as PublicBatch[];
  } else if (memberBatchIds.length) {
    batches = ((await supabase.from("public_batches").select("*").in("id", memberBatchIds)).data ?? []) as unknown as PublicBatch[];
  }
  const nextExams = batches.length
    ? (((await supabase.from("exams_with_state").select("*").in("batch_id", batches.map((b) => b.id)).in("status", ["scheduled", "live"]).gte("ends_at", nowIso).order("starts_at").limit(4)).data ?? []) as unknown as ExamWithState[])
    : [];
  const batchBySlug = new Map(batches.map((b) => [b.id, b]));
  const attempts = (attemptsRes.data ?? []) as unknown as AttemptRow[];
  const weak = (weakRes.data ?? []) as { topic_id: string; attempted: number; correct: number; topic_name: string; chapter_slug: string; subject_slug: string; topic_slug: string }[];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl">{bn.dashboard.hello(profile?.display_name || profile?.full_name || "শিক্ষার্থী")}</h1>
        {sp.welcome ? <p className="mt-2 rounded-lg bg-brand-50 p-3 text-brand-800" role="status">ইমেইল কনফার্ম হয়েছে। ProstutyLab-এ স্বাগতম!</p> : null}
        {sp.reset ? <p className="mt-2 rounded-lg bg-brand-50 p-3 text-brand-800" role="status">{bn.auth.resetDone}</p> : null}
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-2 text-lg">{bn.dashboard.subscription}</h2>
          {activeSub ? (
            <div className="space-y-1"><Badge tone="green">{bn.dashboard.subActive}</Badge><p>মেয়াদ শেষ: <strong>{formatDate(activeSub.ends_at)}</strong></p><p className="text-brand-800">{formatDaysLeft(activeSub.ends_at)}</p></div>
          ) : (
            <div className="space-y-2"><p className="text-ink-600">{bn.dashboard.subNone}</p><LinkButton href="/pricing" size="sm" variant="outline">সাবস্ক্রিপশন দেখো</LinkButton></div>
          )}
        </Card>
        <Notifications initial={notifs.data ?? []} />
      </div>

      <section aria-labelledby="mb">
        <h2 id="mb" className="mb-3 text-2xl">{bn.dashboard.myBatches}</h2>
        {batches.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {batches.map((b) => (
              <li key={b.id}><Link href={`/batches/${b.slug}`} className="block rounded-card border border-ink-100 bg-white p-4 hover:shadow-lift"><p className="font-heading text-lg font-semibold">{b.title_bn}</p>{b.subtitle ? <p className="line-clamp-1 text-ink-600">{b.subtitle}</p> : null}</Link></li>
            ))}
          </ul>
        ) : <EmptyState title={bn.dashboard.noBatches} action={<LinkButton href="/batches">{bn.hero.ctaBatches}</LinkButton>} />}
      </section>

      {nextExams.length ? (
        <section aria-labelledby="ne">
          <h2 id="ne" className="mb-3 text-2xl">{bn.dashboard.nextExams}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {nextExams.map((e) => (
              <li key={e.id}>
                <Link href={`/batches/${batchBySlug.get(e.batch_id)?.slug}/exams/${e.slug}`} className="flex h-full flex-col gap-2 rounded-card border border-ink-100 bg-white p-4 hover:shadow-lift">
                  <Badge tone={e.state === "live" ? "live" : "amber"} className="self-start">{e.state === "live" ? bn.status.live : bn.status.scheduled}</Badge>
                  <p className="font-heading text-lg font-semibold">{e.title}</p>
                  <p className="text-sm text-ink-600">{formatDateTime(e.starts_at)}</p>
                  <Countdown target={e.starts_at} doneText="চলছে" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="rr">
          <div className="mb-3 flex items-center justify-between"><h2 id="rr" className="text-2xl">{bn.dashboard.recentResults}</h2><Link href="/dashboard/results" className="font-semibold text-brand-700 hover:underline">{bn.common.seeAll}</Link></div>
          {attempts.length ? (
            <ul className="space-y-2">
              {attempts.map((a) => (
                <li key={a.id}>
                  <Link href={a.status === "in_progress" ? `/attempt/${a.id}` : `/dashboard/results/${a.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3 hover:bg-brand-50">
                    <span className="min-w-0"><span className="block truncate font-semibold">{a.title}</span><span className="text-sm text-ink-600">{a.status === "in_progress" ? "চলমান — চালিয়ে যাও" : formatDateTime(a.submitted_at)}</span></span>
                    {a.status === "in_progress" ? <Badge tone="amber">চলমান</Badge> : a.published ? <Badge tone="green">{toBn(a.score ?? 0)}/{toBn(a.total_marks ?? 0)}</Badge> : <Badge>{bn.status.awaitingResults}</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState title={bn.result.empty} action={<LinkButton href="/quiz" size="sm">{bn.hero.ctaFree}</LinkButton>} />}
        </section>

        <section aria-labelledby="wt">
          <h2 id="wt" className="mb-3 text-2xl">{bn.dashboard.weakTopics}</h2>
          {weak.length ? (
            <ul className="space-y-2">
              {weak.map((w) => (
                <li key={w.topic_id}>
                  <Link href={`/quiz/${w.subject_slug}/${w.chapter_slug}/${w.topic_slug}`} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3 hover:bg-brand-50">
                    <span className="font-semibold">{w.topic_name}</span>
                    <span className="text-sm text-ink-600">{bn.dashboard.accuracy}: <strong className="text-danger-600">{formatPercent((w.correct / w.attempted) * 100, 0)}</strong> · {formatNumber(w.attempted)}টি</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Card className="p-4 text-ink-600">{bn.dashboard.weakTopicsHint}</Card>}
        </section>
      </div>
    </div>
  );
}
