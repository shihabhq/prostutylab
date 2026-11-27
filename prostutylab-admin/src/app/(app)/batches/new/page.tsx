import { requireStaff } from "@/lib/auth";
import { PageHeader, Card } from "@/components/ui/kit";
import { BatchDetailsForm } from "@/components/batches/batch-tabs";
import { getRelations } from "@/lib/relations";

export const metadata = { title: "New batch" };

export default async function NewBatch() {
  const { supabase } = await requireStaff("admin");
  const relations = await getRelations(supabase, ["categories"]);
  return (
    <div>
      <PageHeader title="New batch" sub="Start as a draft; publish when the description, price and schedule are ready." />
      <Card className="p-4"><BatchDetailsForm id={null} initial={{ status: "draft" }} relations={relations} /></Card>
    </div>
  );
}
