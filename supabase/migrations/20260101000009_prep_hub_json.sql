-- JSON twins for rich fields that only had HTML, so the editor can reload them.
alter table public.prep_hubs add column if not exists intro_json jsonb;
alter table public.exams add column if not exists description_json jsonb;
alter table public.exams add column if not exists instructions_json jsonb;

-- exams_with_state uses e.* so the new columns appear; recreate it so the view picks them up.
drop view if exists public.exams_with_state;
create view public.exams_with_state as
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
