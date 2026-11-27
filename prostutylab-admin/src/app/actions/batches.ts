"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertStaff } from "@/lib/auth";
import { revalidateClient } from "@/lib/revalidate-client";
import { TAGS } from "@/shared/cache-tags";
import { rpcErrorMessage } from "@/shared/constants";
import type { Result } from "./commerce";

async function ping(supabase: Awaited<ReturnType<typeof assertStaff>>["supabase"], batchId: string) {
  const { data } = await supabase.from("batches").select("slug").eq("id", batchId).maybeSingle();
  await revalidateClient({ tags: [TAGS.batches, TAGS.instructors, ...(data ? [TAGS.batch(data.slug)] : [])], paths: data ? [`/batches/${data.slug}`] : [] });
  revalidatePath(`/batches/${batchId}`);
}

export async function attachInstructorAction(batchId: string, instructorId: string, roleLabel: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { data: ex } = await supabase.from("batch_instructors").select("sort_order").eq("batch_id", batchId).order("sort_order", { ascending: false }).limit(1);
    const { error } = await supabase.from("batch_instructors").insert({ batch_id: z.string().uuid().parse(batchId), instructor_id: z.string().uuid().parse(instructorId), role_label: roleLabel.trim() || null, sort_order: (ex?.[0]?.sort_order ?? 0) + 1 });
    if (error) return { ok: false, message: error.code === "23505" ? "Already attached." : "Could not attach." };
    await ping(supabase, batchId);
    return { ok: true, message: "Instructor attached." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function detachInstructorAction(batchId: string, linkId: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const { error } = await supabase.from("batch_instructors").delete().eq("id", linkId);
    if (error) return { ok: false, message: "Could not remove." };
    await ping(supabase, batchId);
    return { ok: true, message: "Removed." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function reorderInstructorsAction(batchId: string, linkIds: string[]): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    await Promise.all(linkIds.map((id, i) => supabase.from("batch_instructors").update({ sort_order: i + 1 }).eq("id", id)));
    await ping(supabase, batchId);
    return { ok: true, message: "Order saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

const itemSchema = z.object({ title: z.string().trim().min(1).max(200), description: z.string().trim().max(1000).optional().nullable(), exam_id: z.string().uuid().optional().nullable(), subject_ids: z.array(z.string().uuid()).default([]) });
export async function saveCurriculumAction(batchId: string, items: unknown): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const parsed = z.array(itemSchema).max(100).safeParse(items);
    if (!parsed.success) return { ok: false, message: "Every row needs a title." };
    const id = z.string().uuid().parse(batchId);
    const { error: delErr } = await supabase.from("batch_curriculum_items").delete().eq("batch_id", id);
    if (delErr) return { ok: false, message: "Could not save." };
    if (parsed.data.length) {
      const { error } = await supabase.from("batch_curriculum_items").insert(parsed.data.map((it, i) => ({ batch_id: id, position: i + 1, title: it.title, description: it.description || null, exam_id: it.exam_id || null, subject_ids: it.subject_ids })));
      if (error) return { ok: false, message: "Could not save." };
    }
    await ping(supabase, id);
    return { ok: true, message: "Curriculum saved." };
  } catch { return { ok: false, message: "You do not have permission." }; }
}

export async function bulkGrantAction(batchId: string, emailsText: string): Promise<Result> {
  try {
    const { supabase } = await assertStaff("admin");
    const emails = [...new Set(emailsText.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@")))].slice(0, 500);
    if (!emails.length) return { ok: false, message: "No valid emails found." };
    const { data, error } = await supabase.rpc("admin_bulk_grant", { p_batch_id: batchId, p_emails: emails });
    if (error) return { ok: false, message: rpcErrorMessage(error.message) };
    const r = data as { granted: number; not_found: string[] };
    revalidatePath(`/batches/${batchId}`);
    return { ok: true, message: `Granted ${r.granted}.${r.not_found.length ? ` Not found: ${r.not_found.slice(0, 5).join(", ")}${r.not_found.length > 5 ? "…" : ""}` : ""}` };
  } catch { return { ok: false, message: "You do not have permission." }; }
}
