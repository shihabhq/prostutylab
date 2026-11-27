import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { TAGS } from "@/shared/cache-tags";
import { createPublicClient } from "@/lib/supabase/public";
import { abs } from "@/lib/site";
import { getQuestionCounts } from "@/lib/data";

export const revalidate = 3600;
const KINDS = ["static", "batches", "exams", "quiz", "question-bank", "prep", "posts"] as const;
export const SITEMAP_COUNT = KINDS.length;

export async function generateSitemaps() {
  return KINDS.map((_, id) => ({ id }));
}

type Entry = MetadataRoute.Sitemap[number];
const e = (path: string, lastModified?: string | null, changeFrequency: Entry["changeFrequency"] = "weekly", priority = 0.6): Entry => ({
  url: abs(path), lastModified: lastModified ? new Date(lastModified) : undefined, changeFrequency, priority,
});

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  return unstable_cache(() => build(id), ["sitemap", String(id)], {
    tags: [TAGS.batches, TAGS.taxonomy, TAGS.exams, TAGS.posts, TAGS.prep, TAGS.questionBank], revalidate: 3600,
  })();
}

async function build(id: number): Promise<MetadataRoute.Sitemap> {
  const kind = KINDS[id];
  const sb = createPublicClient();

  switch (kind) {
    case "static":
      return [
        e("/", null, "daily", 1), e("/batches", null, "daily", 0.9), e("/quiz", null, "weekly", 0.8), e("/question-bank", null, "weekly", 0.7),
        e("/leaderboard", null, "daily", 0.5), e("/pricing", null, "monthly", 0.7), e("/blog", null, "weekly", 0.6), e("/instructors", null, "monthly", 0.4),
        e("/about", null, "yearly", 0.3), e("/contact", null, "yearly", 0.3), e("/faq", null, "monthly", 0.5),
        e("/privacy", null, "yearly", 0.2), e("/terms", null, "yearly", 0.2), e("/refund-policy", null, "yearly", 0.2),
      ];
    case "batches": {
      const { data } = await sb.from("public_batches").select("slug,updated_at,created_at,status,description_html");
      return (data ?? []).filter((b) => b.status === "published" || b.description_html).map((b) => e(`/batches/${b.slug}`, b.updated_at ?? b.created_at, "daily", 0.9));
    }
    case "exams": {
      const [{ data: ex }, { data: b }] = await Promise.all([
        sb.from("exams_with_state").select("slug,batch_id,updated_at,state,results_published_at"),
        sb.from("public_batches").select("id,slug").eq("status", "published"),
      ]);
      const slug = new Map((b ?? []).map((x) => [x.id, x.slug]));
      return (ex ?? []).filter((x) => slug.has(x.batch_id as string)).flatMap((x) => {
        const base = `/batches/${slug.get(x.batch_id as string)}/exams/${x.slug}`;
        return [e(base, x.updated_at, "daily", 0.7), ...(x.results_published_at ? [e(`${base}/merit-list`, x.results_published_at, "weekly", 0.5)] : [])];
      });
    }
    case "quiz": {
      const counts = await getQuestionCounts();
      const has = new Set(counts.filter((c) => c.total > 0).map((c) => c.id));
      const [{ data: s }, { data: c }, { data: t }, { data: sets }] = await Promise.all([
        sb.from("subjects").select("id,slug,updated_at,status"),
        sb.from("chapters").select("id,slug,subject_id,updated_at"),
        sb.from("topics").select("id,slug,chapter_id,updated_at"),
        sb.from("practice_sets").select("subject_id,chapter_id,topic_id").eq("status", "published"),
      ]);
      const withSets = new Set((sets ?? []).flatMap((x) => [x.subject_id, x.chapter_id, x.topic_id]).filter(Boolean) as string[]);
      const ok = (id: string) => has.has(id) || withSets.has(id);
      const sm = new Map((s ?? []).map((x) => [x.id, x]));
      const cm = new Map((c ?? []).map((x) => [x.id, x]));
      const out: Entry[] = [];
      for (const x of s ?? []) if (ok(x.id)) out.push(e(`/quiz/${x.slug}`, x.updated_at, "weekly", 0.8));
      for (const x of c ?? []) { const subj = sm.get(x.subject_id); if (subj && ok(x.id)) out.push(e(`/quiz/${subj.slug}/${x.slug}`, x.updated_at, "weekly", 0.7)); }
      for (const x of t ?? []) { const ch = cm.get(x.chapter_id); const subj = ch && sm.get(ch.subject_id); if (ch && subj && ok(x.id)) out.push(e(`/quiz/${subj.slug}/${ch.slug}/${x.slug}`, x.updated_at, "weekly", 0.6)); }
      return out;
    }
    case "question-bank": {
      const counts = await getQuestionCounts();
      const withSamples = new Set(counts.filter((c) => c.level === "chapter" && c.public_samples > 0).map((c) => c.id));
      const [{ data: s }, { data: c }] = await Promise.all([sb.from("subjects").select("id,slug"), sb.from("chapters").select("id,slug,subject_id,updated_at")]);
      const sm = new Map((s ?? []).map((x) => [x.id, x.slug]));
      return (c ?? []).filter((x) => withSamples.has(x.id) && sm.has(x.subject_id)).map((x) => e(`/question-bank/${sm.get(x.subject_id)}/${x.slug}`, x.updated_at, "weekly", 0.6));
    }
    case "prep": {
      const { data } = await sb.from("prep_hubs").select("slug,updated_at,status,intro_html").in("status", ["active", "coming_soon"]);
      return (data ?? []).filter((h) => h.status === "active" || h.intro_html).map((h) => e(`/prep/${h.slug}`, h.updated_at, "weekly", 0.8));
    }
    case "posts": {
      const { data } = await sb.from("posts").select("slug,updated_at,published_at").eq("status", "published");
      return (data ?? []).map((p) => e(`/blog/${p.slug}`, p.updated_at ?? p.published_at, "monthly", 0.6));
    }
    default:
      return [];
  }
}
