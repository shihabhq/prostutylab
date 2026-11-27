import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { QuestionEditor } from "@/components/questions/question-editor";
import { getTaxonomyAction } from "@/app/actions/taxonomy-data";

export const metadata = { title: "New question" };

export default async function NewQuestion({ searchParams }: { searchParams: Promise<{ subject?: string; chapter?: string; topic?: string }> }) {
  await requireStaff("moderator");
  const sp = await searchParams;
  const tax = await getTaxonomyAction();
  return (
    <div>
      <PageHeader title="New question" />
      <QuestionEditor tax={tax} defaults={{ subject_id: sp.subject ?? "", chapter_id: sp.chapter ?? null, topic_id: sp.topic ?? null }} />
    </div>
  );
}
