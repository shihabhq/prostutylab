import "server-only";
import type { createClient } from "@/lib/supabase/server";
import type { Relations } from "@/components/resources/resource-form";

type Supa = Awaited<ReturnType<typeof createClient>>;
export type RelKey = "subjects" | "chapters" | "topics" | "batches" | "categories" | "posts" | "practice";

export async function getRelations(supabase: Supa, keys: RelKey[]): Promise<Relations> {
  const out: Relations = {};
  await Promise.all(keys.map(async (k) => {
    switch (k) {
      case "subjects": { const { data } = await supabase.from("subjects").select("id,name_bn").order("sort_order"); out.subjects = (data ?? []).map((x) => [x.id, x.name_bn]); break; }
      case "chapters": { const { data } = await supabase.from("chapters").select("id,name_bn,subjects(name_bn)").order("sort_order"); out.chapters = (data ?? []).map((x) => [x.id, `${(x.subjects as unknown as { name_bn: string } | null)?.name_bn ?? ""} › ${x.name_bn}`]); break; }
      case "topics": { const { data } = await supabase.from("topics").select("id,name_bn,chapters(name_bn)").order("sort_order"); out.topics = (data ?? []).map((x) => [x.id, `${(x.chapters as unknown as { name_bn: string } | null)?.name_bn ?? ""} › ${x.name_bn}`]); break; }
      case "batches": { const { data } = await supabase.from("batches").select("id,title_bn").order("created_at", { ascending: false }); out.batches = (data ?? []).map((x) => [x.id, x.title_bn]); break; }
      case "categories": { const { data } = await supabase.from("exam_categories").select("id,name_bn").order("sort_order"); out.categories = (data ?? []).map((x) => [x.id, x.name_bn]); break; }
      case "posts": { const { data } = await supabase.from("posts").select("id,title").order("created_at", { ascending: false }); out.posts = (data ?? []).map((x) => [x.id, x.title]); break; }
      case "practice": { const { data } = await supabase.from("practice_sets").select("id,title").order("created_at", { ascending: false }); out.practice = (data ?? []).map((x) => [x.id, x.title]); break; }
    }
  }));
  return out;
}
