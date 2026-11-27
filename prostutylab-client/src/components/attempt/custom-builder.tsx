"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, Field, inputClass } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { bn } from "@/i18n/bn";
import { rpcErrorMessage, DEFAULT_CUSTOM_COUNTS } from "@/shared/constants";
import { formatNumber } from "@/shared/format";
import { cn } from "@/lib/cn";

type Opt = { id: string; name_bn: string };

export function CustomBuilder({ subjects }: { subjects: { id: string; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [subject, setSubject] = useState("");
  const [chapters, setChapters] = useState<Opt[]>([]);
  const [topics, setTopics] = useState<Opt[]>([]);
  const [selChapters, setSelChapters] = useState<string[]>([]);
  const [selTopics, setSelTopics] = useState<string[]>([]);
  const [count, setCount] = useState<number>(10);
  const [timer, setTimer] = useState<string>("");
  const [busy, setBusy] = useState(false);

  function pickSubject(id: string) {
    setSubject(id); setSelChapters([]); setSelTopics([]); setChapters([]); setTopics([]);
    if (!id) return;
    createClient().from("chapters").select("id,name_bn").eq("subject_id", id).eq("status", "active").order("chapter_number")
      .then(({ data }) => setChapters((data ?? []) as Opt[]));
  }
  function pickChapters(next: string[]) {
    setSelChapters(next); setSelTopics([]); setTopics([]);
    if (next.length !== 1) return;
    createClient().from("topics").select("id,name_bn").eq("chapter_id", next[0]).eq("status", "active").order("sort_order")
      .then(({ data }) => setTopics((data ?? []) as Opt[]));
  }

  const toggle = (list: string[], id: string, set: (v: string[]) => void) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  async function start() {
    if (!subject) { toast(bn.custom.subject + " বেছে নাও।", "error"); return; }
    setBusy(true);
    const { data, error } = await createClient().rpc("start_attempt", {
      p_scope: { subject_id: subject, chapter_ids: selChapters, topic_ids: selTopics, count, duration_minutes: timer ? Number(timer) : null },
    });
    if (error) { setBusy(false); toast(rpcErrorMessage(error.message), "error"); return; }
    router.push(`/attempt/${data}`);
  }

  const chip = (active: boolean) => cn("min-h-10 rounded-full border px-3.5 font-semibold", active ? "border-brand-700 bg-brand-700 text-white" : "border-ink-300 bg-white hover:bg-brand-50");
  return (
    <Card className="space-y-5 p-5">
      <Field label={bn.custom.subject} htmlFor="subject">
        <select id="subject" value={subject} onChange={(e) => pickSubject(e.target.value)} className={inputClass}>
          <option value="">— বেছে নাও —</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      {chapters.length ? (
        <fieldset><legend className="mb-2 text-sm font-semibold">{bn.custom.chapters}</legend>
          <div className="flex flex-wrap gap-2">{chapters.map((c) => <button key={c.id} type="button" aria-pressed={selChapters.includes(c.id)} onClick={() => pickChapters(selChapters.includes(c.id) ? selChapters.filter((x) => x !== c.id) : [...selChapters, c.id])} className={chip(selChapters.includes(c.id))}>{c.name_bn}</button>)}</div>
          <p className="mt-1 text-sm text-ink-600">কিছু না বাছলে {bn.custom.allChapters}।</p></fieldset>
      ) : null}
      {topics.length ? (
        <fieldset><legend className="mb-2 text-sm font-semibold">{bn.custom.topics}</legend>
          <div className="flex flex-wrap gap-2">{topics.map((t) => <button key={t.id} type="button" aria-pressed={selTopics.includes(t.id)} onClick={() => toggle(selTopics, t.id, setSelTopics)} className={chip(selTopics.includes(t.id))}>{t.name_bn}</button>)}</div></fieldset>
      ) : null}
      <fieldset><legend className="mb-2 text-sm font-semibold">{bn.custom.count}</legend>
        <div className="flex flex-wrap gap-2">{DEFAULT_CUSTOM_COUNTS.map((n) => <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className={chip(count === n)}>{formatNumber(n)}</button>)}</div></fieldset>
      <Field label={bn.custom.timer} htmlFor="timer">
        <select id="timer" value={timer} onChange={(e) => setTimer(e.target.value)} className={inputClass}>
          <option value="">{bn.custom.noTimer}</option>
          {[10, 15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{formatNumber(m)} {bn.common.minutes}</option>)}
        </select>
      </Field>
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-ink-600">{bn.custom.freeLimit}</p>
      <Button size="lg" block onClick={start} disabled={busy}>{busy ? "…" : bn.custom.start}</Button>
    </Card>
  );
}
