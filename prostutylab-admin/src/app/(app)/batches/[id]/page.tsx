import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { Badge, Card, EmptyRow, LinkButton, PageHeader, Stat, tdClass, thClass, tableClass } from "@/components/ui/kit";
import { BatchDetailsForm, CurriculumTab, InstructorsTab, StudentsTab, type Student } from "@/components/batches/batch-tabs";
import { SeoPreview } from "@/components/batches/seo-preview";
import { getRelations } from "@/lib/relations";
import { EXAM_STATE_LABEL } from "@/shared/constants";
import { formatDateTime } from "@/shared/format";
import { SITE_URL } from "@/lib/site";

export const metadata = { title: "Batch" };
const TABS = [["details", "Details"], ["instructors", "Instructors"], ["curriculum", "Curriculum"], ["exams", "Exams"], ["practice", "Practice sets"], ["students", "Students"], ["reports", "Reports"], ["seo", "SEO"]] as const;

export default async function BatchPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const tab = (await searchParams).tab ?? "details";
  const { supabase } = await requireStaff("admin");
  const { data: b } = await supabase.from("batches").select("*").eq("id", id).maybeSingle();
  if (!b) notFound();

  let body: React.ReactNode = null;
  if (tab === "details") {
    const relations = await getRelations(supabase, ["categories"]);
    body = <Card className="p-4"><BatchDetailsForm id={id} initial={b as never} relations={relations} /></Card>;
  } else if (tab === "instructors") {
    const [{ data: links }, { data: all }] = await Promise.all([
      supabase.from("batch_instructors").select("id,role_label,instructors(name)").eq("batch_id", id).order("sort_order"),
      supabase.from("instructors").select("id,name").eq("is_active", true).order("name"),
    ]);
    body = <InstructorsTab batchId={id} all={all ?? []} linked={(links ?? []).map((l) => ({ link_id: l.id, role_label: l.role_label, name: (l.instructors as unknown as { name: string } | null)?.name ?? "—" }))} />;
  } else if (tab === "curriculum") {
    const [{ data: items }, { data: exams }] = await Promise.all([
      supabase.from("batch_curriculum_items").select("title,description,exam_id,subject_ids").eq("batch_id", id).order("position"),
      supabase.from("exams").select("id,title").eq("batch_id", id).order("starts_at"),
    ]);
    body = <CurriculumTab batchId={id} exams={exams ?? []} initial={(items ?? []).map((i) => ({ title: i.title, description: i.description ?? "", exam_id: i.exam_id ?? "", subject_ids: i.subject_ids }))} />;
  } else if (tab === "exams") {
    const { data: exams } = await supabase.from("exams_with_state").select("id,title,slug,starts_at,duration_minutes,state,question_count").eq("batch_id", id).order("starts_at");
    body = (
      <div className="space-y-3">
        <LinkButton href={`/exams/new?batch=${id}`}>Schedule exam</LinkButton>
        {!(exams ?? []).length ? <EmptyRow>No exams yet.</EmptyRow> : (
          <Card className="overflow-x-auto"><table className={tableClass}><thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Exam</th><th className={thClass}>Starts</th><th className={thClass}>Questions</th><th className={thClass}>State</th></tr></thead>
            <tbody className="divide-y divide-ink-100">{(exams ?? []).map((e) => <tr key={e.id as string}><td className={tdClass}><Link className="font-semibold text-brand-700 hover:underline" href={`/exams/${e.id}`}>{e.title}</Link></td><td className={tdClass}>{formatDateTime(e.starts_at as string)}</td><td className={tdClass}>{e.question_count as number}</td><td className={tdClass}><Badge tone={e.state === "live" ? "red" : e.state === "results_published" ? "green" : "amber"}>{EXAM_STATE_LABEL[e.state as string]}</Badge></td></tr>)}</tbody></table></Card>
        )}
      </div>
    );
  } else if (tab === "practice") {
    const { data: sets } = await supabase.from("practice_sets").select("id,title,status,access,kind").eq("batch_id", id);
    body = <div className="space-y-3"><p className="text-ink-600">Practice sets attached to this batch are always available to members. Create them under <Link className="font-semibold text-brand-700 underline" href="/practice-sets">Practice sets</Link> and choose this batch.</p>
      {(sets ?? []).length ? <Card className="p-3"><ul className="divide-y divide-ink-100">{(sets ?? []).map((s) => <li key={s.id} className="flex justify-between py-2"><span>{s.title}</span><span><Badge>{s.access}</Badge> <Badge tone={s.status === "published" ? "green" : "amber"}>{s.status}</Badge></span></li>)}</ul></Card> : <EmptyRow>No batch practice sets.</EmptyRow>}</div>;
  } else if (tab === "students") {
    const { data } = await supabase.rpc("admin_batch_students", { p_batch_id: id });
    body = <StudentsTab batchId={id} title={b.title_bn} students={(data ?? []) as unknown as Student[]} />;
  } else if (tab === "reports") {
    const { data: exams } = await supabase.from("exams").select("id,title,starts_at").eq("batch_id", id).order("starts_at");
    const ids = (exams ?? []).map((e) => e.id);
    const { data: att } = ids.length ? await supabase.from("attempts").select("exam_id,score,total_marks,status").in("exam_id", ids).in("status", ["submitted", "auto_submitted"]) : { data: [] };
    const by = new Map<string, { n: number; sum: number; total: number }>();
    (att ?? []).forEach((a) => { const x = by.get(a.exam_id as string) ?? { n: 0, sum: 0, total: 0 }; x.n++; x.sum += Number(a.score ?? 0); x.total = Number(a.total_marks ?? 0); by.set(a.exam_id as string, x); });
    const { count: enrolled } = await supabase.from("enrollments").select("id", { count: "exact", head: true }).eq("batch_id", id).eq("status", "active");
    body = (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label="Enrolled" value={enrolled ?? 0} /><Stat label="Exams" value={ids.length} /><Stat label="Total submissions" value={(att ?? []).length} /><Stat label="Avg participation" value={ids.length && enrolled ? `${Math.round(((att ?? []).length / ids.length / enrolled) * 100)}%` : "—"} /></div>
        <Card className="overflow-x-auto"><table className={tableClass}><thead className="border-b border-ink-100 bg-surface"><tr><th className={thClass}>Exam</th><th className={thClass}>Submitted</th><th className={thClass}>Average score</th></tr></thead>
          <tbody className="divide-y divide-ink-100">{(exams ?? []).map((e) => { const x = by.get(e.id); return <tr key={e.id}><td className={tdClass}><Link className="text-brand-700 hover:underline" href={`/exams/${e.id}`}>{e.title}</Link></td><td className={tdClass}>{x?.n ?? 0}</td><td className={tdClass}>{x ? `${(x.sum / x.n).toFixed(1)} / ${x.total}` : "—"}</td></tr>; })}</tbody></table></Card>
      </div>
    );
  } else if (tab === "seo") {
    body = <SeoPreview title={b.seo_title || `${b.title_bn} — পরীক্ষা ব্যাচ`} description={b.seo_description || b.subtitle || ""} url={`${SITE_URL}/batches/${b.slug}`} image={b.og_image_url || b.banner_url} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader title={b.title_bn} sub={`/${b.slug}`} actions={<><Badge tone={b.status === "published" ? "green" : "amber"}>{b.status}</Badge><LinkButton variant="outline" href="/batches">← All batches</LinkButton></>} />
      <nav aria-label="Batch sections" className="-mx-1 flex gap-1 overflow-x-auto px-1">
        {TABS.map(([k, l]) => <Link key={k} href={`/batches/${id}?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-1.5 font-semibold ${tab === k ? "bg-brand-700 text-white" : "bg-white text-ink-900 hover:bg-brand-50"}`}>{l}</Link>)}
      </nav>
      {body}
    </div>
  );
}
