import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui/kit";
import { ExamSettingsForm } from "@/components/exams/exam-parts";

export const metadata = { title: "Schedule exam" };

export default async function NewExam({ searchParams }: { searchParams: Promise<{ batch?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const batchId = (await searchParams).batch;
  if (!batchId || !/^[0-9a-f-]{36}$/i.test(batchId)) notFound();
  const { data: b } = await supabase.from("batches").select("id,title_bn").eq("id", batchId).maybeSingle();
  if (!b) notFound();
  return (
    <div>
      <PageHeader title="Schedule exam" sub={b.title_bn} />
      <Card className="p-4"><ExamSettingsForm batchId={b.id} id={null} initial={{ status: "draft" }} /></Card>
    </div>
  );
}
