import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { TAGS } from "@/shared/cache-tags";
import { ADMIN_WHATSAPP_ENV } from "@/lib/site";
import type {
  Category, Chapter, ExamWithState, Instructor, LeaderRow, Plan, Post, PracticeSet, PrepHub, PublicBatch,
  SampleOption, SampleQuestion, Subject, Topic,
} from "@/lib/types";

const HOUR = 3600;

function cached<T>(key: string[], tags: string[], fn: () => Promise<T>, revalidate = HOUR): Promise<T> {
  return unstable_cache(fn, key, { tags, revalidate })();
}
function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data as T;
}

// ---------- settings ----------
export interface SiteSettings {
  admin_whatsapp: string;
  default_community_url: string | null;
  bkash_instructions: string;
  support_email: string | null;
  support_phone: string | null;
  social: { facebook?: string; youtube?: string; telegram?: string; instagram?: string };
  maintenance_banner: string | null;
  featured_batch_ids: string[];
  default_seo_description: string | null;
}

export const getSettings = (): Promise<SiteSettings> =>
  cached(["settings"], [TAGS.settings], async () => {
    const sb = createPublicClient();
    const rows = must(await sb.from("site_settings").select("key,value"), "settings") as { key: string; value: unknown }[];
    const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const str = (k: string) => (typeof m[k] === "string" && (m[k] as string).trim() ? (m[k] as string).trim() : null);
    return {
      admin_whatsapp: (str("admin_whatsapp") ?? ADMIN_WHATSAPP_ENV).replace(/\D/g, ""),
      default_community_url: str("default_community_url"),
      bkash_instructions: str("bkash_instructions") ?? "",
      support_email: str("support_email"),
      support_phone: str("support_phone"),
      social: (m.social as SiteSettings["social"]) ?? {},
      maintenance_banner: str("maintenance_banner"),
      featured_batch_ids: Array.isArray(m.featured_batch_ids) ? (m.featured_batch_ids as string[]) : [],
      default_seo_description: str("default_seo_description"),
    };
  });

// ---------- catalogue ----------
export const getCategories = (): Promise<Category[]> =>
  cached(["categories"], [TAGS.taxonomy], async () =>
    must(await createPublicClient().from("exam_categories").select("*").in("status", ["active", "coming_soon"]).order("sort_order"), "categories"));

export const getBatches = (): Promise<PublicBatch[]> =>
  cached(["batches"], [TAGS.batches], async () => {
    const res = await createPublicClient().from("public_batches").select("*").order("sort_order").order("created_at", { ascending: false });
    return must(res, "batches") as unknown as PublicBatch[];
  });

export interface BatchDetail {
  batch: PublicBatch;
  category: Category | null;
  instructors: (Instructor & { role_label: string | null })[];
  curriculum: { id: string; position: number; title: string; description: string | null; subject_ids: string[]; exam_id: string | null }[];
  exams: ExamWithState[];
  practiceSets: PracticeSet[];
  related: PublicBatch[];
}

export const getBatchDetail = (slug: string): Promise<BatchDetail | null> =>
  cached(["batch", slug], [TAGS.batches, TAGS.batch(slug), TAGS.exams], async () => {
    const sb = createPublicClient();
    const bRes = await sb.from("public_batches").select("*").eq("slug", slug).maybeSingle();
    const batch = must(bRes, "batch") as unknown as PublicBatch | null;
    if (!batch) return null;
    const [cat, inst, cur, exams, sets, rel] = await Promise.all([
      batch.category_id ? sb.from("exam_categories").select("*").eq("id", batch.category_id).maybeSingle() : Promise.resolve({ data: null, error: null }),
      sb.from("batch_instructors").select("role_label, sort_order, instructors(*)").eq("batch_id", batch.id).order("sort_order"),
      sb.from("batch_curriculum_items").select("id, position, title, description, subject_ids, exam_id").eq("batch_id", batch.id).order("position"),
      sb.from("exams_with_state").select("*").eq("batch_id", batch.id).order("starts_at"),
      sb.from("practice_sets").select("*").eq("batch_id", batch.id).in("status", ["published", "coming_soon"]).order("created_at"),
      sb.from("public_batches").select("*").neq("id", batch.id).eq("status", "published").order("sort_order").limit(3),
    ]);
    const instructors = (must(inst, "batch instructors") as unknown as { role_label: string | null; instructors: Instructor | null }[])
      .filter((i) => i.instructors && i.instructors.is_active)
      .map((i) => ({ ...(i.instructors as Instructor), role_label: i.role_label }));
    return {
      batch,
      category: cat.data as Category | null,
      instructors,
      curriculum: must(cur, "curriculum") as BatchDetail["curriculum"],
      exams: must(exams, "exams") as unknown as ExamWithState[],
      practiceSets: must(sets, "batch practice") as PracticeSet[],
      related: (must(rel, "related") as unknown as PublicBatch[]),
    };
  });

export const getExamPage = (batchSlug: string, examSlug: string) =>
  cached(["exam", batchSlug, examSlug], [TAGS.batches, TAGS.batch(batchSlug), TAGS.exams], async () => {
    const sb = createPublicClient();
    const b = must(await sb.from("public_batches").select("*").eq("slug", batchSlug).maybeSingle(), "batch") as unknown as PublicBatch | null;
    if (!b) return null;
    const e = must(await sb.from("exams_with_state").select("*").eq("batch_id", b.id).eq("slug", examSlug).maybeSingle(), "exam") as unknown as ExamWithState | null;
    if (!e) return null;
    return { batch: b, exam: e };
  });

export const getUpcomingExams = (limit = 6) =>
  cached(["upcoming-exams", String(limit)], [TAGS.exams, TAGS.batches], async () => {
    const sb = createPublicClient();
    const nowIso = new Date().toISOString();
    const exams = must(
      await sb.from("exams_with_state").select("*").in("status", ["scheduled", "live"]).gte("ends_at", nowIso).order("starts_at").limit(limit),
      "upcoming",
    ) as unknown as ExamWithState[];
    if (!exams.length) return [];
    const ids = [...new Set(exams.map((e) => e.batch_id))];
    const batches = must(await sb.from("public_batches").select("id,slug,title_bn").in("id", ids), "upcoming batches") as unknown as Pick<PublicBatch, "id" | "slug" | "title_bn">[];
    const bm = new Map(batches.map((b) => [b.id, b]));
    return exams.filter((e) => bm.has(e.batch_id)).map((e) => ({ ...e, batch: bm.get(e.batch_id)! }));
  }, 300);

// ---------- taxonomy ----------
export const getSubjects = (): Promise<Subject[]> =>
  cached(["subjects"], [TAGS.taxonomy], async () =>
    must(await createPublicClient().from("subjects").select("*").in("status", ["active", "coming_soon"]).order("sort_order"), "subjects"));

export const getQuestionCounts = (): Promise<{ level: string; id: string; total: number; public_samples: number }[]> =>
  cached(["question-counts"], [TAGS.questionBank, TAGS.taxonomy], async () => {
    const rows = must(await createPublicClient().rpc("get_question_counts"), "counts") as { level: string; id: string; total: number; public_samples: number }[];
    return rows.map((r) => ({ ...r, total: Number(r.total), public_samples: Number(r.public_samples) }));
  });

export const getPracticeSetCounts = (): Promise<Record<string, number>> =>
  cached(["practice-counts"], [TAGS.practice, TAGS.questionBank], async () => {
    const rows = must(await createPublicClient().rpc("get_practice_set_counts"), "pcounts") as { id: string; total: number }[];
    return Object.fromEntries(rows.map((r) => [r.id, Number(r.total)]));
  });

export const getSubjectPage = (slug: string) =>
  cached(["subject", slug], [TAGS.taxonomy, TAGS.practice, TAGS.questionBank], async () => {
    const sb = createPublicClient();
    const subject = must(await sb.from("subjects").select("*").eq("slug", slug).in("status", ["active", "coming_soon"]).maybeSingle(), "subject") as Subject | null;
    if (!subject) return null;
    const [chapters, sets] = await Promise.all([
      sb.from("chapters").select("*").eq("subject_id", subject.id).in("status", ["active", "coming_soon"]).order("sort_order").order("chapter_number"),
      sb.from("practice_sets").select("*").eq("subject_id", subject.id).in("status", ["published", "coming_soon"]).order("created_at"),
    ]);
    return { subject, chapters: must(chapters, "chapters"), practiceSets: must(sets, "subject sets") as PracticeSet[] };
  });

export const getChapterPage = (subjectSlug: string, chapterSlug: string) =>
  cached(["chapter", subjectSlug, chapterSlug], [TAGS.taxonomy, TAGS.practice, TAGS.questionBank], async () => {
    const sb = createPublicClient();
    const subject = must(await sb.from("subjects").select("*").eq("slug", subjectSlug).in("status", ["active", "coming_soon"]).maybeSingle(), "subject") as Subject | null;
    if (!subject) return null;
    const chapter = must(await sb.from("chapters").select("*").eq("subject_id", subject.id).eq("slug", chapterSlug).in("status", ["active", "coming_soon"]).maybeSingle(), "chapter") as Chapter | null;
    if (!chapter) return null;
    const [topics, sets] = await Promise.all([
      sb.from("topics").select("*").eq("chapter_id", chapter.id).in("status", ["active", "coming_soon"]).order("sort_order"),
      sb.from("practice_sets").select("*").eq("chapter_id", chapter.id).in("status", ["published", "coming_soon"]).order("created_at"),
    ]);
    return { subject, chapter, topics: must(topics, "topics") as Topic[], practiceSets: must(sets, "chapter sets") as PracticeSet[] };
  });

export const getTopicPage = (subjectSlug: string, chapterSlug: string, topicSlug: string) =>
  cached(["topic", subjectSlug, chapterSlug, topicSlug], [TAGS.taxonomy, TAGS.practice, TAGS.questionBank], async () => {
    const base = await getChapterPage(subjectSlug, chapterSlug);
    if (!base) return null;
    const sb = createPublicClient();
    const topic = must(await sb.from("topics").select("*").eq("chapter_id", base.chapter.id).eq("slug", topicSlug).in("status", ["active", "coming_soon"]).maybeSingle(), "topic") as Topic | null;
    if (!topic) return null;
    const sets = must(await sb.from("practice_sets").select("*").eq("topic_id", topic.id).in("status", ["published", "coming_soon"]).order("created_at"), "topic sets") as PracticeSet[];
    return { ...base, topic, siblings: base.topics, practiceSets: sets };
  });

export const getSampleQuestions = (scope: { subjectId?: string; chapterId?: string; topicId?: string }, page = 1, pageSize = 10) =>
  cached(["samples", scope.subjectId ?? "", scope.chapterId ?? "", scope.topicId ?? "", String(page), String(pageSize)], [TAGS.questionBank], async () => {
    const sb = createPublicClient();
    let q = sb.from("public_sample_questions").select("*", { count: "exact" });
    if (scope.topicId) q = q.eq("topic_id", scope.topicId);
    else if (scope.chapterId) q = q.eq("chapter_id", scope.chapterId);
    else if (scope.subjectId) q = q.eq("subject_id", scope.subjectId);
    const res = await q.order("updated_at", { ascending: false }).order("id").range((page - 1) * pageSize, page * pageSize - 1);
    const questions = must(res, "samples") as unknown as SampleQuestion[];
    if (!questions.length) return { questions: [], options: {} as Record<string, SampleOption[]>, total: res.count ?? 0 };
    const opts = must(await sb.from("public_sample_options").select("*").in("question_id", questions.map((x) => x.id)).order("position"), "sample options") as unknown as SampleOption[];
    const options: Record<string, SampleOption[]> = {};
    for (const o of opts) (options[o.question_id] ??= []).push(o);
    return { questions, options, total: res.count ?? questions.length };
  });

// ---------- content ----------
export const getPosts = (limit = 50): Promise<Post[]> =>
  cached(["posts", String(limit)], [TAGS.posts], async () =>
    must(await createPublicClient().from("posts").select("id,slug,title,excerpt,cover_url,category,tags,author_name,published_at,updated_at,seo_title,seo_description,status,created_at,related_batch_ids,related_subject_ids,author_id,body_html,body_json")
      .eq("status", "published").order("published_at", { ascending: false }).limit(limit), "posts") as Post[]);

export const getPost = (slug: string): Promise<Post | null> =>
  cached(["post", slug], [TAGS.posts, TAGS.post(slug)], async () =>
    must(await createPublicClient().from("posts").select("*").eq("slug", slug).eq("status", "published").maybeSingle(), "post") as Post | null);

export const getPrepHub = (slug: string) =>
  cached(["prep", slug], [TAGS.prep, TAGS.batches, TAGS.posts, TAGS.practice], async () => {
    const sb = createPublicClient();
    const hub = must(await sb.from("prep_hubs").select("*").eq("slug", slug).in("status", ["active", "coming_soon"]).maybeSingle(), "prep") as PrepHub | null;
    if (!hub) return null;
    const [batches, sets, posts] = await Promise.all([
      hub.batch_ids.length ? sb.from("public_batches").select("*").in("id", hub.batch_ids) : Promise.resolve({ data: [], error: null }),
      hub.practice_set_ids.length ? sb.from("practice_sets").select("*").in("id", hub.practice_set_ids).eq("status", "published") : Promise.resolve({ data: [], error: null }),
      hub.post_ids.length ? sb.from("posts").select("id,slug,title,excerpt,category,published_at").in("id", hub.post_ids).eq("status", "published") : Promise.resolve({ data: [], error: null }),
    ]);
    return {
      hub,
      batches: (batches.data ?? []) as unknown as PublicBatch[],
      sets: (sets.data ?? []) as PracticeSet[],
      posts: (posts.data ?? []) as Pick<Post, "id" | "slug" | "title" | "excerpt" | "category" | "published_at">[],
    };
  });

export const getPrepHubs = () =>
  cached(["prep-hubs"], [TAGS.prep], async () =>
    must(await createPublicClient().from("prep_hubs").select("id,slug,title,status,updated_at,seo_description").in("status", ["active", "coming_soon"]), "prep hubs"));

export const getInstructors = (): Promise<Instructor[]> =>
  cached(["instructors"], [TAGS.instructors], async () =>
    must(await createPublicClient().from("instructors").select("*").eq("is_active", true).order("name"), "instructors") as Instructor[]);

export const getInstructor = (slug: string) =>
  cached(["instructor", slug], [TAGS.instructors, TAGS.batches], async () => {
    const sb = createPublicClient();
    const ins = must(await sb.from("instructors").select("*").eq("slug", slug).eq("is_active", true).maybeSingle(), "instructor") as Instructor | null;
    if (!ins) return null;
    const links = must(await sb.from("batch_instructors").select("batch_id").eq("instructor_id", ins.id), "links") as { batch_id: string }[];
    const batches = links.length
      ? (must(await sb.from("public_batches").select("*").in("id", links.map((l) => l.batch_id)), "ins batches") as unknown as PublicBatch[])
      : [];
    return { instructor: ins, batches };
  });

export const getPlans = (): Promise<Plan[]> =>
  cached(["plans"], [TAGS.settings, TAGS.batches], async () =>
    must(await createPublicClient().from("plans").select("*").eq("is_active", true).order("sort_order"), "plans") as Plan[]);

export const getPublicStats = () =>
  cached(["stats"], [TAGS.questionBank, TAGS.batches, TAGS.exams], async () => {
    const r = must(await createPublicClient().rpc("get_public_stats"), "stats") as { questions: number; subjects: number; batches: number; exams: number; students: number };
    return r;
  }, 900);

// ---------- leaderboards ----------
export const getLeaderboard = (scope: "exam" | "batch" | "global_weekly", id: string | null, limit = 50): Promise<LeaderRow[]> =>
  cached(["lb", scope, id ?? "all", String(limit)], [TAGS.leaderboard(scope, id ?? "all"), TAGS.leaderboard("all")], async () => {
    const res = await createPublicClient().rpc("get_leaderboard", { p_scope: scope, p_id: id ?? undefined, p_limit: limit });
    return (must(res, "leaderboard") as LeaderRow[]).map((r) => ({ ...r, rank: Number(r.rank), score: Number(r.score), extra: r.extra === null ? null : Number(r.extra), is_me: false }));
  }, 600);

// ---------- misc ----------
export const getRedirectFor = (path: string) =>
  cached(["redirect", path], [TAGS.settings], async () => {
    const r = must(await createPublicClient().from("slug_redirects").select("new_path").eq("old_path", path).maybeSingle(), "redirect");
    return (r as { new_path: string } | null)?.new_path ?? null;
  }, 600);

export const categoryName = (cats: Category[], id: string | null) => cats.find((c) => c.id === id)?.name_bn ?? null;
