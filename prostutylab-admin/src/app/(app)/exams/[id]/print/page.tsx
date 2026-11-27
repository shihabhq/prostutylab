import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { PrintButton } from "@/components/exams/print-button";
import { formatDateTime } from "@/shared/format";

export const metadata = { title: "Merit list" };
type Row = { rank: number | null; full_name: string | null; institution: string | null; score: number | null; total_marks: number | null; time_taken_seconds: number | null };

export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireStaff("admin");
  const [{ data: e }, { data }] = await Promise.all([supabase.from("exams").select("title,results_published_at,batches(title_bn)").eq("id", id).maybeSingle(), supabase.rpc("admin_exam_results", { p_exam_id: id })]);
  if (!e) notFound();
  const rows = ((data ?? []) as unknown as Row[]).filter((r) => r.rank !== null);
  return (
    <div className="mx-auto max-w-3xl bg-white p-6 print:p-0">
      <div className="mb-4 flex items-start justify-between gap-3 print:hidden"><p className="text-ink-600">Use your browser’s “Save as PDF” in the print dialog.</p><PrintButton /></div>
      <h1 className="text-2xl">মেধাতালিকা — {e.title}</h1>
      <p className="mb-4 text-ink-600">{(e.batches as unknown as { title_bn: string } | null)?.title_bn} · প্রকাশ: {formatDateTime(e.results_published_at)}</p>
      <table className="w-full border-collapse text-sm">
        <thead><tr className="border-b-2 border-ink-900 text-left"><th className="py-1 pr-3">র‍্যাঙ্ক</th><th className="pr-3">নাম</th><th className="pr-3">প্রতিষ্ঠান</th><th className="pr-3 text-right">স্কোর</th><th className="text-right">সময়</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-ink-300"><td className="py-1 pr-3 font-bold">{r.rank}</td><td className="pr-3">{r.full_name}</td><td className="pr-3">{r.institution ?? ""}</td><td className="pr-3 text-right">{r.score}/{r.total_marks}</td><td className="text-right">{r.time_taken_seconds != null ? `${Math.floor(r.time_taken_seconds / 60)}m ${r.time_taken_seconds % 60}s` : ""}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
