-- Access helpers, signup trigger, public views, RLS, grants, storage

-- ============ ROLE HELPERS ============
create or replace function public.current_role_name() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select role in ('moderator','admin','super_admin') from public.profiles where id = (select auth.uid())), false)
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select role in ('admin','super_admin') from public.profiles where id = (select auth.uid())), false)
$$;
create or replace function public.is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select role = 'super_admin' from public.profiles where id = (select auth.uid())), false)
$$;

-- ============ SETTINGS ============
create or replace function public.get_setting(p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select value from public.site_settings where key = p_key
$$;

-- Servable questions: approved always; needs_review unless the owner requires approval
create or replace function public.question_servable(rs public.review_status) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when rs = 'approved' then true
    when rs = 'needs_review' then coalesce((select (value)::text <> 'true' from public.site_settings where key = 'require_approved_questions'), true)
    else false end
$$;

-- ============ ACCESS FUNCTIONS (single source of truth) ============
create or replace function public.has_active_subscription(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = uid and s.status = 'active'
      and now() between s.starts_at and s.ends_at)
$$;

create or replace function public.has_batch_access(uid uuid, p_batch_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select uid is not null and (
    public.has_active_subscription(uid)
    or exists (
      select 1 from public.enrollments e
      where e.user_id = uid and e.batch_id = p_batch_id and e.status = 'active'
        and e.starts_at <= now() and (e.expires_at is null or e.expires_at > now())))
$$;

create or replace function public.can_take_practice_set(uid uuid, p_set_id uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare s public.practice_sets;
begin
  if uid is null then return false; end if;
  select * into s from public.practice_sets where id = p_set_id;
  if not found or s.status <> 'published' then return false; end if;
  if s.access = 'free' then return true; end if;
  if s.batch_id is not null and public.has_batch_access(uid, s.batch_id) then return true; end if;
  if s.access = 'subscription' and public.has_active_subscription(uid) then return true; end if;
  return false;
end $$;

create or replace function public.batch_is_public(p_batch_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.batches b where b.id = p_batch_id and b.status in ('published','coming_soon'))
$$;

-- ============ RATE LIMIT ============
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare w timestamptz; c int;
begin
  w := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_limits(key, window_start, count) values (p_key, w, 1)
  on conflict (key, window_start) do update set count = public.rate_limits.count + 1
  returning count into c;
  return c <= p_max;
end $$;

-- ============ SIGNUP TRIGGER ============
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); yr text;
begin
  insert into public.profiles(id, full_name, display_name, phone, whatsapp, institution, hsc_batch, ssc_batch)
  values (
    new.id,
    nullif(btrim(m->>'full_name'), ''),
    coalesce(nullif(btrim(m->>'display_name'), ''), nullif(btrim(m->>'full_name'), '')),
    nullif(btrim(m->>'phone'), ''),
    coalesce(nullif(btrim(m->>'whatsapp'), ''), nullif(btrim(m->>'phone'), '')),
    nullif(btrim(m->>'institution'), ''),
    case when (m->>'hsc_batch') ~ '^\d{4}$' then (m->>'hsc_batch')::smallint end,
    case when (m->>'ssc_batch') ~ '^\d{4}$' then (m->>'ssc_batch')::smallint end
  ) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Queue helper (internal)
create or replace function public.queue_email(p_to text, p_template text, p_payload jsonb,
  p_send_after timestamptz default now(), p_dedupe text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_to is null then return; end if;
  insert into public.email_outbox(to_email, template, payload, send_after, dedupe_key)
  values (p_to, p_template, coalesce(p_payload, '{}'::jsonb), p_send_after, p_dedupe)
  on conflict (dedupe_key) do nothing;
end $$;

create or replace function public.notify_user(p_user uuid, p_type text, p_title text, p_body text, p_link text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications(user_id, type, title, body, link) values (p_user, p_type, p_title, p_body, p_link)
$$;

create or replace function public.handle_user_confirmed() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nm text;
begin
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    select coalesce(full_name, display_name, '') into nm from public.profiles where id = new.id;
    perform public.queue_email(new.email, 'welcome', jsonb_build_object('name', nm), now(), 'welcome:' || new.id::text);
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_confirmed();

create or replace function public.audit(p_action text, p_type text, p_entity text, p_before jsonb, p_after jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log(actor_id, action, entity_type, entity_id, before, after)
  values ((select auth.uid()), p_action, p_type, p_entity, p_before, p_after)
$$;

-- ============ VIEWS ============
create view public.public_batches as
  select b.id, b.slug, b.title_bn, b.title_en, b.subtitle, b.category_id, b.banner_url, b.og_image_url,
         b.description_html, b.highlights, b.total_exams, b.start_date, b.end_date, b.price_bdt,
         b.compare_at_price_bdt, b.prizes_html, b.faq, b.status, b.is_featured, b.enrollment_open,
         b.seo_title, b.seo_description, b.sort_order, b.created_at, b.updated_at
  from public.batches b
  where b.status in ('published','coming_soon');

create view public.exams_with_state as
  select e.*,
    case
      when e.status = 'draft' then 'draft'
      when e.status = 'cancelled' then 'cancelled'
      when e.results_published_at is not null then 'results_published'
      when now() < e.starts_at then 'scheduled'
      when now() <= e.ends_at then 'live'
      else 'ended'
    end as state
  from public.exams e
  where public.is_staff() or (e.status <> 'draft' and public.batch_is_public(e.batch_id));

create view public.public_sample_questions as
  select q.id, q.subject_id, q.chapter_id, q.topic_id, q.difficulty, q.stem_html, q.stem_text,
         q.explanation_html, q.explanation_text, q.explanation_image_urls, q.source_label,
         q.source_year, q.source_kind, q.created_at, q.updated_at
  from public.questions q
  where q.is_public_sample and q.deleted_at is null and public.question_servable(q.review_status);

create view public.public_sample_options as
  select o.id, o.question_id, o.position, o.content_html, o.content_text, o.image_url, o.is_correct
  from public.question_options o
  join public.questions q on q.id = o.question_id
  where q.is_public_sample and q.deleted_at is null and public.question_servable(q.review_status);

-- ============ ENABLE RLS EVERYWHERE ============
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ============ BASE PRIVILEGES ============
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

grant select on
  public.exam_categories, public.subjects, public.chapters, public.topics, public.practice_sets,
  public.instructors, public.batch_instructors, public.batch_curriculum_items, public.plans,
  public.announcements, public.posts, public.prep_hubs, public.site_settings, public.slug_redirects,
  public.public_batches, public.exams_with_state, public.public_sample_questions, public.public_sample_options
  to anon, authenticated;

grant select on
  public.profiles, public.batches, public.questions, public.question_options, public.exams,
  public.exam_questions, public.practice_set_questions, public.attempts, public.attempt_answers,
  public.topic_stats, public.purchase_requests, public.payments, public.enrollments,
  public.subscriptions, public.waitlist, public.notifications, public.email_outbox, public.audit_log
  to authenticated;

grant insert, update, delete on
  public.exam_categories, public.subjects, public.chapters, public.topics, public.practice_sets,
  public.practice_set_questions, public.instructors, public.batch_instructors, public.batch_curriculum_items,
  public.plans, public.announcements, public.posts, public.prep_hubs, public.site_settings,
  public.slug_redirects, public.batches, public.exams, public.exam_questions, public.questions,
  public.question_options
  to authenticated;

grant update on public.purchase_requests, public.email_outbox to authenticated;
grant delete on public.email_outbox to authenticated;
grant insert on public.notifications to authenticated;
grant insert, delete on public.waitlist to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant update (full_name, display_name, phone, whatsapp, institution, hsc_batch, ssc_batch, district,
              avatar_url, show_on_leaderboard, last_seen_at) on public.profiles to authenticated;

-- ============ POLICIES ============
-- profiles
create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_select_staff on public.profiles for select to authenticated using (public.is_staff());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- taxonomy (public catalogue + staff writes)
create policy exam_categories_read on public.exam_categories for select to anon, authenticated
  using (status in ('active','coming_soon') or public.is_staff());
create policy exam_categories_write on public.exam_categories for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy subjects_read on public.subjects for select to anon, authenticated
  using (status in ('active','coming_soon') or public.is_staff());
create policy subjects_write on public.subjects for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy chapters_read on public.chapters for select to anon, authenticated
  using (status in ('active','coming_soon') or public.is_staff());
create policy chapters_write on public.chapters for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy topics_read on public.topics for select to anon, authenticated
  using (status in ('active','coming_soon') or public.is_staff());
create policy topics_write on public.topics for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- instructors
create policy instructors_read on public.instructors for select to anon, authenticated using (is_active or public.is_staff());
create policy instructors_write on public.instructors for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- questions: staff only (students use RPCs / public views)
create policy questions_staff on public.questions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy question_options_staff on public.question_options for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- batches: base table staff only; public reads go through public_batches view
create policy batches_staff_read on public.batches for select to authenticated using (public.is_staff());
create policy batches_admin_write on public.batches for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy batch_instructors_read on public.batch_instructors for select to anon, authenticated
  using (public.batch_is_public(batch_id) or public.is_staff());
create policy batch_instructors_write on public.batch_instructors for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy batch_curriculum_read on public.batch_curriculum_items for select to anon, authenticated
  using (public.batch_is_public(batch_id) or public.is_staff());
create policy batch_curriculum_write on public.batch_curriculum_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- exams: base table staff only; public via exams_with_state
create policy exams_staff_read on public.exams for select to authenticated using (public.is_staff());
create policy exams_admin_write on public.exams for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy exam_questions_staff_read on public.exam_questions for select to authenticated using (public.is_staff());
create policy exam_questions_admin_write on public.exam_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- practice
create policy practice_sets_read on public.practice_sets for select to anon, authenticated
  using (status in ('published','coming_soon') or public.is_staff());
create policy practice_sets_write on public.practice_sets for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy psq_staff_read on public.practice_set_questions for select to authenticated using (public.is_staff());
create policy psq_staff_write on public.practice_set_questions for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- attempts: staff read only; students use RPCs
create policy attempts_staff_read on public.attempts for select to authenticated using (public.is_staff());
create policy attempt_answers_staff_read on public.attempt_answers for select to authenticated using (public.is_staff());
create policy topic_stats_own on public.topic_stats for select to authenticated using (user_id = (select auth.uid()) or public.is_staff());

-- commerce
create policy plans_read on public.plans for select to anon, authenticated using (is_active or public.is_staff());
create policy plans_write on public.plans for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy pr_own_read on public.purchase_requests for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy pr_admin_update on public.purchase_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy payments_read on public.payments for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy enrollments_read on public.enrollments for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy subscriptions_read on public.subscriptions for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());

-- engagement
create policy waitlist_read on public.waitlist for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy waitlist_insert on public.waitlist for insert to authenticated with check (user_id = (select auth.uid()));
create policy waitlist_delete on public.waitlist for delete to authenticated using (user_id = (select auth.uid()));
create policy notifications_read on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notifications_staff_insert on public.notifications for insert to authenticated with check (public.is_admin());
create policy announcements_read on public.announcements for select to anon, authenticated
  using ((starts_at <= now() and (ends_at is null or ends_at > now())
          and (batch_id is null or public.has_batch_access((select auth.uid()), batch_id)))
         or public.is_staff());
create policy announcements_write on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- content
create policy posts_read on public.posts for select to anon, authenticated
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_staff());
create policy posts_write on public.posts for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy prep_hubs_read on public.prep_hubs for select to anon, authenticated
  using (status in ('active','coming_soon') or public.is_staff());
create policy prep_hubs_write on public.prep_hubs for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy site_settings_read on public.site_settings for select to anon, authenticated
  using (key not like 'private.%' or public.is_admin());
create policy site_settings_write on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy slug_redirects_read on public.slug_redirects for select to anon, authenticated using (true);
create policy slug_redirects_write on public.slug_redirects for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ops (admin only)
create policy outbox_admin on public.email_outbox for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy audit_admin_read on public.audit_log for select to authenticated using (public.is_admin());
-- rate_limits: no policies (RLS on, no access except security definer functions)

-- ============ STORAGE ============
insert into storage.buckets (id, name, public) values
  ('public-assets', 'public-assets', true),
  ('question-media', 'question-media', true),
  ('solution-media', 'solution-media', false),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "public read public-assets" on storage.objects for select using (bucket_id = 'public-assets');
create policy "public read question-media" on storage.objects for select using (bucket_id = 'question-media');
create policy "public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "staff write public-assets" on storage.objects for all to authenticated
  using (bucket_id = 'public-assets' and public.is_staff()) with check (bucket_id = 'public-assets' and public.is_staff());
create policy "staff write question-media" on storage.objects for all to authenticated
  using (bucket_id = 'question-media' and public.is_staff()) with check (bucket_id = 'question-media' and public.is_staff());
create policy "staff all solution-media" on storage.objects for all to authenticated
  using (bucket_id = 'solution-media' and public.is_staff()) with check (bucket_id = 'solution-media' and public.is_staff());
create policy "owner write avatars" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner update avatars" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner delete avatars" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
