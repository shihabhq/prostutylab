import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, LinkButton, PageHeader, Stat, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { ExamSettingsForm, LiveRefresh, PublishPanel, ResultsTable, ValidateBox, type ResultRow } from "@/components/exams/exam-parts";
import { QuestionLinks } from "@/components/practice/question-links";
import { Histogram } from "@/components/charts";
import { getTaxonomyAction } from "@/app/actions/taxonomy-data";
import { EXAM_STATE_LABEL } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "Exam" };
const TABS = [["settings", "Settings"], ["questions", "Questions"], ["monitor", "Live monitor"], ["report", "Report"], ["results", "Results & merit list"]] as const;

type Report = { started: number; submitted: number; average: number | null; median: number | null; highest: number | null; lowest: number | null; total_marks: number | null; avg_tab_switches: number | null;
  buckets: { from: number; to: number; count: number }[]; questions: { question_id: string; position: number; stem: string; correct_pct: number | null; wrong_pct: number | null; skipped_pct: number | null; discrimination: number | null; options: { position: number; is_correct: boolean; pct: number | null }[] }[] };

export default async function ExamPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const tab = (await searchParams).tab ?? "settings";
  const { supabase, staff } = await requireStaff("admin");
  const { data: e } = await supabase.from("exams_with_state").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();
  const ex = e as unknown as Record<string, unknown> & { id: string; batch_id: string; title: string; state: string; starts_at: string; ends_at: string; results_published_at: string | null; question_count: number };
  const { data: batch } = await supabase.from("batches").select("title_bn,slug").eq("id", ex.batch_id).maybeSingle();

  let body: React.ReactNode = null;
  if (tab === "settings") {
    body = <div className="space-y-4"><Card className="p-4"><ExamSettingsForm batchId={ex.batch_id} id={id} initial={ex} /></Card></div>;
  } else if (tab === "questions") {
    const tax = await getTaxonomyAction();
    body = <div className="space-y-4"><ValidateBox examId={id} /><Card className="p-4"><QuestionLinks kind="exam" ownerId={id} tax={tax} /></Card>
      <LinkButton variant="outline" href={`/exams/${id}/preview`}>Preview as student</LinkButton></div>;
  } else if (tab === "monitor") {
    const { data: att } = await supabase.from("attempts").select("status").eq("exam_id", id).neq("status", "voided");
    const started = (att ?? []).length, done = (att ?? []).filter((a) => a.status !== "in_progress").length;
    const { count: members } = await supabase.from("enrollments").select("id", { count: "exact", head: true }).eq("batch_id", ex.batch_id).eq("status", "active");
    body = (
      <div className="space-y-4">
        <div className="flex items-center gap-2"><LiveRefresh live={ex.state === "live"} /><span className="text-ink-600">Updated {formatDateTime(new Date().toISOString())}</span></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Started" value={started} /><Stat label="Submitted" value={done} /><Stat label="In progress" value={started - done} tone={started - done ? "warn" : undefined} /><Stat label="Enrolled (excl. subscribers)" value={members ?? 0} /></div>
      </div>
    );
  } else if (tab === "report") {
    const { data } = await supabase.rpc("get_exam_report", { p_exam_id: id });
    const r = data as unknown as Report | null;
    body = !r ? <p className="text-danger-600">Could not load the report.</p> : (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Participants" value={r.submitted} sub={`${r.started} started`} /><Stat label="Average" value={r.average ?? "—"} sub={`of ${r.total_marks ?? "—"}`} /><Stat label="Median" value={r.median !== null ? Number(r.median).toFixed(1) : "—"} /><Stat label="Highest / lowest" value={`${r.highest ?? "—"} / ${r.lowest ?? "—"}`} sub={`avg tab switches ${r.avg_tab_switches ?? 0}`} /></div>
        <Card className="p-4"><h3 className="mb-2 text-lg">Score distribution (% of total)</h3><Histogram buckets={r.buckets} /></Card>
        <Card className="overflow-x-auto"><table className={tableClass}><thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>#</th><th className={thClass}>Question</th><th className={thClass}>% correct</th><th className={thClass}>% wrong</th><th className={thClass}>% skipped</th><th className={thClass}>Option split (ক খ গ ঘ)</th><th className={thClass}>Discrim.</th></tr></thead>
          <tbody className="divide-y divide-ink-100">{r.questions.map((q) => (
            <tr key={q.question_id}><td className={tdClass}>{q.position}</td><td className={`${tdClass} max-w-xs`}><Link href={`/questions/${q.question_id}`} className="text-brand-700 hover:underline">{q.stem || "(image)"}</Link></td>
              <td className={tdClass}>{q.correct_pct ?? "—"}</td><td className={tdClass}>{q.wrong_pct ?? "—"}</td><td className={tdClass}>{q.skipped_pct ?? "—"}</td>
              <td className={tdClass}><div className="flex gap-1.5">{q.options.map((o) => <span key={o.position} className={`rounded px-1.5 ${o.is_correct ? "bg-brand-100 font-bold text-brand-900" : "bg-ink-100"}`}>{o.pct ?? 0}%</span>)}</div></td>
              <td className={tdClass}><Badge tone={q.discrimination !== null && q.discrimination < 0.1 ? "red" : "green"}>{q.discrimination ?? "—"}</Badge></td></tr>))}</tbody></table></Card>
      </div>
    );
  } else if (tab === "results") {
    const { data } = await supabase.rpc("admin_exam_results", { p_exam_id: id });
    body = (
      <div className="space-y-4">
        <PublishPanel examId={id} title={ex.title} published={!!ex.results_published_at} ended={new Date(ex.ends_at) <= new Date()} isSuper={staff.role === "super_admin"} />
        <ResultsTable examId={id} title={ex.title} published={!!ex.results_published_at} rows={(data ?? []) as unknown as ResultRow[]} />
        <p className="text-sm text-ink-600">To change a correct answer after students have taken the exam, open the question and use <strong>Change answer and regrade</strong>. Affected attempts are re-scored and ranks recomputed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader title={ex.title} sub={`${batch?.title_bn ?? ""} · ${formatDateTime(ex.starts_at)} → ${formatDateTime(ex.ends_at)}`}
        actions={<><Badge tone={ex.state === "live" ? "red" : ex.state === "results_published" ? "green" : "amber"}>{EXAM_STATE_LABEL[ex.state]}</Badge><LinkButton variant="outline" href={`/batches/${ex.batch_id}?tab=exams`}>← Batch</LinkButton></>} />
      <nav aria-label="Exam sections" className="-mx-1 flex gap-1 overflow-x-auto px-1">
        {TABS.map(([k, l]) => <Link key={k} href={`/exams/${id}?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-1.5 font-semibold ${tab === k ? "bg-brand-700 text-white" : "bg-white hover:bg-brand-50"}`}>{l}</Link>)}
      </nav>
      {body}
    </div>
  );
}
