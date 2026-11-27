// GENERATED FROM /shared. DO NOT EDIT HERE.
import { z } from "zod";
import { toEnDigits } from "./format";

const emptyToUndef = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optionalText = (max = 200) => z.preprocess(emptyToUndef, z.string().trim().max(max).optional());

/** Bangladeshi mobile: 01XXXXXXXXX, optionally with +88 / 88 */
export const bdPhone = z
  .string()
  .trim()
  .transform((v) => toEnDigits(v).replace(/[\s-]/g, ""))
  .refine((v) => /^(?:\+?88)?01[3-9]\d{8}$/.test(v), "সঠিক মোবাইল নম্বর দাও (যেমন ০১৭XXXXXXXX)")
  .transform((v) => v.replace(/^\+?88/, ""));

const year = z.preprocess(
  (v) => (typeof v === "string" ? (v.trim() === "" ? undefined : Number(toEnDigits(v))) : v),
  z.number().int().min(2000).max(2100).optional(),
);

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "নাম লেখো").max(80),
  email: z.string().trim().toLowerCase().pipe(z.email("সঠিক ইমেইল দাও")),
  password: z.string().min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে").max(72),
  phone: bdPhone,
  institution: optionalText(120),
  hsc_batch: year,
  ssc_batch: year,
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("সঠিক ইমেইল দাও")),
  password: z.string().min(1, "পাসওয়ার্ড দাও"),
});

export const forgotSchema = z.object({ email: z.string().trim().toLowerCase().pipe(z.email("সঠিক ইমেইল দাও")) });
export const resetSchema = z.object({ password: z.string().min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে").max(72) });

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(80),
  display_name: optionalText(60),
  phone: bdPhone,
  whatsapp: z.preprocess(emptyToUndef, bdPhone.optional()),
  institution: optionalText(120),
  district: optionalText(60),
  hsc_batch: year,
  ssc_batch: year,
  show_on_leaderboard: z.boolean(),
});

export const purchaseRequestSchema = z
  .object({
    item_type: z.enum(["batch", "plan"]),
    batch_id: z.string().uuid().optional(),
    plan_id: z.string().uuid().optional(),
    trx_id: z.preprocess(emptyToUndef, z.string().trim().max(40).regex(/^[A-Za-z0-9]+$/, "ট্রানজেকশন আইডিতে শুধু ইংরেজি অক্ষর ও সংখ্যা থাকবে").optional()),
    note: optionalText(500),
  })
  .refine((v) => (v.item_type === "batch" ? !!v.batch_id : !!v.plan_id), "আইটেম বেছে নাও");

export const customQuizSchema = z.object({
  subject_id: z.string().uuid("বিষয় বেছে নাও"),
  chapter_ids: z.array(z.string().uuid()).default([]),
  topic_ids: z.array(z.string().uuid()).default([]),
  count: z.union([z.literal(10), z.literal(20), z.literal(30), z.literal(50)]),
  duration_minutes: z.number().int().min(1).max(240).nullable().optional(),
});

// ---------- admin ----------
export const questionOptionSchema = z.object({
  content_json: z.unknown().optional(),
  content_html: z.string().default(""),
  content_text: z.string().default(""),
  image_url: z.string().nullable().optional(),
  is_correct: z.boolean(),
});

export const questionSaveSchema = z
  .object({
    id: z.string().uuid().optional(),
    subject_id: z.string().uuid("বিষয় বেছে নাও"),
    chapter_id: z.string().uuid().nullable().optional(),
    topic_id: z.string().uuid().nullable().optional(),
    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    stem_json: z.unknown(),
    explanation_json: z.unknown().optional(),
    explanation_image_urls: z.array(z.string()).max(6).default([]),
    source_label: z.string().trim().max(120).nullable().optional(),
    source_year: z.number().int().min(1900).max(2100).nullable().optional(),
    source_kind: z.enum(["past_paper", "original", "seed_ai"]).default("original"),
    review_status: z.enum(["draft", "needs_review", "approved"]).default("draft"),
    is_public_sample: z.boolean().default(false),
    default_marks: z.number().positive().max(100).default(1),
    options: z.array(questionOptionSchema).min(2).max(6),
    force: z.boolean().optional(),
    regrade: z.boolean().optional(),
  })
  .refine((v) => v.options.filter((o) => o.is_correct).length === 1, { message: "ঠিক একটি সঠিক উত্তর বেছে নাও", path: ["options"] });
export type QuestionSaveInput = z.infer<typeof questionSaveSchema>;

export const grantSchema = z.object({
  user_id: z.string().uuid(),
  amount: z.number().int().min(0).nullable(),
  method: z.enum(["bkash_manual", "nagad_manual", "cash", "other"]),
  trx_id: z.preprocess(emptyToUndef, z.string().trim().max(40).optional()),
  note: optionalText(500),
});
