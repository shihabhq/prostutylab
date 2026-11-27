# CLAUDE.md: ProstutyLab

This file is the source of truth for building ProstutyLab. Read it fully before writing code, and re-read the relevant section before starting each phase. If something here conflicts with a library's current documentation, follow the documentation and note the change in `docs/DECISIONS.md`.

---

## 1. What we are building

**ProstutyLab** (প্রস্তুতি ল্যাব) is an online MCQ exam and quiz platform for Bangladeshi students preparing for:

- University admission tests (DU units, JU units, GST cluster, engineering cluster, medical/MBBS, agriculture cluster, and others)
- HSC and SSC exams (MCQ part)
- Competitive and job exams that are MCQ based (BCS preliminary, bank jobs, primary teacher, NTRCA and similar)

Students browse **exam batches** (for example "ঢাবি বিজ্ঞান ইউনিট প্রস্তুতি ব্যাচ" or "জাবি B ইউনিট"), and **subject, chapter and topic wise quizzes**. They sign up with email and password. Paid content is unlocked either per batch or through a monthly subscription that unlocks everything.

At launch there is **no payment gateway**. Buying works like this:

1. A logged-in student clicks "কিনুন" (Buy) on a batch or the subscription.
2. The site records a **purchase request** with a short reference code (for example `PL-7K2Q`) and opens WhatsApp with a prefilled Bengali message to the admin's number.
3. The admin talks to the student on WhatsApp and receives payment manually through bKash.
4. The admin opens the admin panel, finds the request (or the user), records the bKash transaction ID and amount, and grants the batch enrollment or subscription.
5. The student gets an email and sees the unlocked content immediately.

The data model must make it easy to add a real payment gateway (bKash PGW, SSLCommerz) later without restructuring: payments, enrollments and subscriptions are separate records.

### 1.1 Two separate apps, one database

```
prostutylab/                      <- repo root (this file lives here)
  CLAUDE.md
  .env                            <- provided by the owner. NEVER commit, NEVER print values
  .env.example                    <- you create it: variable names only, no values
  .gitignore
  docs/                           <- PROGRESS.md, DECISIONS.md, SETUP_MANUAL_STEPS.md, image-prompts.md
  supabase/
    migrations/                   <- append-only SQL migrations (single source of DB truth)
    seed/                         <- JSON seed data + seed scripts
    templates/                    <- Bengali auth email templates (HTML) to paste into Supabase
  shared/                         <- source of truth for code used by both apps (see 1.2)
  scripts/                        <- sync-env, sync-shared, gen-types, generate-image, make-admin, seed
  prostutylab-client/             <- public website + student app (Next.js), Bengali-first
  prostutylab-admin/              <- admin panel (Next.js), separate deployment
```

- Each app is an independent Next.js project with its own `package.json`, `node_modules`, build and deployment (two Vercel projects with different root directories).
- One git repository at the root.
- Planned domains (confirm with the owner, keep them in env): `prostutylab.com` for the client, `admin.prostutylab.com` for the admin.

### 1.2 Sharing code without a monorepo tool

Do not set up Turborepo, Nx or npm workspaces. Instead:

- Put shared, framework-free code in `/shared` (database types, Zod schemas, scoring helpers, Bengali number/date formatters, rich-content renderer, access-check helpers, constants).
- `scripts/sync-shared.mjs` copies `/shared` into `prostutylab-client/src/shared/` and `prostutylab-admin/src/shared/`, adding a header comment `// GENERATED FROM /shared. DO NOT EDIT HERE.` Run it after any change to `/shared` and as a `predev` / `prebuild` script in both apps.
- `scripts/gen-types.mjs` runs `supabase gen types typescript` (using the project ref or `DIRECT_URL`) and writes `shared/database.types.ts`, then runs sync-shared.

### 1.3 Environment variables

The owner places a single `.env` at the repo root containing Supabase keys (project URL, publishable key, secret key, direct and pooled database URLs), SMTP credentials, and possibly an image-generation API key.

Rules:

1. **Read the variable names only** (for example `grep -o '^[A-Z_]*' .env`). Never `cat` the file, never echo values, never paste values into code, docs, commits or chat.
2. Map whatever names exist to the names the apps expect. If a needed variable is missing, add it to `.env.example` and list it in `docs/SETUP_MANUAL_STEPS.md`; do not invent values.
3. `scripts/sync-env.mjs` reads the root `.env` and writes each app's `.env.local` with only the variables that app needs. Both `.env.local` files are git-ignored.
4. Anything prefixed `NEXT_PUBLIC_` ships to the browser. Only the Supabase URL, the publishable key, site URLs and the admin WhatsApp number may be public.
5. Server-only modules that use the secret key must `import "server-only"`.

Expected names (adapt to what the owner provides):

| Variable                                                                            | Used by                      | Notes                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                                                          | both                         |                                                                                                                                                                                           |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`                                              | both                         | `sb_publishable_...` (legacy anon key also works)                                                                                                                                         |
| `SUPABASE_SECRET_KEY`                                                               | both, server only            | `sb_secret_...` (legacy service_role also works)                                                                                                                                          |
| `DATABASE_URL`                                                                      | scripts                      | pooled connection                                                                                                                                                                         |
| `DIRECT_URL`                                                                        | scripts, migrations          | direct connection, used for `supabase db push --db-url`                                                                                                                                   |
| `SUPABASE_PROJECT_REF`, `SUPABASE_ACCESS_TOKEN`                                     | scripts only                 | needed for type generation and for `scripts/configure-auth.mjs` (section 5.6.1). Personal access token from Supabase dashboard > Account > Access Tokens. Never copied into app env files |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_SENDER_NAME` | both (server only) + scripts | the same SMTP account serves two jobs: Supabase Auth emails (configured into Supabase, section 5.6.1) and the app's own transactional emails via Nodemailer (section 5.7)                 |
| `NEXT_PUBLIC_SITE_URL`                                                              | both                         | client base URL, e.g. `https://prostutylab.com`                                                                                                                                           |
| `NEXT_PUBLIC_ADMIN_URL`                                                             | admin                        | e.g. `https://admin.prostutylab.com`                                                                                                                                                      |
| `NEXT_PUBLIC_ADMIN_WHATSAPP`                                                        | client                       | international format without `+`, e.g. `8801XXXXXXXXX`                                                                                                                                    |
| `REVALIDATE_SECRET`                                                                 | both                         | admin calls client's revalidate endpoint                                                                                                                                                  |
| `CRON_SECRET`                                                                       | client                       | protects cron routes                                                                                                                                                                      |
| `GEMINI_API_KEY` or `OPENAI_API_KEY`                                                | scripts                      | image generation (section 12)                                                                                                                                                             |
| `IMAGE_MODEL`                                                                       | scripts                      | optional override of the default image model                                                                                                                                              |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`                                | client                       | optional                                                                                                                                                                                  |

Generate random values for `REVALIDATE_SECRET` and `CRON_SECRET` into the apps' `.env.local` only if the owner has not provided them, and tell the owner to add them to the root `.env` and to Vercel.

---

## 2. Tech stack

Use current stable versions at scaffold time. Check versions with `npm view <pkg> version` and read the docs for the installed version when an API is unclear.

- **Next.js 16.x, App Router, TypeScript strict**, Turbopack. In Next.js 16 the request interception file is `proxy.ts` (formerly `middleware.ts`). Server Components by default; `"use client"` only where interaction needs it.
- **Tailwind CSS v4** (CSS-first config with `@theme` in `globals.css`). **shadcn/ui** components themed with the ProstutyLab tokens (section 9). `lucide-react` icons.
- **Supabase**: Postgres, Auth (email + password), Storage, `pg_cron`, `pg_trgm`. Clients through `@supabase/ssr` and `@supabase/supabase-js`.
- Forms: React Hook Form + Zod. Tables in admin: TanStack Table. Charts in admin: Recharts.
- Rich text: **Tiptap** (StarterKit, Underline, Subscript, Superscript, Image, Table, Mathematics with KaTeX, Placeholder). Sanitize HTML on the server with `sanitize-html` or `isomorphic-dompurify`.
- Email: Nodemailer over the owner's SMTP, templates with React Email.
- Images: `next/image`, `sharp` for processing in scripts.
- Testing: Vitest (unit), Playwright (critical end-to-end flows).
- Package manager: npm.

Do not add Prisma or another ORM. Database access goes through Supabase clients and SQL functions, with schema managed only by SQL migrations.

---

## 3. Users, roles and access

### 3.1 Roles

`profiles.role` enum: `student` (default), `moderator` (content only: questions, taxonomy, practice sets, blog), `admin` (everything except managing admins), `super_admin` (everything, including roles and destructive actions).

- Students only use the client app. Admin roles only log in to the admin app (they may also use the client app as students).
- Create the first super admin with `node scripts/make-admin.mjs <email>` after that person signs up on the client.
- A user can never change their own `role` (enforce with column privileges or a trigger, not just UI).

### 3.2 Who sees what

| Visitor type              | Can do                                                                                                                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Guest                     | Browse all public pages: home, batches (overview, description, instructors, curriculum, public exam schedule, prizes, pricing), subject/chapter/topic hubs, question bank sample pages, blog, leaderboards. Cannot take any quiz. |
| Logged in, nothing bought | Everything above, plus quizzes marked `free`. Clicking paid content opens the pricing modal.                                                                                                                                      |
| Enrolled in a batch       | That batch's WhatsApp community link, next exam countdown, scheduled exams, unlimited practice sets of that batch, results after publish, batch leaderboard.                                                                      |
| Active subscriber         | Every batch (same as enrolled, including WhatsApp links) and every paid quiz, including the custom quiz builder.                                                                                                                  |

Access is decided by SQL functions (single source of truth, reused by RLS and RPCs):

- `has_active_subscription(uid)`: a subscription row with `status = 'active'` and `now()` between `starts_at` and `ends_at`.
- `has_batch_access(uid, batch_id)`: active subscription OR an active enrollment in that batch that has not expired.
- `can_take_practice_set(uid, set_id)`: set is `free` and user is logged in, OR set belongs to a batch the user can access, OR set is `subscription` and user has an active subscription.

Mirror these in `/shared/access.ts` only for UI hints. The database decides.

---

## 4. Data model (Supabase Postgres)

All tables: `id uuid primary key default gen_random_uuid()`, `created_at timestamptz default now()`, `updated_at timestamptz` maintained by a trigger. Store all times as `timestamptz`; display in `Asia/Dhaka`. Money is `integer` in BDT (no paisa). Use Postgres enums for statuses. Add indexes for every foreign key and common filter.

### 4.1 People

- **profiles**: `id` (= `auth.users.id`), `full_name`, `display_name`, `phone`, `whatsapp`, `institution` (college/school), `hsc_batch` or `ssc_batch` (year), `district`, `avatar_url`, `role`, `show_on_leaderboard bool default true`, `admin_note text` (admin-only), `last_seen_at`. A trigger creates the row on signup using `raw_user_meta_data`.
- **instructors**: `name`, `slug`, `photo_url`, `designation`, `institution`, `bio` (rich), `is_active`.

### 4.2 Taxonomy

Every taxonomy row has `status`: `active | coming_soon | hidden`, `sort_order`, `slug` (ASCII, lowercase, hyphenated), `name_bn`, `name_en`, `description_bn` (for SEO hub pages), `seo_title`, `seo_description`, `icon` (lucide name or SVG URL).

- **exam_categories**: university admission, medical, engineering, GST cluster, HSC, SSC, BCS and jobs, etc.
- **subjects**: physics, chemistry, higher math, biology, bangla, english, ICT, general knowledge (Bangladesh), general knowledge (international), mental ability, math (job exams), etc. Optional `level` (`ssc | hsc | admission | job | general`).
- **chapters**: `subject_id`, chapter number.
- **topics**: `chapter_id`.

### 4.3 Question bank

- **questions**:
  - `subject_id`, `chapter_id`, `topic_id` (topic optional, chapter optional), `difficulty` (`easy | medium | hard`), `tags text[]`
  - `stem_json jsonb` (Tiptap document), `stem_html text` (sanitized, KaTeX pre-rendered), `stem_text text` (plain text for search, duplicate detection and SEO)
  - `explanation_json`, `explanation_html`, `explanation_text`, `explanation_image_urls text[]`
  - `source_label` (for example "ঢাবি ২০১৯-২০" for real past questions entered by admins), `source_year`, `source_kind` (`past_paper | original | seed_ai`)
  - `review_status` (`draft | needs_review | approved`), `is_public_sample bool` (can be shown on public SEO pages), `default_marks numeric default 1`
  - `created_by`, `updated_by`, `deleted_at` (soft delete), `content_hash` (normalized stem hash for duplicate detection)
  - GIN trigram index on `stem_text`.
- **question_options**: `question_id`, `position smallint`, `content_json`, `content_html`, `content_text`, `image_url`, `is_correct bool`. Default 4 options labelled ক খ গ ঘ; allow 2 to 6. Exactly one correct option (enforce in the save RPC; design so multi-correct can be added later).

Questions used in an exam that already has submitted attempts: editing text is allowed (with a warning), changing the correct option requires the "Change answer and regrade" action, which re-scores affected attempts and writes to the audit log. Deleting is a soft delete.

### 4.4 Batches

- **batches**: `slug`, `title_bn`, `title_en`, `subtitle`, `category_id`, `banner_url` (16:9), `og_image_url` (1200x630), `description_json/html` (rich), `highlights text[]`, `total_exams int`, `start_date`, `end_date`, `price_bdt`, `compare_at_price_bdt` (optional, for showing a discount), `prizes_json/html` (rich, nullable), `whatsapp_community_url` (**never exposed to non-enrolled users**), `faq jsonb` (`[{q, a}]`), `status` (`draft | coming_soon | published | archived`), `is_featured`, `enrollment_open bool`, `seo_title`, `seo_description`, `sort_order`.
- **batch_instructors**: `batch_id`, `instructor_id`, `role_label`.
- **batch_curriculum_items**: `batch_id`, `position`, `title`, `description`, `subject_ids uuid[]`, optional `exam_id` link. This is the public routine/syllabus.
- **batch_exam_slots** is not needed: the public schedule is simply the batch's exams with `status` in (`scheduled`, `live`, `ended`, `results_published`).

### 4.5 Exams (scheduled, results published later)

- **exams**: `batch_id`, `title`, `slug`, `description_html`, `instructions_html`, `syllabus_text`, `starts_at`, `ends_at` (join window), `duration_minutes`, `marks_per_question numeric default 1`, `negative_marks_per_wrong numeric default 0` (e.g. 0.25), `pass_marks` (nullable), `shuffle_questions bool default true`, `shuffle_options bool default true`, `allow_late_start bool default true`, `available_as_practice_after_results bool default true`, `status` (`draft | scheduled | live | ended | results_published | cancelled`), `results_published_at`, `created_by`.
  - Status is partly derived from time; store the admin-controlled part and compute the rest in a view `exams_with_state`.
- **exam_questions**: `exam_id`, `question_id`, `position`, `marks` (nullable: falls back to exam default).

### 4.6 Practice

- **practice_sets**: `title`, `slug`, `kind` (`batch_practice | topic | chapter | subject | mixed | past_paper`), `batch_id` (nullable), `subject_id/chapter_id/topic_id` (scope, nullable), `selection` (`fixed | random_from_scope`), `question_count` (for random), `duration_minutes` (nullable = untimed), `negative_marks_per_wrong`, `access` (`free | batch | subscription`), `status` (`draft | coming_soon | published | hidden`), `seo_title`, `seo_description`.
- **practice_set_questions**: for `fixed` sets.
- **Custom quiz builder** (subscribers, and a limited free version): the student picks subject, chapters/topics, count (10/20/30/50) and optional timer; the RPC builds an ad hoc attempt from `approved` questions in scope.

### 4.7 Attempts and answers

- **attempts**: `user_id`, `mode` (`exam | practice | custom`), `exam_id` / `practice_set_id` (nullable), `scope jsonb` (for custom), `question_ids uuid[]` (in the order shown to this user), `option_orders jsonb` (per question, if shuffled), `started_at`, `deadline_at` (= min(started_at + duration, exam.ends_at) for exams), `submitted_at`, `status` (`in_progress | submitted | auto_submitted | voided`), `correct_count`, `wrong_count`, `skipped_count`, `score numeric`, `time_taken_seconds`, `rank` (filled at publish), `tab_switch_count int default 0`.
  - Unique constraint: one non-voided attempt per (user, exam).
- **attempt_answers**: `attempt_id`, `question_id`, `selected_option_id` (nullable), `is_correct` (set at grading), `marked_for_review bool`, `answered_at`. Unique (attempt_id, question_id).
- **topic_stats** (materialized or maintained by trigger): per user per topic: attempted, correct. Powers the "দুর্বল টপিক" (weak topics) widget.

### 4.8 Commerce (manual for now)

- **plans**: `name_bn`, `kind` (`subscription`), `duration_days` (30 for monthly; allow 90/180 later), `price_bdt`, `is_active`, `sort_order`.
- **purchase_requests**: `code` (unique, short, e.g. `PL-` + 4 to 6 unambiguous chars), `user_id`, `item_type` (`batch | plan`), `batch_id` / `plan_id`, `quoted_price_bdt`, `user_note`, `user_bkash_trx_id` (optional field the student can fill), `status` (`pending | contacted | paid | fulfilled | cancelled | expired`), `handled_by`, `handled_at`, `admin_note`. Rate limit: max 5 open requests per user, max 10 per hour.
- **payments**: `user_id`, `purchase_request_id` (nullable), `amount_bdt`, `method` (`bkash_manual | nagad_manual | cash | other`, later `bkash_pgw`, `sslcommerz`), `trx_id`, `paid_at`, `recorded_by`, `note`. Unique on (method, trx_id) when trx_id is not null, to catch reused transaction IDs.
- **enrollments**: `user_id`, `batch_id`, `payment_id` (nullable for free/complimentary), `granted_by`, `source` (`manual | complimentary | gateway`), `starts_at`, `expires_at` (default: batch end date + grace), `status` (`active | revoked | expired`), `revoked_reason`.
- **subscriptions**: `user_id`, `plan_id`, `payment_id`, `granted_by`, `starts_at`, `ends_at`, `status` (`active | revoked | expired`). Extending an active subscription starts the new period at the current `ends_at`.

### 4.9 Engagement, content and operations

- **waitlist**: `user_id` or `email`, `target_type` (`batch | subject | chapter | topic | practice_set`), `target_id`. "জানিয়ে দিন" (notify me) on coming soon items. Admin sees demand counts and can email the list when the item launches.
- **notifications**: `user_id`, `type`, `title`, `body`, `link`, `read_at`. In-app bell on the dashboard.
- **announcements**: site-wide or per batch, with `starts_at`, `ends_at`.
- **posts** (blog and exam guides): `slug`, `title`, `excerpt`, `cover_url`, `body_json/html`, `category` (`guide | news | tips | circular`), `tags`, `author_id`, `status`, `published_at`, `seo_title`, `seo_description`, related batch/subject links.
- **prep_hubs** (SEO landing pages per target exam, e.g. `/prep/du-science-unit`): `slug`, `title`, `intro_html`, `exam_pattern` (structured: subjects, marks, time, negative marking), linked batches, practice sets, posts, FAQ. Content must be accurate; anything not verified stays out.
- **site_settings** (single row or key/value): admin WhatsApp number, default community link, bKash payment instructions text (Bengali), support email, social links, default SEO, homepage featured items, maintenance banner.
- **email_outbox**: `to_email`, `template`, `payload jsonb`, `status`, `attempts`, `last_error`, `send_after`. All transactional email goes through this queue (SMTP providers like Gmail have daily limits; results-published blasts must be throttled).
- **audit_log**: `actor_id`, `action`, `entity_type`, `entity_id`, `before jsonb`, `after jsonb`, `ip`, `created_at`. Write for: enrollment/subscription grant or revoke, payment record, role change, result publish/unpublish, regrade, deletes, settings changes.

### 4.10 Server-side logic (SQL functions, `security definer`, `set search_path = ''`, check `auth.uid()`)

- `start_attempt(p_exam_id | p_practice_set_id | p_scope)`: checks access and time window, prevents a second exam attempt, picks/shuffles questions, sets `deadline_at`, returns attempt id.
- `get_attempt_questions(p_attempt_id)`: returns stems and options **without `is_correct`** and without explanations, in the stored order. Only for the attempt owner while in progress.
- `save_answer(p_attempt_id, p_question_id, p_option_id, p_marked)`: rejects after `deadline_at + 30 seconds` grace.
- `submit_attempt(p_attempt_id)`: grades, stores counts and score (`correct * marks - wrong * negative`), sets status. Idempotent.
- `finalize_expired_attempts()`: run by `pg_cron` every minute; auto-submits attempts past deadline.
- `get_attempt_result(p_attempt_id)`: practice/custom: available immediately after submit. Exam: only after `results_published_at`, then includes correct options, explanations, rank and percentile.
- `publish_exam_results(p_exam_id)` (admin): finalizes all attempts, computes ranks (score desc, then time taken asc, then submitted_at asc), sets `results_published_at`, queues result emails and notifications, writes audit log. `unpublish_exam_results` exists for mistakes (super_admin only).
- `get_exam_report(p_exam_id)` (admin): participants, average/median/highest, score distribution buckets, per-question stats (% correct, % chose each option, % skipped, discrimination index from top vs bottom 27%).
- `grant_enrollment(...)`, `grant_subscription(...)`, `fulfill_purchase_request(...)` (admin): one transaction that records the payment, creates the grant, updates the request, queues the email, writes the audit log.
- `get_leaderboard(p_scope, p_id, p_limit)`: per exam (published only), per batch (sum of published exam scores), global weekly (practice accuracy with a minimum question count). Respects `show_on_leaderboard`; hidden users show as "অজ্ঞাত শিক্ষার্থী". Show display name and institution only, never email or phone.

### 4.11 Row Level Security

- Enable RLS on **every** table in `public`. No table is readable by `anon` unless it is public catalogue data with `status` in (`published`, `coming_soon`).
- `is_staff()` / `is_admin()` / `is_super_admin()` helper functions (security definer, stable) read `profiles.role`.
- Students: read/update own profile (except `role`, `admin_note`); read own enrollments, subscriptions, purchase requests, notifications; insert own purchase requests and waitlist rows; **no direct access** to `attempts`, `attempt_answers`, `question_options.is_correct` or explanations: everything goes through the RPCs above.
- `batches.whatsapp_community_url` is never in a public select. Expose public batch data through a view without that column, and the link through `get_batch_member_info(batch_id)` that checks access.
- Staff: full read on content tables; write according to role.
- Never disable RLS or switch a query to the secret key just to make an error go away. Fix the policy.

### 4.12 Storage buckets

- `public-assets` (public read): batch banners, OG images, instructor photos, blog covers, logo.
- `question-media` (public read, random UUID paths): images inside question stems and options.
- `solution-media` (**private**): explanation images. Served through short-lived signed URLs only when `get_attempt_result` allows it, and for `is_public_sample` questions.
- `avatars` (public read, owner write).
- Staff-only write on all except `avatars`. Convert uploads to WebP with sensible max dimensions (server action using `sharp`).

---

## 5. Client app: `prostutylab-client`

Bengali-first. `<html lang="bn">`. All UI copy in Bengali; use English only for proper nouns and where Bangladeshi students naturally use it (HSC, SSC, MCQ, BCS, unit names like "A Unit").

**Tone:** friendly, student-facing, uses "তুমি" consistently (as most Bangladeshi edtech brands do). Plain and honest. No hype, no fake numbers, no fake testimonials. Stats shown on the site (number of questions, students, exams) must come from the database.

Keep all UI strings in `src/i18n/bn.ts` (typed dictionary) so an English version can be added later without touching components.

Numbers: Bengali digits everywhere in the UI via `Intl.NumberFormat('bn-BD')`. Dates and times: `Intl.DateTimeFormat('bn-BD', { timeZone: 'Asia/Dhaka' })`. Prices like "৳৪৯৯". Helpers live in `/shared/format.ts`.

### 5.1 Routes (English ASCII slugs, Bengali content)

Public (indexable):

| Route                                                                | Purpose                                                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `/`                                                                  | Homepage (5.2)                                                                                               |
| `/batches`                                                           | All batches, filter by category, status chips (চলমান, শীঘ্রই আসছে)                                           |
| `/batches/[slug]`                                                    | Batch page: public view, or member view when enrolled (5.3)                                                  |
| `/batches/[slug]/leaderboard`                                        | Batch cumulative leaderboard                                                                                 |
| `/batches/[slug]/exams/[examSlug]`                                   | Exam detail: syllabus, time, marks, negative marking; lobby for members                                      |
| `/batches/[slug]/exams/[examSlug]/merit-list`                        | Public merit list after publish                                                                              |
| `/quiz`                                                              | Subject grid hub                                                                                             |
| `/quiz/[subject]`                                                    | Subject hub: chapters, practice sets, sample questions                                                       |
| `/quiz/[subject]/[chapter]`                                          | Chapter hub: topics, practice sets, sample questions                                                         |
| `/quiz/[subject]/[chapter]/[topic]`                                  | Topic hub                                                                                                    |
| `/question-bank` and `/question-bank/[subject]/[chapter]`            | Public sample questions with answers and explanations (`is_public_sample`), paginated, strong internal links |
| `/prep/[slug]`                                                       | Exam hub pages (e.g. DU science unit, medical admission, BCS preliminary)                                    |
| `/leaderboard`                                                       | Global and recent exam leaderboards                                                                          |
| `/pricing`                                                           | Batch vs subscription explained, manual bKash process explained step by step                                 |
| `/blog`, `/blog/[slug]`                                              | Guides, tips, circular news                                                                                  |
| `/instructors`, `/instructors/[slug]`                                |                                                                                                              |
| `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/refund-policy` | Trust pages, required for SEO and for a payment gateway later                                                |

Auth (noindex): `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/confirm` (token-hash verification route), `/auth/callback`.

Student area (noindex, requires login): `/dashboard` (my batches, subscription status with days left, next exams, recent results, weak topics, notifications), `/dashboard/batches`, `/dashboard/results`, `/dashboard/results/[attemptId]`, `/dashboard/requests` (my purchase requests and their status), `/dashboard/profile`, `/practice/custom` (quiz builder).

Exam and quiz runner (noindex): `/attempt/[attemptId]`.

### 5.2 Homepage

Mobile-first (most users are on mid-range Android over mobile data). Sections:

1. **Header**: logo, nav (পরীক্ষা ব্যাচ, বিষয়ভিত্তিক কুইজ, প্রশ্নব্যাংক, লিডারবোর্ড, ব্লগ), login / dashboard button. Sticky, compact on mobile with a bottom sheet menu.
2. **Hero**: clear Bengali headline about MCQ preparation for admission, HSC/SSC and job exams; short subtext; primary CTA (ব্যাচ দেখো), secondary CTA (ফ্রি কুইজ দাও); a search box ("কী নিয়ে প্রস্তুতি নিচ্ছ?") that searches batches, subjects, chapters and topics. Hero illustration (section 12), no text inside the image.
3. **Category tabs**: বিশ্ববিদ্যালয় ভর্তি, মেডিকেল, ইঞ্জিনিয়ারিং, গুচ্ছ, HSC, SSC, BCS ও চাকরি. Each switches the featured batch grid.
4. **Featured exam batches**: cards with banner, title, category, exam count, start date, price, status badge. Coming soon cards show "শীঘ্রই আসছে" and a "জানিয়ে দিন" button.
5. **Upcoming exams strip**: next scheduled exams across batches with Bengali countdowns.
6. **Subject wise quiz grid**: icons per subject; inactive ones greyed with "শীঘ্রই".
7. **How it works**: 3 steps (account খোলো, ব্যাচ বা সাবস্ক্রিপশন নাও, পরীক্ষা দাও ও মেধাতালিকায় নিজেকে দেখো).
8. **Practice vs exam explainer**: practice gives instant score and solutions; batch exams publish results and merit lists later.
9. **Leaderboard snapshot** (only if real data exists).
10. **Pricing teaser**: single batch vs monthly subscription.
11. **Instructors** (only if any exist).
12. **FAQ** (real questions about the manual payment process, refunds, devices, results).
13. **Footer**: links, social, contact, policies, WhatsApp help.
14. **Floating WhatsApp help button** (not covering exam UI).

### 5.3 Batch page

Public view (everyone): banner, title, subtitle, category, price, CTA; highlights; description; instructors; curriculum/routine; exam schedule list (title, date, time, duration, marks, negative marking; questions never visible); prizes for top rankers (if any); FAQ; related batches; breadcrumb.

Member view (enrolled or subscriber), shown above the public content:

- Next exam card with live countdown and "পরীক্ষা শুরু করো" when the window opens.
- WhatsApp community button ("WhatsApp কমিউনিটিতে যোগ দাও").
- Practice sets of this batch, always available, unlimited attempts, instant results.
- Past exams: "ফলাফলের অপেক্ষায়" until published, then score, rank and solutions; ended exams with `available_as_practice_after_results` can be retaken as practice.
- Batch leaderboard and announcements.

Not enrolled + logged in: CTA opens the **pricing modal**. Guest: CTA goes to `/login?next=...`.

### 5.4 Pricing modal and WhatsApp purchase flow

1. Modal shows two options: "শুধু এই ব্যাচ: ৳X" and "মাসিক সাবস্ক্রিপশন (সব ব্যাচ ও সব কুইজ): ৳Y" (plans from DB). Short note that payment is done through bKash with the admin on WhatsApp, plus the bKash instructions from `site_settings`.
2. Optional field for the bKash transaction ID if the student already paid.
3. On confirm: server action creates `purchase_requests` (rate-limited), returns the code, opens `https://wa.me/<NEXT_PUBLIC_ADMIN_WHATSAPP>?text=<encoded>` in a new tab. The prefilled message contains only the reference code, item name and price, for example:
   `আসসালামু আলাইকুম, আমি ProstutyLab-এ "<item>" (৳<price>) কিনতে চাই। রিকোয়েস্ট কোড: PL-7K2Q`
   Do not put the student's email or phone in the URL. The admin looks up the code.
4. A confirmation screen shows the code, a "WhatsApp আবার খোলো" button, and a link to `/dashboard/requests`.
5. When the admin fulfils it, the student gets an email and an in-app notification, and the content unlocks immediately (no cache: access checks are dynamic).

### 5.5 Exam and quiz runner (`/attempt/[attemptId]`)

- Client component, loaded only on this route (keep it out of the public bundle).
- Header: title, timer (server `deadline_at` minus server-synced clock offset), answered count. Turns amber at 5 minutes, red at 1 minute.
- One question per screen on mobile with a swipe/next/prev, or a scrolling list mode on desktop; question palette (answered, skipped, marked for review). Options labelled ক খ গ ঘ.
- Each selection calls `save_answer` (debounced, optimistic) and is mirrored to `localStorage` so a network drop or refresh loses nothing; queue and retry when offline; show a small sync indicator.
- Submit confirmation shows answered / unanswered / marked counts. Auto-submit at deadline.
- Light anti-cheating: per-user shuffle, one attempt per exam, server-side deadline, `visibilitychange` counter stored in `tab_switch_count` (informational, shown in admin report), disable text selection on question content. Do not block or punish automatically.
- After submit: practice and custom show score, accuracy, time, then a review screen with every question, chosen vs correct option, and the explanation (text and/or image). Exams show "ফলাফল প্রকাশের পর জানানো হবে" with the expected publish note.
- Render KaTeX and images properly; questions with chemistry subscripts must look right.

### 5.6 Auth

- Email + password through Supabase Auth with `@supabase/ssr` cookie sessions. Registration fields: full name, email, password, phone/WhatsApp number (for the admin to identify the student), institution (optional), HSC/SSC year (optional).
- Email confirmation required. `/auth/confirm` verifies `token_hash` with `verifyOtp`. Forgot/reset password flow.
- Bengali email templates in `supabase/templates/` (confirm signup, reset password, change email, magic link, invite) using the brand colors and logo URL, with Bengali subject lines.
- `proxy.ts` refreshes the session and redirects unauthenticated users away from `/dashboard` and `/attempt`. Server components and actions still check auth themselves.

#### 5.6.1 One auth system, owner's SMTP for every email

- **Supabase Auth is the only auth system** for both apps: students log in to the client with it, staff log in to the admin with it, and RLS relies on `auth.uid()`. Do **not** build custom login, password hashing, session or token logic. The SMTP credentials in `.env` are an email sender, not an auth system.
- **All Supabase Auth emails go through the owner's SMTP**, never Supabase's built-in sender (it is rate limited to a few emails per hour and is not meant for production).
- Write `scripts/configure-auth.mjs`, which reads `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF` and the `SMTP_*` variables from the root `.env` and calls the Supabase Management API (`PATCH https://api.supabase.com/v1/projects/{ref}/config/auth`) to set:
  - custom SMTP: host, port, user, password, sender email (`SMTP_FROM`), sender name (`SMTP_SENDER_NAME`, default "ProstutyLab")
  - email signup on, email confirmation required (no auto-confirm), minimum password length 8
  - `site_url` = `NEXT_PUBLIC_SITE_URL`, and redirect URLs for the client (`/auth/confirm`, `/auth/callback`, `/reset-password`) and the admin (`NEXT_PUBLIC_ADMIN_URL` + `/auth/confirm`, `/auth/callback`, `/reset-password`), plus `http://localhost:3000/**` and `http://localhost:3001/**` for development
  - the Bengali subjects and HTML templates from `supabase/templates/`
  - a sensible email rate limit (for example 60 per hour; raise later if the SMTP provider allows)
    Check the current Management API docs for exact field names before writing the script (they look like `smtp_host`, `smtp_port`, `smtp_user`, `smtp_pass`, `smtp_admin_email`, `smtp_sender_name`, `mailer_autoconfirm`, `mailer_subjects_*`, `mailer_templates_*_content`, `uri_allow_list`, `rate_limit_email_sent`). The script must be idempotent, print only which settings were applied (never values), and support `--dry-run`. Re-run it whenever templates change.
- If `SUPABASE_ACCESS_TOKEN` is missing, do not block: write the exact dashboard steps (Authentication > Emails > SMTP Settings, Email Templates, URL Configuration) in `docs/SETUP_MANUAL_STEPS.md` and continue.
- Verify after configuring: sign up a test account on the client, confirm the email arrives from the owner's sender address with the Bengali template, the confirm link lands on `/auth/confirm` and logs the user in, and password reset works. Do the same for an admin account on the admin app.
- If the SMTP is Gmail, it needs an app password (2-step verification on) and has a daily sending limit; note this in `docs/SETUP_MANUAL_STEPS.md` and recommend a transactional provider (for example Brevo, Resend or Amazon SES) before launch.

#### 5.6.2 Admin app auth

- Same Supabase project and Auth. The admin app has **no public signup page**: only login, forgot password and reset password.
- Staff accounts are created by `scripts/make-admin.mjs <email> [role]` (promotes an existing user) or by a super_admin from Admins > Invite, which calls `auth.admin.inviteUserByEmail` (server-only, secret key) with a redirect to the admin's `/auth/confirm`, then sets the role.
- Admin `proxy.ts` and every server action reject any signed-in user whose `profiles.role` is not staff, and show a Bengali/English "access denied" page that signs them out.
- Session cookies are separate per domain (client and admin are different hosts), so logging in to one does not log in to the other.

### 5.7 Transactional emails (Bengali, React Email, sent via `email_outbox`)

Welcome, purchase request received (with code), enrollment confirmed (batch name, WhatsApp community link, next exam), subscription activated (end date), subscription ends in 3 days, exam reminder (24 hours and 1 hour before, members only), results published (score, rank, link), new batch launched (to waitlist). A cron route `/api/cron/email` (protected by `CRON_SECRET`) sends queued emails in small batches with retry and backoff. Schedule it and the reminder job with `pg_cron` + `pg_net` calling the route, or Vercel Cron; document whichever you use.

---

## 6. Admin app: `prostutylab-admin`

Separate deployment, `noindex` everywhere (`robots.txt` disallow all, `X-Robots-Tag: noindex, nofollow` header, `metadata.robots`). Same Supabase project. Login with email + password; `proxy.ts` blocks anyone whose role is not staff, and **every server action re-checks the role**.

Admin UI labels in English (content entered is Bengali). Dense, fast, keyboard friendly, works on a laptop and acceptably on a phone (admins will approve requests from their phone).

### 6.1 Navigation

1. **Dashboard**: today and 30-day KPIs: new signups, active subscribers, active enrollments, pending purchase requests (with age), payments recorded (sum by day/month), attempts per day, exams upcoming/live, conversion (requests to fulfilled). Charts with Recharts.
2. **Purchase requests**: queue (pending first, oldest first), search by code, phone, email, name. Row actions: Mark contacted, Record payment and fulfil (modal: amount, method, trx ID, start date, optional note), Cancel. Duplicate trx ID warning.
3. **Users**: searchable, filterable table (role, has subscription, enrolled batch, signup date, institution). User detail page: profile, admin note, purchase requests, payments, enrollments (grant/revoke/extend), subscription (grant/extend/revoke), attempts with scores, topic stats, notifications sent, audit trail. "Grant batch" and "Grant subscription" work without a purchase request (for direct WhatsApp sales or complimentary access).
4. **Batches**: list with status; create/edit with tabs:
   - Details: title, subtitle, slug (auto from English title, editable), category, banner upload (with crop to 16:9), OG image, description (rich), highlights, total exams, start/end dates, price, compare-at price, prizes (rich), WhatsApp community link, enrollment open, status (`draft | coming_soon | published | archived`), featured, FAQ editor.
   - Instructors: attach/detach, order.
   - Curriculum: ordered list editor.
   - Exams: list and "Schedule exam".
   - Practice sets for this batch.
   - Students: enrolled list, export CSV, bulk grant from a list of emails.
   - Reports: batch-level participation and averages.
   - SEO: title, description, preview of Google snippet and social card.
5. **Exams** (inside a batch, also a global calendar view): settings (section 4.5 fields), question picker (search/filter the bank by subject, chapter, topic, difficulty, tag, review status; add selected; drag to reorder; random fill "add N from chapter X"), **inline question creation** (same editor as the bank, saved to the bank automatically and attached to the exam), preview as student, validation before scheduling (question count matches, every question has one correct option and an explanation).
   After the exam: live monitor (participants started/submitted), report (`get_exam_report`), **Publish results** button with confirmation, merit list (export CSV and print-friendly PDF), per-student answer sheets, regrade.
6. **Question bank**: table with filters (subject, chapter, topic, difficulty, review status, source kind, used in exams, has image, created by), full-text/trigram search, bulk actions (move topic, change status, set public sample, delete). Question editor (6.2). Duplicate detection on save (same `content_hash` or trigram similarity > 0.8 shows the matches). **Bulk import** from CSV/XLSX with a downloadable template, preview, row-level validation errors, and import as `needs_review`. Coverage report: question counts per subject/chapter/topic, so the team knows what to fill before switching a topic from coming soon to active.
7. **Taxonomy**: categories, subjects, chapters, topics in a tree view with drag ordering, status (`active | coming_soon | hidden`), SEO fields, hub description.
8. **Practice sets**: create fixed or random sets for topics, chapters, subjects, batches or past papers; access level; status.
9. **Plans and pricing**: subscription plans and prices.
10. **Leaderboards**: view, hide a user from public boards, recompute.
11. **Content**: blog posts, exam hub pages (`prep_hubs`), announcements, instructors.
12. **Waitlist**: demand per coming soon item, "notify everyone" when launched.
13. **Email outbox**: queued/failed emails, retry.
14. **Settings**: WhatsApp number, bKash instructions, support contacts, social links, homepage featured items, default SEO, maintenance banner.
15. **Admins** (super_admin only): promote/demote staff roles.
16. **Audit log**: filterable list.

### 6.2 Question editor (critical, build it well)

- **Stem**: Tiptap editor with bold, italic, underline, bullet and numbered lists, subscript, superscript, inline and block math (KaTeX), table, and **image upload** (paste, drag-drop or button; uploads to `question-media`, converted to WebP). Images are allowed in the stem.
- **Options**: 4 by default, labelled ক খ গ ঘ; "+ Add option" up to 6 and remove down to 2; each option is a compact rich input (text, sub/superscript, math, optional image); a radio to mark the single correct answer; reorder by drag.
- **Solution / explanation**: rich text and/or one or more images (uploaded to private `solution-media`). At least one of text or image is required to approve a question.
- **Metadata**: subject → chapter → topic cascading selects (create a new topic inline), difficulty, tags, source label/year/kind, marks, public sample toggle, review status.
- **Live preview** exactly as students will see it (same renderer from `/shared`).
- "Save", "Save and add another" (keeps subject/chapter/topic), keyboard shortcuts (Ctrl+Enter save, Alt+1..6 mark correct option).
- On save (server action): validate with Zod, sanitize HTML, pre-render KaTeX, compute `stem_text` and `content_hash`, run duplicate check, write question and options in one transaction, audit log.
- Questions created from the exam page land in the same bank with the exam's subject context prefilled.

### 6.3 Revalidation across apps

The client uses static generation / ISR with cache tags for public pages. Whenever the admin changes public content (batch, exam schedule, taxonomy, practice set, post, prep hub, settings, published results), the admin server action calls `POST {NEXT_PUBLIC_SITE_URL}/api/revalidate` with `REVALIDATE_SECRET` and the affected tags/paths. The client route validates the secret and calls `revalidateTag` / `revalidatePath`. Use consistent tag names defined in `/shared/cache-tags.ts` (e.g. `batch:<slug>`, `batches`, `taxonomy`, `exam:<id>`, `leaderboard:<scope>:<id>`, `post:<slug>`, `settings`).

---

## 7. SEO (top priority)

The goal is to rank for Bengali and English searches around admission, HSC/SSC MCQ and job exam preparation. SEO is part of the definition of done for every public page.

### 7.1 Technical

- Server-rendered or statically generated HTML for every public page; no important content behind client-only fetching.
- `generateMetadata` on every route: unique Bengali `title` (template `%s | ProstutyLab`), `description` (120 to 160 characters), canonical URL (`alternates.canonical`, built from `NEXT_PUBLIC_SITE_URL`), Open Graph and Twitter card, `robots`.
- `noindex, follow` for: auth pages, dashboard, attempt pages, search result pages, filtered/paginated duplicates beyond page 1 when content is thin, empty coming soon hubs with no real content.
- `app/sitemap.ts` using `generateSitemaps` split by type (static pages, batches, exams, quiz hubs, question bank pages, prep hubs, posts) with real `lastModified` from `updated_at`. `app/robots.ts` pointing to the sitemaps and disallowing `/dashboard`, `/attempt`, `/api`, auth pages.
- Clean ASCII slugs, one canonical URL per piece of content, permanent redirects (`308`) when slugs change (keep a `slug_redirects` table and check it in `proxy.ts` or `not-found` handling).
- Breadcrumbs on every hub, batch, exam and post page (visible and in JSON-LD).
- Proper heading hierarchy: one `h1` per page, Bengali text, semantic HTML (`main`, `nav`, `article`, `section`).
- Custom 404 and error pages in Bengali with useful links.
- `lang="bn"`, `dir="ltr"`, correct `<meta name="viewport">`, theme color in brand green, web app manifest, full favicon set.
- Search Console and Bing verification via `metadata.verification` from env.
- `llms.txt` at the root describing the site's sections in plain language, and clear factual copy on hub pages, so AI search engines can understand and cite the site.

### 7.2 Structured data (JSON-LD)

Use for entity clarity; do not assume Google will show rich results for any type.

- Site wide: `Organization` (logo, social profiles, contact), `WebSite` with `SearchAction`.
- `BreadcrumbList` on all nested pages.
- Batch pages: `Course` with `provider`, `offers` (price in BDT), `hasCourseInstance` (dates, `courseMode: online`).
- Practice sets and question bank pages: `Quiz` with `hasPart` `Question` items (`acceptedAnswer` only on pages where answers are public).
- Posts: `Article` with author and dates. Prep hubs and FAQ sections: `FAQPage` markup is fine to include.
- Validate JSON-LD output in tests (parse and check required fields).

### 7.3 Content and internal linking

- Every subject, chapter and topic hub has a written Bengali introduction (what it covers, which exams it matters for), a list of practice sets, a sample of public questions with explanations, and links up and down the hierarchy and to related batches. This turns the question bank into a large set of genuinely useful, indexable pages.
- Question bank pages show a limited number of public sample questions with full explanations, then a CTA to practise more. Do not create one page per question unless its explanation is substantial; thin pages hurt the whole site.
- Prep hubs collect everything for one target exam (pattern, syllabus, batches, practice sets, guides, FAQ).
- Coming soon items still get a page with a real description and a waitlist button, but stay `noindex` until they have meaningful content.
- Blog/guides target real search intent (syllabus, mark distribution, preparation strategy, previous year analysis). Each links to relevant hubs and batches.
- Natural keyword use in Bengali (প্রস্তুতি, ভর্তি পরীক্ষা, MCQ, প্রশ্ন ও সমাধান, মডেল টেস্ট) and the English/Banglish forms students also type (DU A unit question, HSC physics MCQ).

### 7.4 Performance (Core Web Vitals on a mid-range Android over 4G)

- Targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1. Check with Lighthouse mobile on key pages before finishing each phase.
- Fonts via `next/font/google` with `bengali` and `latin` subsets, `display: swap`, only the weights used.
- `next/image` everywhere with explicit sizes, `priority` only on the LCP image, AVIF/WebP.
- Minimal client JavaScript on public pages: interactive islands only (countdown, modal, search). No heavy libraries on public routes; Tiptap and KaTeX CSS/JS only where needed (KaTeX CSS only on pages with math).
- Static generation / ISR for public pages with tag revalidation; dynamic only where user-specific (member view is a separate dynamic island inside the batch page, so the public part stays static).

### 7.5 Open Graph images

Use `next/og` for dynamic OG images. Satori-based rendering may not shape Bengali conjuncts correctly: test with real Bengali titles early. If conjuncts break, use the batch's uploaded `og_image_url` (or banner) for batch pages and a static branded default for others, and keep dynamic text in Latin script only.

---

## 8. Security and reliability checklist

- RLS on every table, tested: write a script `scripts/test-rls.mjs` that signs in as a student and confirms they cannot read correct answers, explanations of unpublished exams, other users' data, or WhatsApp links of batches they have not bought.
- Correct answers and explanations never reach the browser before they are allowed to (inspect network responses during testing).
- Zod validation on every server action and route handler input. Sanitize all rich HTML on save.
- Rate limiting for signup, purchase requests and answer saves (simple Postgres-based counters or Supabase built-ins).
- Secret key only in server-only modules. Never log tokens or env values.
- Audit log for every sensitive admin action.
- Times: compare against the database clock (`now()`), never the client's clock.
- Graceful handling of exam-time load: an exam with a few thousand students starting at once means bursts of `save_answer` calls. Keep that function lean, indexed, and avoid per-call heavy joins. Use the pooled connection for app traffic.
- Backups: note in `docs/SETUP_MANUAL_STEPS.md` that the owner should enable Supabase backups / PITR before launch.

---

## 9. Design system

Greenish, fresh, trustworthy, student friendly. Clean white and soft mint surfaces, deep green for primary actions, a warm amber accent for highlights, prizes and countdowns. Rounded corners (12 to 16 px on cards), soft shadows, generous spacing, clear hierarchy. Avoid a generic template look: use the subtle brand pattern (section 10) in the hero and section dividers.

### 9.1 Tokens (Tailwind v4 `@theme`, used by both apps)

| Token         | Value     | Use                              |
| ------------- | --------- | -------------------------------- |
| `brand-50`    | `#ECFDF3` | page tint, subtle backgrounds    |
| `brand-100`   | `#D1FADF` | chips, hover                     |
| `brand-200`   | `#A6F4C5` | borders on brand surfaces        |
| `brand-400`   | `#32D583` | highlights, progress             |
| `brand-500`   | `#12B76A` | secondary buttons, icons         |
| `brand-600`   | `#079455` | primary buttons, links           |
| `brand-700`   | `#067647` | primary hover, headings accent   |
| `brand-800`   | `#085D3A` | dark sections                    |
| `brand-900`   | `#074D31` | footer, deep backgrounds         |
| `accent-400`  | `#FDB022` | countdowns, prizes, "new" badges |
| `accent-600`  | `#DC6803` | accent text on light backgrounds |
| `ink-900`     | `#101828` | main text                        |
| `ink-600`     | `#475467` | secondary text                   |
| `ink-300`     | `#D0D5DD` | borders                          |
| `surface`     | `#F6FBF8` | app background                   |
| `danger-600`  | `#D92D20` | wrong answers, errors            |
| `success-600` | `#079455` | correct answers                  |

Check text contrast (WCAG AA) for every pairing you use. Dark mode is not required at launch; keep tokens ready for it.

### 9.2 Typography

- Bengali headings: **Anek Bangla** (600/700). Body and UI: **Hind Siliguri** (400/500/600). Both include Latin glyphs. Load through `next/font/google` with `subsets: ['bengali', 'latin']`.
- Base body size 16 px (never below 14 px for Bengali), line-height 1.7 for Bengali paragraphs, 1.3 for headings. Bengali glyphs need vertical room: check that matras and conjuncts are not clipped in buttons, badges and inputs.

### 9.3 Components

Buttons (primary, secondary, ghost, WhatsApp-green variant), cards (batch card, quiz card, exam card, stat card), status badges (চলমান, শীঘ্রই আসছে, লাইভ, শেষ, ফলাফল প্রকাশিত), countdown, pricing modal, question renderer (stem, options ক খ গ ঘ, states: selected, correct, wrong, skipped), question palette, empty states with illustrations, skeleton loaders, toasts, breadcrumbs. Keep accessible: focus rings, keyboard navigation, `aria` labels in Bengali.

---

## 10. Logo and brand assets

Create the logo yourself as **hand-written SVG** (not AI-generated raster), so it is crisp and editable.

- Concept: a rounded-square mark in brand green containing a simple laboratory flask whose liquid line forms a check mark, suggesting "practice in a lab, get it right". Keep it geometric, readable at 16 px.
- Wordmark: "ProstutyLab" in a clean geometric sans (outline the text to paths), with "Lab" in `brand-600`. A Bengali lockup variant "প্রস্তুতি ল্যাব" set in Anek Bangla, outlined to paths.
- Deliver to `shared/brand/` and copy into both apps' `public/brand/`: `logo-full.svg`, `logo-mark.svg`, `logo-full-white.svg`, `logo-bn.svg`.
- Generate with `sharp` from the SVG: `favicon.ico` (16/32/48), `icon.png` (512), `apple-icon.png` (180), manifest icons (192, 512, maskable), default OG image `og-default.png` (1200x630, mark + wordmark + short Latin tagline on a brand gradient).
- Brand pattern: a subtle SVG pattern of small dots/flask outlines/check marks at low opacity for hero backgrounds.
- Admin app uses the same mark with an "Admin" label.

---

## 11. Seed data for launch

Seed scripts live in `supabase/seed/` as JSON plus an idempotent loader (`node scripts/seed.mjs`), keyed by slugs so re-running updates instead of duplicating.

1. **Taxonomy**: exam categories; subjects; chapters following the current NCTB HSC and SSC syllabi for physics, chemistry, higher math, biology, ICT, plus Bangla, English and general knowledge sections for admission and job exams. Verify chapter lists with a web search before seeding. Mark only the topics you fill with questions as `active`; everything else `coming_soon`.
2. **Questions**: write about 250 to 300 original, high-quality MCQs across the active topics (for example 3 to 5 physics chapters, 3 to 5 chemistry chapters, a few higher math, biology, general knowledge Bangladesh and English grammar topics), each with 4 options, exactly one correct answer, and a clear Bengali explanation. Rules:
   - Accuracy over quantity. Double-check every answer and every calculation. If unsure about a fact, do not include the question.
   - Mark all as `source_kind = 'seed_ai'` and `review_status = 'needs_review'`. Never label seed questions as past exam questions or attach a university/year source.
   - Use proper Bengali scientific terminology as used in NCTB textbooks; use KaTeX for formulas and Unicode subscripts where simpler.
   - Mark about 20% as `is_public_sample` with especially good explanations.
   - Run a validator (`scripts/validate-questions.mjs`): option count, exactly one correct, non-empty explanation, no duplicates, valid taxonomy references.
3. **Batches** (realistic examples, editable by admin; prices are placeholders the owner will change):
   - ঢাবি বিজ্ঞান ইউনিট প্রস্তুতি ব্যাচ (published)
   - জাবি A ইউনিট প্রস্তুতি ব্যাচ (published)
   - গুচ্ছ A ইউনিট প্রস্তুতি ব্যাচ (coming_soon)
   - মেডিকেল ভর্তি প্রস্তুতি ব্যাচ (coming_soon)
   - HSC MCQ মডেল টেস্ট ব্যাচ (published)
   - SSC MCQ মডেল টেস্ট ব্যাচ (coming_soon)
   - BCS প্রিলিমিনারি প্রস্তুতি ব্যাচ (coming_soon)
     Each with description, curriculum, 2 or 3 scheduled exams (dates relative to seed time, using seeded questions), FAQ. Unit names, marks and negative marking rules change between years: verify the current pattern with a web search, and where you cannot verify, keep the description general and leave the detail for the admin. Do not invent instructors: create one placeholder instructor clearly named "ProstutyLab Academic Team".
4. **Practice sets**: free sample sets for 2 or 3 topics, subscription sets for the rest of the active topics, batch practice sets for published batches.
5. **Plans**: monthly subscription (30 days), placeholder price.
6. **Posts and prep hubs**: 3 to 5 genuinely useful guides (for example how negative marking works and how to handle it, a study plan for the HSC MCQ part, how to use practice tests well). No unverified facts about specific circulars or dates.
7. **Site settings** with placeholder WhatsApp number from env and placeholder bKash instructions.

Never seed fake users, fake reviews, fake testimonials, fake student counts or fake leaderboard entries on production. A separate `scripts/seed-demo.mjs` may create clearly fake demo students and attempts for **local testing only**, and must refuse to run unless `ALLOW_DEMO_SEED=true`.

---

## 12. Image generation

You (Claude) cannot output raster images directly. Use this order of preference:

1. **Hand-written SVG** for logo, icons, subject icons, patterns, simple illustrations and empty states. Prefer this whenever it can look good.
2. **AI image API** for richer images (homepage hero illustration, batch banners, blog covers), through `scripts/generate-image.mjs`:
   - Uses `GEMINI_API_KEY` with the Gemini API image model (default `gemini-3.1-flash-image`, "Nano Banana 2"; override with `IMAGE_MODEL`). If `OPENAI_API_KEY` is present instead, use OpenAI's current image model. Before writing the script, check the provider's current docs for the exact endpoint, request shape and model name, because these change often.
   - CLI: `node scripts/generate-image.mjs --prompt "<text>" --out <path> --aspect 16:9 --width 1600`.
   - Saves the raw output, then uses `sharp` to resize and convert to WebP (and AVIF where useful), writes to the right `public/` folder or uploads to the `public-assets` bucket for DB-referenced images.
   - Logs every prompt with its output path in `docs/image-prompts.md` so images can be regenerated consistently.
3. If no image API key exists, create SVG illustrations instead and list the images that would benefit from generation (with ready prompts) in `docs/image-prompts.md`.

Prompt style for consistency: "flat vector illustration, soft gradients, fresh green (#079455, #12B76A) and mint palette with warm amber (#FDB022) accents, Bangladeshi students studying, modern, clean, friendly, white background, no text, no letters, no logos". Always request **no text in the image**: AI models render Bengali text unreliably; put all text in HTML on top of images. Do not generate images of real people, real institutions' logos or campuses presented as official.

---

## 13. Build order (phases)

Track progress in `docs/PROGRESS.md` (checklist per phase, what was done, what is pending, known issues). Record architectural choices in `docs/DECISIONS.md`. Put everything the owner must do by hand in `docs/SETUP_MANUAL_STEPS.md`.

**Phase 0: Foundation.** Git init, `.gitignore` (including all `.env*` except `.env.example`), read `.env` variable names, create `.env.example`, scaffold both Next.js apps (TypeScript, Tailwind v4, App Router, `src/` dir, ESLint), shadcn/ui setup with brand tokens, fonts, `/shared` folder, sync scripts, Supabase client helpers (`server.ts`, `client.ts`, `admin.ts` with `server-only`), `proxy.ts` in both apps.

**Phase 1: Database.** Migrations for all tables, enums, indexes, triggers, helper functions, RPCs, RLS policies, storage buckets and policies, `pg_cron` jobs. Apply with `supabase db push --db-url "$DIRECT_URL"` (or `psql`). Generate types. RLS test script. Show the owner a short summary of the schema before applying destructive changes later.

**Phase 2: Brand and design system.** Logo SVGs, favicons, OG default, pattern, shared UI components in both apps, Storybook not required: build a hidden `/design` page in the client (noindex, dev only) showing all components.

**Phase 3: Client public site + SEO.** Layout, header/footer, homepage, batches list and detail (public view), quiz hubs, question bank pages, prep hubs, blog, static/trust pages, sitemap, robots, metadata, JSON-LD, 404, search. Revalidation endpoint.

**Phase 4: Auth and student area.** Bengali auth email templates, `scripts/configure-auth.mjs` run against Supabase (custom SMTP, templates, URLs; section 5.6.1) and verified with a real signup email, register/login/confirm/reset, profile trigger, dashboard, pricing modal and WhatsApp purchase flow, purchase requests page, notifications.

**Phase 5: Exam and quiz engine.** Runner UI, RPC integration, offline-safe answer saving, timer, submit and auto-submit, practice results and solutions review, custom quiz builder, exam results after publish, merit lists, leaderboards, topic stats.

**Phase 6: Admin app.** Auth and role guard, dashboard, purchase requests and fulfilment, users and user detail, batches, exams (scheduling, picker, inline creation, reports, publish), question bank with the rich editor, bulk import, taxonomy, practice sets, plans, content, waitlist, settings, admins, audit log, revalidation calls.

**Phase 7: Emails and scheduled jobs.** React Email templates, outbox processor, reminders, expiry notices, results emails, waitlist launch emails, cron wiring.

**Phase 8: Content and assets.** Seed taxonomy, questions (with validation), batches, practice sets, posts, prep hubs, generated images.

**Phase 9: Quality.** Vitest for scoring, access helpers, formatters; Playwright for: register and confirm (mock email), purchase request, admin fulfilment, practice attempt with instant result, scheduled exam attempt, publish results, student sees result. Lighthouse mobile on home, batch page, a quiz hub and a question bank page. Accessibility pass. Security checklist (section 8). Deployment guide for two Vercel projects in `docs/DEPLOYMENT.md`.

A phase is done only when: both apps `npm run build` cleanly, `npm run lint` and `tsc --noEmit` pass, new pages have metadata, and `docs/PROGRESS.md` is updated.

---

## 14. Working rules for Claude Code

1. Plan before large changes; keep changes focused; commit after each meaningful step with a clear message.
2. Migrations are append-only. Never edit an applied migration; add a new one. Ask the owner before anything destructive on the database (drop, truncate, reset, deleting storage objects).
3. After every migration: regenerate types, sync shared, fix type errors.
4. Never print, log or commit secrets. Never weaken RLS to fix a bug.
5. When unsure about a library API, check the docs for the installed version (Next.js 16 `proxy.ts`, Tailwind v4 `@theme`, Supabase publishable/secret keys, `@supabase/ssr` cookie handling, Tiptap extensions, Gemini image API).
6. Bengali copy must be natural, correct and consistent (তুমি form). No machine-sounding phrasing. No exaggerated marketing claims.
7. Never fabricate facts about exams, universities, dates, results, people, reviews or numbers. If a fact cannot be verified, leave it out or make it admin-editable with a neutral placeholder.
8. Keep public pages fast and server-rendered; push interactivity into small client components.
9. If something needs the owner (Supabase dashboard settings, SMTP setup, WhatsApp number, prices, domain, DNS, Vercel), write it in `docs/SETUP_MANUAL_STEPS.md` and continue with everything else.
10. At the end of each phase, give a short summary: what was built, how to run it, what to check, what the owner must do.

### Glossary (Bengali UI terms, use consistently)

ব্যাচ (batch), পরীক্ষা (exam), অনুশীলন / প্র্যাকটিস (practice), কুইজ (quiz), বিষয় (subject), অধ্যায় (chapter), টপিক (topic), প্রশ্নব্যাংক (question bank), সমাধান / ব্যাখ্যা (solution / explanation), ফলাফল (result), মেধাতালিকা (merit list), লিডারবোর্ড (leaderboard), সাবস্ক্রিপশন (subscription), কিনুন / কিনতে চাই (buy), শীঘ্রই আসছে (coming soon), জানিয়ে দিন (notify me), নেগেটিভ মার্কিং (negative marking), সময় শেষ (time up), জমা দাও (submit).
