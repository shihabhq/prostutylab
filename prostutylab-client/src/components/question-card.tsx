import { CheckCircle2 } from "lucide-react";
import { bn } from "@/i18n/bn";
import { optionLabel } from "@/shared/constants";
import { DIFFICULTY_LABEL } from "@/shared/constants";
import { formatNumber } from "@/shared/format";
import { Badge, Card } from "@/components/ui/primitives";
import { MathRich } from "@/components/rich-math";
import type { SampleOption, SampleQuestion } from "@/lib/types";
import { signSolutionImages } from "@/lib/storage";

/** Public sample question with answer and explanation, fully server-rendered for SEO. */
export async function SampleQuestionCard({ q, options, index }: { q: SampleQuestion; options: SampleOption[]; index: number }) {
  const images = await signSolutionImages(q.explanation_image_urls);
  return (
    <Card className="p-4 sm:p-5">
      <article aria-label={`প্রশ্ন ${formatNumber(index)}`}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone="green">প্রশ্ন {formatNumber(index)}</Badge>
          <Badge>{DIFFICULTY_LABEL[q.difficulty]}</Badge>
          {q.source_kind === "past_paper" && q.source_label ? <Badge tone="amber">{q.source_label}</Badge> : null}
        </div>
        <MathRich html={q.stem_html} className="text-lg" />
        <ol className="mt-4 space-y-2">
          {options.map((o, i) => (
            <li key={o.id} className={`flex items-start gap-3 rounded-xl border p-3 ${o.is_correct ? "border-brand-600 bg-brand-50" : "border-ink-100"}`}>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full font-semibold ${o.is_correct ? "bg-brand-700 text-white" : "bg-ink-100"}`}>{optionLabel(i)}</span>
              <span className="min-w-0 flex-1"><MathRich html={o.content_html} />{o.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={o.image_url} alt="" className="mt-2 max-h-40 rounded-lg" loading="lazy" /> : null}</span>
              {o.is_correct ? <CheckCircle2 className="size-5 shrink-0 text-brand-700" aria-label={bn.quiz.answer} /> : null}
            </li>
          ))}
        </ol>
        {q.explanation_html || images.length ? (
          <div className="mt-4 rounded-xl bg-surface p-3.5">
            <p className="mb-1 font-semibold text-brand-800">{bn.quiz.explanation}</p>
            <MathRich html={q.explanation_html} />
            {images.map((u) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={u} src={u} alt="সমাধানের ছবি" className="mt-2 max-w-full rounded-lg" loading="lazy" />)}
          </div>
        ) : null}
      </article>
    </Card>
  );
}
