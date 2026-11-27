-- ProstutyLab core schema: extensions, enums, tables, indexes, triggers
create extension if not exists pgcrypto;
create extension if not exists pg_trgm with schema extensions;

-- ============ ENUMS ============
create type public.user_role as enum ('student','moderator','admin','super_admin');
create type public.content_status as enum ('active','coming_soon','hidden');
create type public.subject_level as enum ('ssc','hsc','admission','job','general');
create type public.difficulty as enum ('easy','medium','hard');
create type public.source_kind as enum ('past_paper','original','seed_ai');
create type public.review_status as enum ('draft','needs_review','approved');
create type public.batch_status as enum ('draft','coming_soon','published','archived');
create type public.exam_status as enum ('draft','scheduled','live','ended','results_published','cancelled');
create type public.practice_kind as enum ('batch_practice','topic','chapter','subject','mixed','past_paper');
create type public.practice_selection as enum ('fixed','random_from_scope');
create type public.practice_access as enum ('free','batch','subscription');
create type public.practice_status as enum ('draft','coming_soon','published','hidden');
create type public.attempt_mode as enum ('exam','practice','custom');
create type public.attempt_status as enum ('in_progress','submitted','auto_submitted','voided');
create type public.purchase_item_type as enum ('batch','plan');
create type public.purchase_status as enum ('pending','contacted','paid','fulfilled','cancelled','expired');
create type public.payment_method as enum ('bkash_manual','nagad_manual','cash','other','bkash_pgw','sslcommerz');
create type public.grant_source as enum ('manual','complimentary','gateway');
create type public.grant_status as enum ('active','revoked','expired');
create type public.waitlist_target as enum ('batch','subject','chapter','topic','practice_set');
create type public.post_status as enum ('draft','published','archived');
create type public.post_category as enum ('guide','news','tips','circular');
create type public.email_status as enum ('queued','sending','sent','failed');

-- ============ HELPERS ============
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ============ PEOPLE ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  display_name text,
  phone text,
  whatsapp text,
  institution text,
  hsc_batch smallint,
  ssc_batch smallint,
  district text,
  avatar_url text,
  role public.user_role not null default 'student',
  show_on_leaderboard boolean not null default true,
  admin_note text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index profiles_role_idx on public.profiles(role);
create index profiles_phone_idx on public.profiles(phone);

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  photo_url text,
  designation text,
  institution text,
  bio_json jsonb,
  bio_html text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

-- ============ TAXONOMY ============
create table public.exam_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_bn text not null,
  name_en text,
  description_bn text,
  seo_title text,
  seo_description text,
  icon text,
  status public.content_status not null default 'active',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_bn text not null,
  name_en text,
  description_bn text,
  seo_title text,
  seo_description text,
  icon text,
  level public.subject_level,
  status public.content_status not null default 'coming_soon',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  chapter_number int,
  name_bn text not null,
  name_en text,
  description_bn text,
  seo_title text,
  seo_description text,
  icon text,
  status public.content_status not null default 'coming_soon',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (subject_id, slug)
);
create index chapters_subject_idx on public.chapters(subject_id);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  slug text not null,
  name_bn text not null,
  name_en text,
  description_bn text,
  seo_title text,
  seo_description text,
  icon text,
  status public.content_status not null default 'coming_soon',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (chapter_id, slug)
);
create index topics_chapter_idx on public.topics(chapter_id);

-- ============ QUESTION BANK ============
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  topic_id uuid references public.topics(id),
  difficulty public.difficulty not null default 'medium',
  tags text[] not null default '{}',
  stem_json jsonb,
  stem_html text not null default '',
  stem_text text not null default '',
  explanation_json jsonb,
  explanation_html text,
  explanation_text text,
  explanation_image_urls text[] not null default '{}',
  source_label text,
  source_year smallint,
  source_kind public.source_kind not null default 'original',
  review_status public.review_status not null default 'draft',
  is_public_sample boolean not null default false,
  default_marks numeric not null default 1,
  created_by uuid references public.profiles(id),
  updated_by uuid references public.profiles(id),
  deleted_at timestamptz,
  content_hash text,
  seed_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index questions_subject_idx on public.questions(subject_id);
create index questions_chapter_idx on public.questions(chapter_id);
create index questions_topic_idx on public.questions(topic_id);
create index questions_created_by_idx on public.questions(created_by);
create index questions_updated_by_idx on public.questions(updated_by);
create index questions_hash_idx on public.questions(content_hash);
create index questions_review_idx on public.questions(review_status) where deleted_at is null;
create index questions_public_idx on public.questions(chapter_id) where is_public_sample and deleted_at is null;
create index questions_stem_trgm on public.questions using gin (stem_text extensions.gin_trgm_ops);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  position smallint not null,
  content_json jsonb,
  content_html text not null default '',
  content_text text not null default '',
  image_url text,
  is_correct boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (question_id, position)
);
create unique index question_options_one_correct on public.question_options(question_id) where is_correct;

-- ============ BATCHES ============
create table public.batches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_bn text not null,
  title_en text,
  subtitle text,
  category_id uuid references public.exam_categories(id),
  banner_url text,
  og_image_url text,
  description_json jsonb,
  description_html text,
  highlights text[] not null default '{}',
  total_exams int not null default 0,
  start_date date,
  end_date date,
  price_bdt integer not null default 0,
  compare_at_price_bdt integer,
  prizes_json jsonb,
  prizes_html text,
  whatsapp_community_url text,
  faq jsonb not null default '[]',
  status public.batch_status not null default 'draft',
  is_featured boolean not null default false,
  enrollment_open boolean not null default true,
  seo_title text,
  seo_description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index batches_category_idx on public.batches(category_id);
create index batches_status_idx on public.batches(status);

create table public.batch_instructors (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  instructor_id uuid not null references public.instructors(id) on delete cascade,
  role_label text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (batch_id, instructor_id)
);
create index batch_instructors_i_idx on public.batch_instructors(instructor_id);

create table public.batch_curriculum_items (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  position int not null default 0,
  title text not null,
  description text,
  subject_ids uuid[] not null default '{}',
  exam_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index batch_curriculum_batch_idx on public.batch_curriculum_items(batch_id);

-- ============ EXAMS ============
create table public.exams (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches(id) on delete cascade,
  title text not null,
  slug text not null,
  description_html text,
  instructions_html text,
  syllabus_text text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  duration_minutes int not null default 30,
  marks_per_question numeric not null default 1,
  negative_marks_per_wrong numeric not null default 0,
  pass_marks numeric,
  shuffle_questions boolean not null default true,
  shuffle_options boolean not null default true,
  allow_late_start boolean not null default true,
  available_as_practice_after_results boolean not null default true,
  status public.exam_status not null default 'draft',
  results_published_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (batch_id, slug),
  check (ends_at > starts_at)
);
create index exams_batch_idx on public.exams(batch_id);
create index exams_starts_idx on public.exams(starts_at);
create index exams_created_by_idx on public.exams(created_by);
alter table public.batch_curriculum_items
  add constraint bci_exam_fk foreign key (exam_id) references public.exams(id) on delete set null;
create index bci_exam_idx on public.batch_curriculum_items(exam_id);

create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  position int not null default 0,
  marks numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (exam_id, question_id)
);
create index exam_questions_q_idx on public.exam_questions(question_id);

-- ============ PRACTICE ============
create table public.practice_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  kind public.practice_kind not null default 'topic',
  batch_id uuid references public.batches(id) on delete cascade,
  subject_id uuid references public.subjects(id),
  chapter_id uuid references public.chapters(id),
  topic_id uuid references public.topics(id),
  selection public.practice_selection not null default 'fixed',
  question_count int,
  duration_minutes int,
  negative_marks_per_wrong numeric not null default 0,
  access public.practice_access not null default 'subscription',
  status public.practice_status not null default 'draft',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index practice_sets_batch_idx on public.practice_sets(batch_id);
create index practice_sets_subject_idx on public.practice_sets(subject_id);
create index practice_sets_chapter_idx on public.practice_sets(chapter_id);
create index practice_sets_topic_idx on public.practice_sets(topic_id);

create table public.practice_set_questions (
  id uuid primary key default gen_random_uuid(),
  practice_set_id uuid not null references public.practice_sets(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (practice_set_id, question_id)
);
create index psq_q_idx on public.practice_set_questions(question_id);

-- ============ ATTEMPTS ============
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode public.attempt_mode not null,
  exam_id uuid references public.exams(id),
  practice_set_id uuid references public.practice_sets(id),
  scope jsonb,
  title text,
  question_ids uuid[] not null default '{}',
  option_orders jsonb,
  negative_marks_per_wrong numeric not null default 0,
  marks_per_question numeric not null default 1,
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  status public.attempt_status not null default 'in_progress',
  correct_count int,
  wrong_count int,
  skipped_count int,
  score numeric,
  total_marks numeric,
  time_taken_seconds int,
  rank int,
  tab_switch_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index attempts_user_idx on public.attempts(user_id, created_at desc);
create index attempts_exam_idx on public.attempts(exam_id);
create index attempts_pset_idx on public.attempts(practice_set_id);
create index attempts_open_idx on public.attempts(deadline_at) where status = 'in_progress';
create unique index attempts_one_per_exam on public.attempts(user_id, exam_id)
  where exam_id is not null and status <> 'voided';

create table public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  selected_option_id uuid references public.question_options(id),
  is_correct boolean,
  marked_for_review boolean not null default false,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (attempt_id, question_id)
);
create index attempt_answers_q_idx on public.attempt_answers(question_id);
create index attempt_answers_opt_idx on public.attempt_answers(selected_option_id);

create table public.topic_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  attempted int not null default 0,
  correct int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create unique index topic_stats_unique on public.topic_stats(
  user_id,
  coalesce(topic_id,'00000000-0000-0000-0000-000000000000'::uuid),
  coalesce(chapter_id,'00000000-0000-0000-0000-000000000000'::uuid),
  subject_id);
create index topic_stats_topic_idx on public.topic_stats(topic_id);
create index topic_stats_chapter_idx on public.topic_stats(chapter_id);
create index topic_stats_subject_idx on public.topic_stats(subject_id);

-- ============ COMMERCE ============
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  name_bn text not null,
  kind text not null default 'subscription',
  duration_days int not null default 30,
  price_bdt integer not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  purchase_request_id uuid,
  amount_bdt integer not null,
  method public.payment_method not null,
  trx_id text,
  paid_at timestamptz not null default now(),
  recorded_by uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create unique index payments_trx_unique on public.payments(method, trx_id) where trx_id is not null;
create index payments_user_idx on public.payments(user_id);
create index payments_req_idx on public.payments(purchase_request_id);
create index payments_recorded_idx on public.payments(recorded_by);

create table public.purchase_requests (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type public.purchase_item_type not null,
  batch_id uuid references public.batches(id),
  plan_id uuid references public.plans(id),
  quoted_price_bdt integer not null,
  user_note text,
  user_bkash_trx_id text,
  status public.purchase_status not null default 'pending',
  handled_by uuid references public.profiles(id),
  handled_at timestamptz,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  check ((item_type = 'batch' and batch_id is not null) or (item_type = 'plan' and plan_id is not null))
);
create index pr_user_idx on public.purchase_requests(user_id, created_at desc);
create index pr_status_idx on public.purchase_requests(status, created_at);
create index pr_batch_idx on public.purchase_requests(batch_id);
create index pr_plan_idx on public.purchase_requests(plan_id);
create index pr_handled_idx on public.purchase_requests(handled_by);
alter table public.payments
  add constraint payments_pr_fk foreign key (purchase_request_id) references public.purchase_requests(id) on delete set null;

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  payment_id uuid references public.payments(id),
  granted_by uuid references public.profiles(id),
  source public.grant_source not null default 'manual',
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  status public.grant_status not null default 'active',
  revoked_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index enrollments_user_idx on public.enrollments(user_id, status);
create index enrollments_batch_idx on public.enrollments(batch_id);
create index enrollments_payment_idx on public.enrollments(payment_id);
create index enrollments_granted_idx on public.enrollments(granted_by);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.plans(id),
  payment_id uuid references public.payments(id),
  granted_by uuid references public.profiles(id),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  status public.grant_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index subscriptions_user_idx on public.subscriptions(user_id, status, ends_at);
create index subscriptions_plan_idx on public.subscriptions(plan_id);
create index subscriptions_payment_idx on public.subscriptions(payment_id);
create index subscriptions_granted_idx on public.subscriptions(granted_by);

-- ============ ENGAGEMENT / CONTENT / OPS ============
create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  email text,
  target_type public.waitlist_target not null,
  target_id uuid not null,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  check (user_id is not null or email is not null)
);
create unique index waitlist_user_unique on public.waitlist(user_id, target_type, target_id) where user_id is not null;
create index waitlist_target_idx on public.waitlist(target_type, target_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index notifications_user_idx on public.notifications(user_id, created_at desc);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.batches(id) on delete cascade,
  title text not null,
  body text,
  link text,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index announcements_batch_idx on public.announcements(batch_id);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  cover_url text,
  body_json jsonb,
  body_html text,
  category public.post_category not null default 'guide',
  tags text[] not null default '{}',
  author_id uuid references public.profiles(id),
  author_name text,
  status public.post_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  related_batch_ids uuid[] not null default '{}',
  related_subject_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index posts_status_idx on public.posts(status, published_at desc);
create index posts_author_idx on public.posts(author_id);

create table public.prep_hubs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  intro_html text,
  exam_pattern jsonb,
  batch_ids uuid[] not null default '{}',
  practice_set_ids uuid[] not null default '{}',
  post_ids uuid[] not null default '{}',
  faq jsonb not null default '[]',
  status public.content_status not null default 'hidden',
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.slug_redirects (
  id uuid primary key default gen_random_uuid(),
  old_path text not null unique,
  new_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  template text not null,
  payload jsonb not null default '{}',
  status public.email_status not null default 'queued',
  attempts int not null default 0,
  last_error text,
  send_after timestamptz not null default now(),
  sent_at timestamptz,
  dedupe_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index email_outbox_q_idx on public.email_outbox(status, send_after);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  before jsonb,
  after jsonb,
  ip text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index audit_actor_idx on public.audit_log(actor_id);
create index audit_entity_idx on public.audit_log(entity_type, entity_id);
create index audit_created_idx on public.audit_log(created_at desc);

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null default 1,
  primary key (key, window_start)
);

-- ============ updated_at triggers ============
do $$
declare t text;
begin
  for t in select c.table_name from information_schema.columns c
    join information_schema.tables tb on tb.table_schema=c.table_schema and tb.table_name=c.table_name and tb.table_type='BASE TABLE'
    where c.table_schema='public' and c.column_name='updated_at'
  loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
