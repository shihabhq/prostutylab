import Link from "next/link";
import { requireStaff, allows } from "@/lib/auth";
import { PageHeader } from "@/components/ui/kit";
import { ResourceManager } from "@/components/resources/resource-manager";
import { getRelations } from "@/lib/relations";

export const metadata = { title: "Content" };
const TABS = [
  ["posts", "Blog posts", "moderator", "posts"],
  ["prep", "Exam hubs", "moderator", "prep_hubs"],
  ["announcements", "Announcements", "admin", "announcements"],
  ["instructors", "Instructors", "admin", "instructors"],
  ["redirects", "Redirects", "admin", "slug_redirects"],
] as const;

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { supabase, staff } = await requireStaff("moderator");
  const tabs = TABS.filter(([, , min]) => allows(staff.role, min));
  const wanted = (await searchParams).tab;
  const current = tabs.find(([k]) => k === wanted) ?? tabs[0];
  const [tab, , , table] = current;
  const relations = await getRelations(supabase, ["batches", "subjects", "posts", "practice"]);
  const { data } = await supabase.from(table).select("*").order(tab === "instructors" ? "name" : "created_at", { ascending: tab === "instructors" });
  return (
    <div className="space-y-4">
      <PageHeader title="Content" sub="Blog guides, exam preparation hubs, announcements and instructors. Only publish verified facts." />
      <nav aria-label="Content sections" className="flex flex-wrap gap-1">
        {tabs.map(([k, l]) => (
          <Link key={k} href={`/content?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`rounded-lg px-3 py-1.5 font-semibold ${tab === k ? "bg-brand-700 text-white" : "bg-white hover:bg-brand-50"}`}>{l}</Link>
        ))}
      </nav>
      <ResourceManager key={tab} resource={tab} rows={(data ?? []) as never} relations={relations} />
    </div>
  );
}
