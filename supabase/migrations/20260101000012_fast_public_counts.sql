-- Public count RPCs timed out for anon once the bank passed ~30k questions:
-- question_servable() is security definer (not inlinable) and re-read site_settings per row.
-- Read the setting once, filter on review_status directly, and use a covering index.

create index if not exists questions_counts_idx
  on public.questions (review_status, subject_id, chapter_id, topic_id, is_public_sample)
  where deleted_at is null;

create index if not exists practice_set_questions_set_idx
  on public.practice_set_questions (practice_set_id, question_id);

create or replace function public.servable_review_statuses()
returns public.review_status[]
language sql stable security definer set search_path = '' as $$
  select case
    when coalesce((select (value)::text = 'true' from public.site_settings where key = 'require_approved_questions'), false)
      then array['approved']::public.review_status[]
    else array['approved', 'needs_review']::public.review_status[] end
$$;

create or replace function public.get_question_counts()
returns table(level text, id uuid, total bigint, public_samples bigint)
language plpgsql stable security definer set search_path = '' as $$
declare ok public.review_status[] := public.servable_review_statuses();
begin
  return query
  with q as (
    select subject_id, chapter_id, topic_id, is_public_sample
    from public.questions
    where deleted_at is null and review_status = any(ok))
  select 'subject'::text, q.subject_id, count(*), count(*) filter (where q.is_public_sample) from q group by q.subject_id
  union all
  select 'chapter'::text, q.chapter_id, count(*), count(*) filter (where q.is_public_sample) from q where q.chapter_id is not null group by q.chapter_id
  union all
  select 'topic'::text, q.topic_id, count(*), count(*) filter (where q.is_public_sample) from q where q.topic_id is not null group by q.topic_id;
end $$;

create or replace function public.get_practice_set_counts()
returns table(id uuid, total bigint)
language plpgsql stable security definer set search_path = '' as $$
declare ok public.review_status[] := public.servable_review_statuses();
begin
  return query
  with fixed as (
    select x.practice_set_id, count(*) as n
    from public.practice_set_questions x
    join public.questions q on q.id = x.question_id
    where q.deleted_at is null and q.review_status = any(ok)
    group by x.practice_set_id)
  select ps.id,
    case when ps.selection = 'fixed' then coalesce(f.n, 0) else coalesce(ps.question_count, 0)::bigint end
  from public.practice_sets ps
  left join fixed f on f.practice_set_id = ps.id
  where ps.status in ('published', 'coming_soon');
end $$;

revoke execute on function public.servable_review_statuses() from public, anon, authenticated;
grant execute on function public.servable_review_statuses() to service_role;
revoke execute on function public.get_question_counts(), public.get_practice_set_counts() from public;
grant execute on function public.get_question_counts(), public.get_practice_set_counts() to anon, authenticated, service_role;
