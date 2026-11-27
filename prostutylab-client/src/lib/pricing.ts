import { getPlans, getSettings } from "@/lib/data";
import type { PricingContext } from "@/components/purchase/pricing-modal";

export async function getPricingContext(batch?: { id: string; title: string; price: number } | null): Promise<PricingContext> {
  const [plans, settings] = await Promise.all([getPlans(), getSettings()]);
  return {
    batch: batch ?? null,
    plans: plans.map((p) => ({ id: p.id, name_bn: p.name_bn, price_bdt: p.price_bdt, duration_days: p.duration_days })),
    bkash: settings.bkash_instructions,
    whatsapp: settings.admin_whatsapp,
  };
}
