"use client";
import { useState } from "react";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { bn } from "@/i18n/bn";
import { optionLabel } from "@/shared/constants";
import { formatNumber } from "@/shared/format";
import { cn } from "@/lib/cn";

export interface ReviewQuestion {
  id: string; position: number; stem_html: string;
  options: { id: string; html: string; image_url: string | null; is_correct: boolean }[];
  selected_option_id: string | null; is_correct: boolean | null;
  explanation_html: string | null; images: string[];
}

type Filter = "all" | "wrong" | "skipped";

export function ReviewList({ questions }: { questions: ReviewQuestion[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const list = questions.filter((q) => filter === "all" ? true : filter === "wrong" ? q.selected_option_id && q.is_correct !== true : !q.selected_option_id);
  const tabs: [Filter, string][] = [["all", bn.result.all], ["wrong", bn.result.onlyWrong], ["skipped", bn.result.onlySkipped]];
  return (
    <section aria-labelledby="review">
      <h2 id="review" className="mb-3 text-2xl">{bn.result.review}</h2>
      <div role="group" aria-label="ফিল্টার" className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}
            className={cn("min-h-10 rounded-full border px-4 font-semibold", filter === k ? "border-brand-700 bg-brand-700 text-white" : "border-ink-300 bg-white hover:bg-brand-50")}>{l}</button>
        ))}
      </div>
      <ol className="space-y-4">
        {list.map((q) => {
          const status = !q.selected_option_id ? "skipped" : q.is_correct ? "correct" : "wrong";
          return (
            <li key={q.id} className="rounded-card border border-ink-100 bg-white p-4 shadow-soft sm:p-5">
              <div className="mb-2 flex items-center gap-2 font-semibold">
                <span className="rounded-full bg-ink-100 px-2.5">প্রশ্ন {formatNumber(q.position)}</span>
                {status === "correct" ? <span className="inline-flex items-center gap-1 text-success-600"><CheckCircle2 className="size-5" aria-hidden />{bn.result.correct}</span>
                  : status === "wrong" ? <span className="inline-flex items-center gap-1 text-danger-600"><XCircle className="size-5" aria-hidden />{bn.result.wrong}</span>
                  : <span className="inline-flex items-center gap-1 text-ink-600"><MinusCircle className="size-5" aria-hidden />{bn.result.notAnswered}</span>}
              </div>
              <div className="rich text-lg" dangerouslySetInnerHTML={{ __html: q.stem_html }} />
              <ol className="mt-3 space-y-2">
                {q.options.map((o, i) => {
                  const chosen = o.id === q.selected_option_id;
                  return (
                    <li key={o.id} className={cn("flex items-start gap-3 rounded-xl border p-3",
                      o.is_correct ? "border-success-600 bg-brand-50" : chosen ? "border-danger-600 bg-danger-50" : "border-ink-100")}>
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full font-semibold", o.is_correct ? "bg-success-600 text-white" : chosen ? "bg-danger-600 text-white" : "bg-ink-100")}>{optionLabel(i)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="rich" dangerouslySetInnerHTML={{ __html: o.html }} />
                        {o.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={o.image_url} alt="" className="mt-2 max-h-40 rounded-lg" loading="lazy" /> : null}
                        {chosen ? <span className="block text-sm text-ink-600">{bn.result.yourAnswer}</span> : null}
                        {o.is_correct ? <span className="block text-sm font-semibold text-success-600">{bn.result.correctAnswer}</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ol>
              {q.explanation_html || q.images.length ? (
                <div className="mt-3 rounded-xl bg-surface p-3.5">
                  <p className="mb-1 font-semibold text-brand-800">{bn.result.explanation}</p>
                  {q.explanation_html ? <div className="rich" dangerouslySetInnerHTML={{ __html: q.explanation_html }} /> : null}
                  {q.images.map((u) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={u} src={u} alt="সমাধানের ছবি" className="mt-2 max-w-full rounded-lg" loading="lazy" />)}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {!list.length ? <p className="rounded-xl bg-brand-50 p-4 text-ink-600">এই ফিল্টারে কিছু নেই।</p> : null}
    </section>
  );
}
