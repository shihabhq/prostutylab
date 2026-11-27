// Field definitions for the generic CRUD screens. Shared by client forms and server actions (no secrets here).
import { TAGS } from "@/shared/cache-tags";

export type FieldType =
  | "text" | "textarea" | "number" | "bool" | "select" | "slug" | "datetime" | "date" | "rich" | "strings" | "faq" | "pattern"
  | "image" | "relation" | "multirel";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: [string, string][];
  /** relation / multirel: key in the `relations` map passed to the form */
  rel?: string;
  hint?: string;
  def?: unknown;
  list?: boolean;
  full?: boolean;
}

export type Min = "moderator" | "admin";
export interface Resource {
  key: string;
  table: string;
  singular: string;
  plural: string;
  min: Min;
  fields: Field[];
  order: { col: string; asc?: boolean };
  tags: string[];
  /** rich fields store both `${name}_json` and `${name}_html`; htmlOnly stores only html */
  titleField: string;
}

const STATUS: [string, string][] = [["active", "Active"], ["coming_soon", "Coming soon"], ["hidden", "Hidden"]];
const seo: Field[] = [
  { name: "seo_title", label: "SEO title", type: "text", hint: "Bengali, ≈50–60 characters" },
  { name: "seo_description", label: "SEO description", type: "textarea", hint: "120–160 characters" },
];

export const RESOURCES: Record<string, Resource> = {
  categories: {
    key: "categories", table: "exam_categories", singular: "category", plural: "Exam categories", min: "moderator", titleField: "name_bn",
    order: { col: "sort_order" }, tags: [TAGS.taxonomy, TAGS.batches],
    fields: [
      { name: "name_bn", label: "Name (Bengali)", type: "text", required: true, list: true },
      { name: "name_en", label: "Name (English)", type: "text" },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "status", label: "Status", type: "select", options: STATUS, def: "active", list: true },
      { name: "sort_order", label: "Order", type: "number", def: 0 },
      { name: "icon", label: "Icon (lucide name)", type: "text" },
      { name: "description_bn", label: "Description (Bengali)", type: "textarea", full: true },
      ...seo,
    ],
  },
  subjects: {
    key: "subjects", table: "subjects", singular: "subject", plural: "Subjects", min: "moderator", titleField: "name_bn",
    order: { col: "sort_order" }, tags: [TAGS.taxonomy, TAGS.questionBank],
    fields: [
      { name: "name_bn", label: "Name (Bengali)", type: "text", required: true, list: true },
      { name: "name_en", label: "Name (English)", type: "text" },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "level", label: "Level", type: "select", options: [["", "—"], ["ssc", "SSC"], ["hsc", "HSC"], ["admission", "Admission"], ["job", "Job"], ["general", "General"]] },
      { name: "status", label: "Status", type: "select", options: STATUS, def: "coming_soon", list: true },
      { name: "sort_order", label: "Order", type: "number", def: 0 },
      { name: "icon", label: "Icon (lucide name)", type: "text", hint: "e.g. atom, flask-conical, sigma, dna, languages, globe-2" },
      { name: "description_bn", label: "Hub description (Bengali, shown on the SEO page)", type: "textarea", full: true },
      ...seo,
    ],
  },
  chapters: {
    key: "chapters", table: "chapters", singular: "chapter", plural: "Chapters", min: "moderator", titleField: "name_bn",
    order: { col: "sort_order" }, tags: [TAGS.taxonomy, TAGS.questionBank],
    fields: [
      { name: "subject_id", label: "Subject", type: "relation", rel: "subjects", required: true },
      { name: "chapter_number", label: "Chapter no.", type: "number", list: true },
      { name: "name_bn", label: "Name (Bengali)", type: "text", required: true, list: true },
      { name: "name_en", label: "Name (English)", type: "text" },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "status", label: "Status", type: "select", options: STATUS, def: "coming_soon", list: true },
      { name: "sort_order", label: "Order", type: "number", def: 0 },
      { name: "description_bn", label: "Description (Bengali)", type: "textarea", full: true },
      ...seo,
    ],
  },
  topics: {
    key: "topics", table: "topics", singular: "topic", plural: "Topics", min: "moderator", titleField: "name_bn",
    order: { col: "sort_order" }, tags: [TAGS.taxonomy, TAGS.questionBank],
    fields: [
      { name: "chapter_id", label: "Chapter", type: "relation", rel: "chapters", required: true },
      { name: "name_bn", label: "Name (Bengali)", type: "text", required: true, list: true },
      { name: "name_en", label: "Name (English)", type: "text" },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "status", label: "Status", type: "select", options: STATUS, def: "coming_soon", list: true },
      { name: "sort_order", label: "Order", type: "number", def: 0 },
      { name: "description_bn", label: "Description (Bengali)", type: "textarea", full: true },
      ...seo,
    ],
  },
  practice: {
    key: "practice", table: "practice_sets", singular: "practice set", plural: "Practice sets", min: "moderator", titleField: "title",
    order: { col: "created_at", asc: false }, tags: [TAGS.practice, TAGS.batches],
    fields: [
      { name: "title", label: "Title (Bengali)", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "kind", label: "Kind", type: "select", options: [["topic", "Topic"], ["chapter", "Chapter"], ["subject", "Subject"], ["mixed", "Mixed"], ["past_paper", "Past paper"], ["batch_practice", "Batch practice"]], def: "topic", list: true },
      { name: "access", label: "Access", type: "select", options: [["free", "Free (logged in)"], ["batch", "Batch members"], ["subscription", "Subscribers"]], def: "subscription", list: true },
      { name: "status", label: "Status", type: "select", options: [["draft", "Draft"], ["coming_soon", "Coming soon"], ["published", "Published"], ["hidden", "Hidden"]], def: "draft", list: true },
      { name: "selection", label: "Question selection", type: "select", options: [["fixed", "Fixed list"], ["random_from_scope", "Random from scope"]], def: "fixed" },
      { name: "question_count", label: "Questions (random sets)", type: "number", hint: "How many to draw each attempt" },
      { name: "duration_minutes", label: "Duration (minutes)", type: "number", hint: "Empty = untimed" },
      { name: "negative_marks_per_wrong", label: "Negative marks per wrong", type: "number", def: 0 },
      { name: "batch_id", label: "Batch (optional)", type: "relation", rel: "batches" },
      { name: "subject_id", label: "Subject scope", type: "relation", rel: "subjects" },
      { name: "chapter_id", label: "Chapter scope", type: "relation", rel: "chapters" },
      { name: "topic_id", label: "Topic scope", type: "relation", rel: "topics" },
      ...seo,
    ],
  },
  plans: {
    key: "plans", table: "plans", singular: "plan", plural: "Subscription plans", min: "admin", titleField: "name_bn",
    order: { col: "sort_order" }, tags: [TAGS.settings, TAGS.batches],
    fields: [
      { name: "name_bn", label: "Name (Bengali)", type: "text", required: true, list: true },
      { name: "duration_days", label: "Duration (days)", type: "number", required: true, def: 30, list: true },
      { name: "price_bdt", label: "Price (BDT)", type: "number", required: true, list: true },
      { name: "is_active", label: "Active", type: "bool", def: true, list: true },
      { name: "sort_order", label: "Order", type: "number", def: 0 },
    ],
  },
  instructors: {
    key: "instructors", table: "instructors", singular: "instructor", plural: "Instructors", min: "admin", titleField: "name",
    order: { col: "name" }, tags: [TAGS.instructors, TAGS.batches],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", required: true },
      { name: "designation", label: "Designation", type: "text", list: true },
      { name: "institution", label: "Institution", type: "text" },
      { name: "photo_url", label: "Photo", type: "image" },
      { name: "is_active", label: "Active", type: "bool", def: true, list: true },
      { name: "bio", label: "Bio", type: "rich", full: true },
    ],
  },
  announcements: {
    key: "announcements", table: "announcements", singular: "announcement", plural: "Announcements", min: "admin", titleField: "title",
    order: { col: "starts_at", asc: false }, tags: [TAGS.batches],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "batch_id", label: "Batch (empty = site-wide)", type: "relation", rel: "batches", list: true },
      { name: "starts_at", label: "Starts", type: "datetime", required: true, list: true },
      { name: "ends_at", label: "Ends (optional)", type: "datetime" },
      { name: "link", label: "Link", type: "text" },
      { name: "body", label: "Text", type: "textarea", full: true },
    ],
  },
  posts: {
    key: "posts", table: "posts", singular: "post", plural: "Blog posts", min: "moderator", titleField: "title",
    order: { col: "created_at", asc: false }, tags: [TAGS.posts],
    fields: [
      { name: "title", label: "Title (Bengali)", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", required: true },
      { name: "category", label: "Category", type: "select", options: [["guide", "Guide"], ["news", "News"], ["tips", "Tips"], ["circular", "Circular"]], def: "guide", list: true },
      { name: "status", label: "Status", type: "select", options: [["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]], def: "draft", list: true },
      { name: "published_at", label: "Publish date", type: "datetime", list: true },
      { name: "author_name", label: "Author name", type: "text" },
      { name: "cover_url", label: "Cover image", type: "image" },
      { name: "excerpt", label: "Excerpt", type: "textarea", full: true },
      { name: "body", label: "Body", type: "rich", full: true },
      { name: "tags", label: "Tags (one per line)", type: "strings" },
      { name: "related_batch_ids", label: "Related batches", type: "multirel", rel: "batches", full: true },
      { name: "related_subject_ids", label: "Related subjects", type: "multirel", rel: "subjects", full: true },
      ...seo,
    ],
  },
  prep: {
    key: "prep", table: "prep_hubs", singular: "prep hub", plural: "Exam prep hubs", min: "moderator", titleField: "title",
    order: { col: "created_at", asc: false }, tags: [TAGS.prep],
    fields: [
      { name: "title", label: "Title (Bengali)", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", required: true, list: true },
      { name: "status", label: "Status", type: "select", options: [["hidden", "Hidden"], ["coming_soon", "Coming soon"], ["active", "Active"]], def: "hidden", list: true },
      { name: "intro", label: "Introduction (only verified facts)", type: "rich", full: true },
      { name: "exam_pattern", label: "Exam pattern", type: "pattern", full: true },
      { name: "batch_ids", label: "Batches", type: "multirel", rel: "batches", full: true },
      { name: "practice_set_ids", label: "Practice sets", type: "multirel", rel: "practice", full: true },
      { name: "post_ids", label: "Guides", type: "multirel", rel: "posts", full: true },
      { name: "faq", label: "FAQ", type: "faq", full: true },
      ...seo,
    ],
  },
  redirects: {
    key: "redirects", table: "slug_redirects", singular: "redirect", plural: "Slug redirects", min: "admin", titleField: "old_path",
    order: { col: "created_at", asc: false }, tags: [TAGS.settings],
    fields: [
      { name: "old_path", label: "Old path", type: "text", required: true, list: true, hint: "e.g. /batches/old-slug" },
      { name: "new_path", label: "New path", type: "text", required: true, list: true },
    ],
  },
};

// Batch fields (used by the batch editor, which composes the same form)
export const BATCH_FIELDS: Field[] = [
  { name: "title_bn", label: "Title (Bengali)", type: "text", required: true },
  { name: "title_en", label: "Title (English)", type: "text", hint: "Used to suggest the slug" },
  { name: "slug", label: "Slug", type: "slug", required: true },
  { name: "subtitle", label: "Subtitle", type: "text", full: true },
  { name: "category_id", label: "Category", type: "relation", rel: "categories" },
  { name: "status", label: "Status", type: "select", options: [["draft", "Draft"], ["coming_soon", "Coming soon"], ["published", "Published"], ["archived", "Archived"]], def: "draft" },
  { name: "price_bdt", label: "Price (BDT)", type: "number", required: true, def: 0 },
  { name: "compare_at_price_bdt", label: "Compare-at price (shows a discount)", type: "number" },
  { name: "total_exams", label: "Total exams", type: "number", def: 0 },
  { name: "start_date", label: "Start date", type: "date" },
  { name: "end_date", label: "End date", type: "date" },
  { name: "enrollment_open", label: "Enrollment open", type: "bool", def: true },
  { name: "is_featured", label: "Featured on home", type: "bool", def: false },
  { name: "sort_order", label: "Order", type: "number", def: 0 },
  { name: "banner_url", label: "Banner (16:9)", type: "image", full: true },
  { name: "og_image_url", label: "Social image (1200×630)", type: "image", full: true },
  { name: "whatsapp_community_url", label: "WhatsApp community link (members only)", type: "text", full: true },
  { name: "highlights", label: "Highlights (one per line)", type: "strings", full: true },
  { name: "description", label: "Description", type: "rich", full: true },
  { name: "prizes", label: "Prizes (optional)", type: "rich", full: true },
  { name: "faq", label: "FAQ", type: "faq", full: true },
  { name: "seo_title", label: "SEO title", type: "text" },
  { name: "seo_description", label: "SEO description", type: "textarea" },
];

export const EXAM_FIELDS: Field[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "slug", label: "Slug", type: "slug", required: true },
  { name: "starts_at", label: "Starts at (Dhaka time)", type: "datetime", required: true },
  { name: "ends_at", label: "Ends at (hard end)", type: "datetime", required: true, hint: "Attempts auto-submit by this time" },
  { name: "duration_minutes", label: "Duration (minutes)", type: "number", required: true, def: 30 },
  { name: "marks_per_question", label: "Marks per question", type: "number", def: 1 },
  { name: "negative_marks_per_wrong", label: "Negative marks per wrong", type: "number", def: 0, hint: "e.g. 0.25" },
  { name: "pass_marks", label: "Pass marks (optional)", type: "number" },
  { name: "status", label: "Status", type: "select", options: [["draft", "Draft"], ["scheduled", "Scheduled"], ["cancelled", "Cancelled"]], def: "draft" },
  { name: "shuffle_questions", label: "Shuffle questions", type: "bool", def: true },
  { name: "shuffle_options", label: "Shuffle options", type: "bool", def: true },
  { name: "allow_late_start", label: "Allow late start", type: "bool", def: true },
  { name: "available_as_practice_after_results", label: "Practice after results", type: "bool", def: true },
  { name: "syllabus_text", label: "Syllabus", type: "textarea", full: true },
  { name: "description", label: "Description", type: "rich", full: true, hint: "Shown on the public exam page" },
  { name: "instructions", label: "Instructions", type: "rich", full: true },
];

/** Dhaka has no DST: fixed +06:00 */
export const fromDhakaInput = (v: string) => (v ? new Date(`${v.length === 16 ? v + ":00" : v}+06:00`).toISOString() : null);
export const toDhakaInput = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 6 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
};
