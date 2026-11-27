-- Public aggregate helpers (counts only, no question content)

create or replace function public.get_question_counts()
returns table(level text, id uuid, total bigint, public_samples bigint)
language sql stable security definer set search_path = '' as $$
  with q as (
    select subject_id, chapter_id, topic_id, is_public_sample
    from public.questions
    where deleted_at is null and public.question_servable(review_status))
  select 'subject', subject_id, count(*), count(*) filter (where is_public_sample) from q group by subject_id
  union all
  select 'chapter', chapter_id, count(*), count(*) filter (where is_public_sample) from q where chapter_id is not null group by chapter_id
  union all
  select 'topic', topic_id, count(*), count(*) filter (where is_public_sample) from q where topic_id is not null group by topic_id
$$;

create or replace function public.get_practice_set_counts()
returns table(id uuid, total bigint)
language sql stable security definer set search_path = '' as $$
  select ps.id,
    case when ps.selection = 'fixed' then
      (select count(*) from public.practice_set_questions x join public.questions q on q.id = x.question_id
        where x.practice_set_id = ps.id and q.deleted_at is null and public.question_servable(q.review_status))
    else coalesce(ps.question_count, 0)::bigint end
  from public.practice_sets ps where ps.status in ('published','coming_soon')
$$;

create or replace function public.get_my_topic_weakness(p_limit int default 5)
returns table(topic_id uuid, chapter_id uuid, subject_id uuid, attempted int, correct int, topic_name text, chapter_slug text, subject_slug text, topic_slug text)
language sql stable security definer set search_path = '' as $$
  select s.topic_id, s.chapter_id, s.subject_id, s.attempted, s.correct, t.name_bn, c.slug, sub.slug, t.slug
  from public.topic_stats s
  join public.topics t on t.id = s.topic_id
  join public.chapters c on c.id = t.chapter_id
  join public.subjects sub on sub.id = c.subject_id
  where s.user_id = (select auth.uid()) and s.attempted >= 5
  order by (s.correct::numeric / s.attempted) asc, s.attempted desc
  limit least(coalesce(p_limit, 5), 20)
$$;

revoke execute on function public.get_question_counts(), public.get_practice_set_counts(), public.get_my_topic_weakness(int) from public, anon, authenticated;
grant execute on function public.get_question_counts(), public.get_practice_set_counts() to anon, authenticated, service_role;
grant execute on function public.get_my_topic_weakness(int) to authenticated, service_role;
