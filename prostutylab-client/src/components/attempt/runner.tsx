"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronLeft, ChevronRight, Flag, LayoutList, Square, Wifi, WifiOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bn } from "@/i18n/bn";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/primitives";
import { optionLabel } from "@/shared/constants";
import { formatClock, formatNumber } from "@/shared/format";
import { cn } from "@/lib/cn";

type Opt = { id: string; html: string; image_url: string | null };
type Q = { id: string; position: number; stem_html: string; options: Opt[]; selected_option_id: string | null; marked: boolean };
type Meta = { id: string; mode: string; title: string; deadline_at: string | null; now: string; total: number; negative: number };
type Ans = { opt: string | null; marked: boolean };
type Sync = "synced" | "syncing" | "offline";

const lsKey = (id: string) => `pl-attempt-${id}`;

export function Runner({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const sb = useMemo(() => createClient(), []);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [answers, setAnswers] = useState<Record<string, Ans>>({});
  const [idx, setIdx] = useState(0);
  const [list, setList] = useState(false);
  const [sync, setSync] = useState<Sync>("synced");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const offset = useRef(0);               // serverNow - clientNow (ms)
  const dirty = useRef<Set<string>>(new Set());
  const answersRef = useRef<Record<string, Ans>>({});
  const flushing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finished = useRef(false);
  const tabSwitches = useRef(0);

  const persist = useCallback(() => {
    try { localStorage.setItem(lsKey(attemptId), JSON.stringify({ answers: answersRef.current, dirty: [...dirty.current] })); } catch { /* storage full/private mode */ }
  }, [attemptId]);

  const goResults = useCallback(() => {
    finished.current = true;
    try { localStorage.removeItem(lsKey(attemptId)); } catch { /* ignore */ }
    router.replace(`/dashboard/results/${attemptId}`);
  }, [attemptId, router]);

  // ---- save queue ----
  const flush = useCallback(async () => {
    if (flushing.current) return;
    flushing.current = true;
    setSync("syncing");
    try {
      while (dirty.current.size) {
        const qid = dirty.current.values().next().value as string;
        const a = answersRef.current[qid];
        const { error } = await sb.rpc("save_answer", { p_attempt_id: attemptId, p_question_id: qid, p_option_id: (a?.opt ?? null) as string, p_marked: a?.marked ?? false });
        if (error) {
          if (/attempt_closed|deadline_passed/.test(error.message)) { dirty.current.clear(); persist(); goResults(); return; }
          if (/bad_|not_found/.test(error.message)) { dirty.current.delete(qid); continue; }
          setSync("offline");
          return; // network/server problem: keep queued, retry later
        }
        dirty.current.delete(qid);
        persist();
      }
      setSync("synced");
    } finally { flushing.current = false; }
  }, [attemptId, goResults, persist, sb]);

  const schedule = useCallback((delay = 350) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush(); }, delay);
  }, [flush]);

  useEffect(() => {
    const on = () => { void flush(); };
    const off = () => setSync("offline");
    window.addEventListener("online", on); window.addEventListener("offline", off);
    const retry = setInterval(() => { if (dirty.current.size) void flush(); }, 8000);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); clearInterval(retry); };
  }, [flush]);

  // ---- load ----
  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error } = await sb.rpc("get_attempt_questions", { p_attempt_id: attemptId });
      if (!alive) return;
      if (error) {
        if (error.message.includes("attempt_closed") || error.message.includes("not_found")) { goResults(); return; }
        setLoadError(bn.runner.loadFailed); return;
      }
      const d = data as unknown as { attempt: Meta; questions: Q[] };
      offset.current = new Date(d.attempt.now).getTime() - Date.now();
      let local: { answers?: Record<string, Ans>; dirty?: string[] } = {};
      try { local = JSON.parse(localStorage.getItem(lsKey(attemptId)) ?? "{}"); } catch { /* ignore */ }
      const merged: Record<string, Ans> = {};
      for (const q of d.questions) merged[q.id] = { opt: q.selected_option_id, marked: q.marked };
      for (const qid of local.dirty ?? []) {
        if (local.answers?.[qid] && merged[qid]) { merged[qid] = local.answers[qid]; dirty.current.add(qid); }
      }
      answersRef.current = merged;
      setAnswers(merged); setMeta(d.attempt); setQs(d.questions);
      if (dirty.current.size) void flush();
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId]);

  function setAnswer(qid: string, patch: Partial<Ans>) {
    const next = { ...(answersRef.current[qid] ?? { opt: null, marked: false }), ...patch };
    answersRef.current = { ...answersRef.current, [qid]: next };
    setAnswers(answersRef.current);
    dirty.current.add(qid);
    persist(); schedule();
  }

  // ---- submit ----
  const submit = useCallback(async () => {
    if (finished.current || submitting) return;
    setSubmitting(true);
    if (timer.current) clearTimeout(timer.current);
    for (let i = 0; i < 3 && (dirty.current.size || flushing.current); i++) { await flush(); await new Promise((r) => setTimeout(r, 400)); }
    const { error } = await sb.rpc("submit_attempt", { p_attempt_id: attemptId });
    if (error && !error.message.includes("not_found")) { setSubmitting(false); setLoadError(bn.common.error); return; }
    goResults();
  }, [attemptId, flush, goResults, sb, submitting]);

  // ---- countdown ----
  useEffect(() => {
    if (!meta?.deadline_at) return;
    const deadline = new Date(meta.deadline_at).getTime();
    const tick = () => {
      const left = Math.floor((deadline - (Date.now() + offset.current)) / 1000);
      setRemaining(left);
      if (left <= 0 && !finished.current) void submit();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [meta, submit]);

  // ---- tab switches (informational) ----
  useEffect(() => {
    const h = () => {
      if (document.visibilityState === "hidden") {
        tabSwitches.current += 1;
        void sb.rpc("record_tab_switch", { p_attempt_id: attemptId, p_count: tabSwitches.current });
      }
    };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, [attemptId, sb]);

  // ---- swipe ----
  const touch = useRef<number | null>(null);

  if (loadError && !meta) {
    return <div className="mx-auto max-w-md p-8 text-center"><p className="mb-4 text-danger-600">{loadError}</p><Button onClick={() => location.reload()}>{bn.common.retry}</Button></div>;
  }
  if (!meta) return <div className="mx-auto max-w-2xl space-y-3 p-6" aria-busy><Skeleton className="h-8 w-1/2" /><Skeleton className="h-40 w-full" /><Skeleton className="h-12 w-full" /></div>;

  const answered = qs.filter((q) => answers[q.id]?.opt).length;
  const markedCount = qs.filter((q) => answers[q.id]?.marked).length;
  const q = qs[idx];
  const timeTone = remaining === null ? "" : remaining <= 60 ? "bg-danger-600 text-white" : remaining <= 300 ? "bg-accent-400 text-ink-900" : "bg-brand-100 text-brand-900";

  const questionBlock = (item: Q, i: number) => {
    const a = answers[item.id];
    return (
      <article key={item.id} id={`q-${i}`} className="rounded-card border border-ink-100 bg-white p-4 shadow-soft sm:p-5" aria-label={`${bn.runner.question} ${formatNumber(i + 1)}`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-brand-100 px-3 py-0.5 font-semibold text-brand-900">{bn.runner.question} {formatNumber(i + 1)}</span>
          <button type="button" onClick={() => setAnswer(item.id, { marked: !a?.marked })} aria-pressed={!!a?.marked}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold", a?.marked ? "bg-accent-400 text-ink-900" : "text-ink-600 hover:bg-ink-100")}>
            <Flag className="size-4" aria-hidden />{a?.marked ? bn.runner.unmark : bn.runner.markReview}
          </button>
        </div>
        <div className="rich no-select text-lg" dangerouslySetInnerHTML={{ __html: item.stem_html }} />
        <div role="radiogroup" aria-label="অপশন" className="mt-4 space-y-2.5">
          {item.options.map((o, oi) => {
            const sel = a?.opt === o.id;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={sel} onClick={() => setAnswer(item.id, { opt: o.id })}
                className={cn("flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left transition-colors", sel ? "border-brand-600 bg-brand-50" : "border-ink-100 bg-white hover:border-brand-200")}>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-full font-semibold", sel ? "bg-brand-700 text-white" : "bg-ink-100")}>{optionLabel(oi)}</span>
                <span className="no-select min-w-0 flex-1">
                  <span className="rich" dangerouslySetInnerHTML={{ __html: o.html }} />
                  {o.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={o.image_url} alt="" className="mt-2 max-h-48 rounded-lg" /> : null}
                </span>
              </button>
            );
          })}
        </div>
        {a?.opt ? <button type="button" onClick={() => setAnswer(item.id, { opt: null })} className="mt-3 text-sm font-semibold text-ink-600 underline">{bn.runner.clear}</button> : null}
      </article>
    );
  };

  const palette = (
    <nav aria-label={bn.runner.palette}>
      <ul className="grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
        {qs.map((item, i) => {
          const a = answers[item.id];
          return (
            <li key={item.id}>
              <button type="button" onClick={() => { setIdx(i); if (list) document.getElementById(`q-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                aria-label={`${bn.runner.question} ${formatNumber(i + 1)}${a?.opt ? " — " + bn.runner.legendAnswered : ""}${a?.marked ? " — " + bn.runner.legendMarked : ""}`}
                aria-current={i === idx && !list ? "true" : undefined}
                className={cn("relative grid h-10 w-full place-items-center rounded-lg border-2 font-semibold",
                  a?.opt ? "border-brand-600 bg-brand-600 text-white" : "border-ink-300 bg-white",
                  i === idx && !list && "ring-2 ring-accent-400 ring-offset-1")}>
                {formatNumber(i + 1)}
                {a?.marked ? <span className="absolute -right-1 -top-1 size-3 rounded-full bg-accent-400 ring-2 ring-white" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600">
        <div className="flex items-center gap-1.5"><span className="size-3 rounded bg-brand-600" /><dt className="sr-only">উত্তর</dt><dd>{bn.runner.legendAnswered}</dd></div>
        <div className="flex items-center gap-1.5"><span className="size-3 rounded border border-ink-300 bg-white" /><dd>{bn.runner.legendSkipped}</dd></div>
        <div className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-accent-400" /><dd>{bn.runner.legendMarked}</dd></div>
      </dl>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-surface pb-24">
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate font-heading text-base font-bold sm:text-lg">{meta.title}</h1>
            <p className="flex items-center gap-2 text-sm text-ink-600">
              <span>{bn.runner.answered}: {formatNumber(answered)}{bn.runner.of}{formatNumber(qs.length)}</span>
              <span className="inline-flex items-center gap-1" role="status" aria-live="polite">
                {sync === "offline" ? <WifiOff className="size-4 text-danger-600" aria-hidden /> : <Wifi className="size-4 text-brand-600" aria-hidden />}
                {sync === "syncing" ? bn.runner.syncing : sync === "offline" ? bn.runner.offline : bn.runner.synced}
              </span>
            </p>
          </div>
          {remaining !== null ? (
            <div className={cn("rounded-xl px-3 py-1.5 font-heading text-xl font-bold tabular-nums", timeTone)} role="timer" aria-label="বাকি সময়">{formatClock(remaining)}</div>
          ) : null}
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-5 px-3 py-4 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0 space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={() => setList((v) => !v)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink-300 bg-white px-3 text-sm font-semibold hover:bg-brand-50">
              {list ? <Square className="size-4" aria-hidden /> : <LayoutList className="size-4" aria-hidden />}{list ? bn.runner.cardMode : bn.runner.listMode}
            </button>
          </div>
          {list ? (
            <div className="space-y-4">{qs.map((item, i) => questionBlock(item, i))}</div>
          ) : q ? (
            <div onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                if (touch.current === null) return;
                const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
                if (Math.abs(dx) > 70) setIdx((i) => Math.min(qs.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
              }}>
              {questionBlock(q, idx)}
              <div className="mt-4 flex items-center justify-between gap-3">
                <Button variant="outline" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}><ChevronLeft className="size-5" aria-hidden />{bn.common.prev}</Button>
                {idx < qs.length - 1
                  ? <Button onClick={() => setIdx((i) => Math.min(qs.length - 1, i + 1))}>{bn.common.next}<ChevronRight className="size-5" aria-hidden /></Button>
                  : <Button variant="accent" onClick={() => setConfirm(true)}><CheckCircle2 className="size-5" aria-hidden />{bn.runner.submit}</Button>}
              </div>
            </div>
          ) : null}
          <div className="lg:hidden"><h2 className="mb-2 font-heading text-lg">{bn.runner.palette}</h2>{palette}</div>
        </div>
        <aside className="hidden lg:block"><div className="sticky top-24 rounded-card border border-ink-100 bg-white p-4 shadow-soft"><h2 className="mb-3 font-heading text-lg">{bn.runner.palette}</h2>{palette}</div></aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 sm:px-3">
          <p className="text-sm text-ink-600">{bn.runner.confirmUnanswered}: {formatNumber(qs.length - answered)}</p>
          <Button variant="accent" size="md" onClick={() => setConfirm(true)} disabled={submitting}>{submitting ? bn.runner.submitting : bn.runner.submit}</Button>
        </div>
      </div>

      <Dialog open={confirm} onClose={() => setConfirm(false)} title={bn.runner.confirmTitle}>
        <dl className="mb-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-brand-50 p-3"><dd className="font-heading text-2xl font-bold text-brand-800">{formatNumber(answered)}</dd><dt className="text-sm">{bn.runner.confirmAnswered}</dt></div>
          <div className="rounded-xl bg-ink-100 p-3"><dd className="font-heading text-2xl font-bold">{formatNumber(qs.length - answered)}</dd><dt className="text-sm">{bn.runner.confirmUnanswered}</dt></div>
          <div className="rounded-xl bg-amber-50 p-3"><dd className="font-heading text-2xl font-bold text-accent-700">{formatNumber(markedCount)}</dd><dt className="text-sm">{bn.runner.confirmMarked}</dt></div>
        </dl>
        {loadError ? <p role="alert" className="mb-3 text-danger-600">{loadError}</p> : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirm(false)}>{bn.runner.confirmBack}</Button>
          <Button variant="accent" onClick={submit} disabled={submitting}>{submitting ? bn.runner.submitting : bn.runner.confirmYes}</Button>
        </div>
      </Dialog>
    </div>
  );
}
