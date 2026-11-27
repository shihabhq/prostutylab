import Link from "next/link";
import Image from "next/image";
import { CalendarDays, ClipboardList, Clock, ListChecks, Minus } from "lucide-react";
import { bn } from "@/i18n/bn";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate, formatDateTime, formatDuration, formatNumber, formatPrice, toBn } from "@/shared/format";
import { EXAM_STATE_LABEL } from "@/shared/constants";
import type { ExamWithState, PracticeSet, PublicBatch } from "@/lib/types";
import { WaitlistButton } from "@/components/waitlist-button";
import { StartButton } from "@/components/purchase/start-button";
import type { PricingContext } from "@/components/purchase/pricing-modal";

export function BannerImage({ src, alt, priority = false, sizes }: { src: string | null; alt: string; priority?: boolean; sizes: string }) {
  if (!src) {
    return (
      <div className="brand-pattern grid aspect-video w-full place-items-center bg-gradient-to-br from-brand-700 to-brand-500" aria-hidden>
        <Image src="/brand/logo-mark.svg" alt="" width={56} height={56} className="opacity-90" />
      </div>
    );
  }
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-brand-50">
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

export function BatchStatusBadge({ status }: { status: string }) {
  if (status === "coming_soon") return <Badge tone="amber">{bn.status.comingSoon}</Badge>;
  if (status === "published") return <Badge tone="green">{bn.status.published}</Badge>;
  return <Badge>{bn.status.archived}</Badge>;
}

export function BatchCard({ batch, categoryName, priority = false }: { batch: PublicBatch; categoryName?: string | null; priority?: boolean }) {
  const soon = batch.status === "coming_soon";
  return (
    <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <Link href={`/batches/${batch.slug}`} className="block" aria-label={batch.title_bn}>
        <BannerImage src={batch.banner_url} alt="" priority={priority} sizes="(min-width:1024px) 384px, (min-width:640px) 50vw, 100vw" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <BatchStatusBadge status={batch.status} />
          {categoryName ? <Badge>{categoryName}</Badge> : null}
        </div>
        <h3 className="text-lg leading-snug">
          <Link href={`/batches/${batch.slug}`} className="hover:text-brand-700">{batch.title_bn}</Link>
        </h3>
        {batch.subtitle ? <p className="line-clamp-2 text-ink-600">{batch.subtitle}</p> : null}
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600">
          <div className="flex items-center gap-1.5"><ClipboardList className="size-4" aria-hidden /><dt className="sr-only">{bn.batch.exams}</dt><dd>{batch.total_exams ? `${formatNumber(batch.total_exams)}টি পরীক্ষা` : "রুটিন শীঘ্রই"}</dd></div>
          {batch.start_date ? <div className="flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden /><dt className="sr-only">{bn.batch.startsOn}</dt><dd>{formatDate(batch.start_date)}</dd></div> : null}
        </dl>
        <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-3">
          {soon ? (
            <WaitlistButton targetType="batch" targetId={batch.id} size="sm" />
          ) : (
            <p className="font-heading text-xl font-bold text-brand-800">
              {formatPrice(batch.price_bdt)}
              {batch.compare_at_price_bdt && batch.compare_at_price_bdt > batch.price_bdt ? (
                <span className="ml-2 text-sm font-normal text-ink-600 line-through">{formatPrice(batch.compare_at_price_bdt)}</span>
              ) : null}
            </p>
          )}
          <Link href={`/batches/${batch.slug}`} className="font-semibold text-brand-700 hover:underline">বিস্তারিত →</Link>
        </div>
      </div>
    </Card>
  );
}

export function ExamStateBadge({ state }: { state: string }) {
  const tone = state === "live" ? "live" : state === "results_published" ? "green" : state === "scheduled" ? "amber" : "gray";
  return <Badge tone={tone}>{EXAM_STATE_LABEL[state] ?? state}</Badge>;
}

export function ExamRow({ exam, href }: { exam: ExamWithState; href: string }) {
  const questionHint = exam.negative_marks_per_wrong > 0
    ? `${bn.batch.negative}: ${toBn(exam.negative_marks_per_wrong)}`
    : `${bn.batch.negative}: ${bn.batch.noNegative}`;
  return (
    <li>
      <Link href={href} className="flex flex-col gap-2 rounded-xl border border-ink-100 bg-white p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/50 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-heading text-lg font-semibold leading-snug">{exam.title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{formatDateTime(exam.starts_at)}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{formatDuration(exam.duration_minutes)}</span>
            <span className="inline-flex items-center gap-1.5"><Minus className="size-4" aria-hidden />{questionHint}</span>
          </p>
        </div>
        <ExamStateBadge state={exam.state} />
      </Link>
    </li>
  );
}

const accessLabel = (a: string) => (a === "free" ? bn.quiz.freeBadge : a === "batch" ? bn.quiz.batchBadge : bn.quiz.subscriptionBadge);

export function PracticeSetCard({ set, count, pricing }: { set: PracticeSet; count?: number; pricing?: PricingContext }) {
  const soon = set.status === "coming_soon";
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={set.access === "free" ? "green" : "amber"}>{accessLabel(set.access)}</Badge>
        {soon ? <Badge>{bn.common.comingSoon}</Badge> : null}
      </div>
      <h3 className="text-lg leading-snug">{set.title}</h3>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-600">
        <span className="inline-flex items-center gap-1.5"><ListChecks className="size-4" aria-hidden />{count ? `${formatNumber(count)}টি ${bn.quiz.questionCount}` : "—"}</span>
        <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{set.duration_minutes ? formatDuration(set.duration_minutes) : "সময়সীমা নেই"}</span>
      </p>
      {soon ? <WaitlistButton targetType="practice_set" targetId={set.id} size="sm" /> : <StartButton kind="practice" id={set.id} label={bn.quiz.startPractice} size="sm" pricing={pricing} />}
    </Card>
  );
}
