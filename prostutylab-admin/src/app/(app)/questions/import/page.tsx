import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { ImportPanel } from "@/components/questions/import-panel";

export const metadata = { title: "Bulk import" };

export default async function ImportPage() {
  await requireStaff("moderator");
  return (
    <div>
      <PageHeader title="Bulk import questions" sub="CSV or XLSX with row-level validation. Everything is imported as “needs review”." />
      <ImportPanel />
    </div>
  );
}
