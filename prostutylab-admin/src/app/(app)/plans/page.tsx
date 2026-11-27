import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { ResourceManager } from "@/components/resources/resource-manager";

export const metadata = { title: "Plans & pricing" };

export default async function PlansPage() {
  const { supabase } = await requireStaff("admin");
  const { data } = await supabase.from("plans").select("*").order("sort_order");
  return (
    <div className="space-y-4">
      <PageHeader title="Plans & pricing" sub="Subscription plans shown in the pricing modal. Batch prices are set on each batch." />
      <ResourceManager resource="plans" rows={(data ?? []) as never} defaults={{ duration_days: 30, is_active: true }} />
    </div>
  );
}
