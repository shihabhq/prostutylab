"use server";
import { createClient } from "@/lib/supabase/server";
import { purchaseRequestSchema } from "@/shared/schemas";
import { rpcErrorMessage } from "@/shared/constants";

export type PurchaseResult =
  | { ok: true; id: string; code: string; item: string; price: number }
  | { ok: false; message: string; needsLogin?: boolean };

export async function createPurchaseRequest(input: unknown): Promise<PurchaseResult> {
  const parsed = purchaseRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "তথ্য সঠিক নয়।" };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: "আগে লগইন করো।", needsLogin: true };

  const v = parsed.data;
  const { data, error } = await supabase.rpc("create_purchase_request", {
    p_item_type: v.item_type,
    p_batch_id: (v.batch_id ?? null) as string,
    p_plan_id: (v.plan_id ?? null) as string,
    p_trx: v.trx_id,
    p_note: v.note,
  });
  if (error) return { ok: false, message: rpcErrorMessage(error.message) };
  const r = data as { id: string; code: string; item: string; price: number };
  return { ok: true, ...r };
}
