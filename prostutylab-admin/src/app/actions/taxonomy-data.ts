"use server";
import { assertStaff } from "@/lib/auth";

export async function getTaxonomyAction() {
  const { supabase } = await assertStaff("moderator");
  const [s, c, t] = await Promise.all([
    supabase.from("subjects").select("id,name_bn").order("sort_order"),
    supabase.from("chapters").select("id,name_bn,subject_id").order("sort_order"),
    supabase.from("topics").select("id,name_bn,chapter_id").order("sort_order"),
  ]);
  return { subjects: s.data ?? [], chapters: c.data ?? [], topics: t.data ?? [] };
}
