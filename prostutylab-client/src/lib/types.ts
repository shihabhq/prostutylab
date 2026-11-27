import type { Database } from "@/shared/database.types";

export type Tables = Database["public"]["Tables"];
export type Row<T extends keyof Tables> = Tables[T]["Row"];

// Views come back with nullable columns from the generator; these are the real shapes.
export interface PublicBatch {
  id: string; slug: string; title_bn: string; title_en: string | null; subtitle: string | null;
  category_id: string | null; banner_url: string | null; og_image_url: string | null;
  description_html: string | null; highlights: string[]; total_exams: number;
  start_date: string | null; end_date: string | null; price_bdt: number; compare_at_price_bdt: number | null;
  prizes_html: string | null; faq: { q: string; a: string }[]; status: "published" | "coming_soon";
  is_featured: boolean; enrollment_open: boolean; seo_title: string | null; seo_description: string | null;
  sort_order: number; created_at: string; updated_at: string | null;
}

export type ExamState = "draft" | "scheduled" | "live" | "ended" | "results_published" | "cancelled";
export interface ExamWithState {
  id: string; batch_id: string; title: string; slug: string; description_html: string | null;
  instructions_html: string | null; syllabus_text: string | null; starts_at: string; ends_at: string;
  duration_minutes: number; marks_per_question: number; negative_marks_per_wrong: number; pass_marks: number | null;
  shuffle_questions: boolean; shuffle_options: boolean; allow_late_start: boolean;
  available_as_practice_after_results: boolean; status: string; results_published_at: string | null;
  updated_at: string | null; state: ExamState; question_count: number;
}

export interface SampleQuestion {
  id: string; subject_id: string; chapter_id: string | null; topic_id: string | null; difficulty: "easy" | "medium" | "hard";
  stem_html: string; stem_text: string; explanation_html: string | null; explanation_text: string | null;
  explanation_image_urls: string[]; source_label: string | null; source_year: number | null; source_kind: string; updated_at: string | null;
}
export interface SampleOption { id: string; question_id: string; position: number; content_html: string; content_text: string; image_url: string | null; is_correct: boolean }

export type Category = Row<"exam_categories">;
export type Subject = Row<"subjects">;
export type Chapter = Row<"chapters">;
export type Topic = Row<"topics">;
export type PracticeSet = Row<"practice_sets">;
export type Instructor = Row<"instructors">;
export type Post = Row<"posts">;
export type PrepHub = Row<"prep_hubs">;
export type Plan = Row<"plans">;

export interface LeaderRow { rank: number; display_name: string; institution: string | null; score: number; extra: number | null; is_me: boolean }
