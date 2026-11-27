import { requireStaff } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { TaxonomyTree, type TNode } from "@/components/resources/taxonomy-tree";
import { ResourceManager } from "@/components/resources/resource-manager";
import { getRelations } from "@/lib/relations";

export const metadata = { title: "Taxonomy" };

export default async function TaxonomyPage() {
  const { supabase } = await requireStaff("moderator");
  const [s, c, t, cats, cov, relations] = await Promise.all([
    supabase.from("subjects").select("id,name_bn,slug,status,sort_order").order("sort_order"),
    supabase.from("chapters").select("id,name_bn,slug,status,sort_order,chapter_number,subject_id").order("sort_order").order("chapter_number"),
    supabase.from("topics").select("id,name_bn,slug,status,sort_order,chapter_id").order("sort_order"),
    supabase.from("exam_categories").select("*").order("sort_order"),
    supabase.rpc("admin_coverage"),
    getRelations(supabase, ["subjects", "chapters"]),
  ]);
  const cmap = new Map(((cov.data ?? []) as { level: string; id: string; total: number; approved: number }[]).map((r) => [r.id, { total: Number(r.total), approved: Number(r.approved) }]));
  const withCounts = <T extends TNode>(rows: T[] | null) => (rows ?? []).map((r) => ({ ...r, counts: cmap.get(r.id) ?? { total: 0, approved: 0 } }));
  return (
    <div className="space-y-8">
      <PageHeader title="Taxonomy" sub="Subjects, chapters and topics. Public hub pages are generated from these." />
      <TaxonomyTree relations={relations} tree={{
        subjects: withCounts(s.data as unknown as TNode[]), chapters: withCounts(c.data as unknown as (TNode & { subject_id: string })[]), topics: withCounts(t.data as unknown as (TNode & { chapter_id: string })[]),
        categories: (cats.data ?? []) as unknown as TNode[],
      }} />
      <section>
        <h2 className="mb-3 text-xl">Exam categories</h2>
        <ResourceManager resource="categories" rows={(cats.data ?? []) as never} />
      </section>
    </div>
  );
}
