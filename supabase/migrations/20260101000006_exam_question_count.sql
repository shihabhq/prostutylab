-- Expose only the number of questions of an exam (never the questions) on the public exam view.
create or replace view public.exams_with_state as
  select e.*,
    case
      when e.status = 'draft' then 'draft'
      when e.status = 'cancelled' then 'cancelled'
      when e.results_published_at is not null then 'results_published'
      when now() < e.starts_at then 'scheduled'
      when now() <= e.ends_at then 'live'
      else 'ended'
    end as state,
    (select count(*) from public.exam_questions x where x.exam_id = e.id)::int as question_count
  from public.exams e
  where public.is_staff() or (e.status <> 'draft' and public.batch_is_public(e.batch_id));
grant select on public.exams_with_state to anon, authenticated;
