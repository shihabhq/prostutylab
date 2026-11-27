import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { ResourceManager } from "@/components/resources/resource-manager";
import { getRelations } from "@/lib/relations";
import { PracticeQuestions } from "@/components/practice/practice-questions";

export const metadata = { title: "Practice sets" };

export default async function PracticePage() {
  const { supabase } = await requireStaff("moderator");
  const [{ data }, relations] = await Promise.all([
    supabase.from("practice_sets").select("*").order("created_at", { ascending: false }),
    getRelations(supabase, ["subjects", "chapters", "topics", "batches"]),
  ]);
  const rows = data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Practice sets" sub="Fixed lists or random draws from a topic, chapter or subject. Access: free, batch members or subscribers." />
      <ResourceManager resource="practice" rows={rows as never} relations={relations} defaults={{ status: "draft" }} />
      <PracticeQuestions sets={rows.filter((r) => r.selection === "fixed").map((r) => ({ id: r.id, title: r.title }))} />
    </div>
  );
}
