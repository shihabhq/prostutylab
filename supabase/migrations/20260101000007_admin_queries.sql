-- Admin-only listing helpers that need auth.users (email) or heavy joins.

create or replace function public.admin_list_requests(
  p_q text default null, p_status text default null, p_limit int default 50, p_offset int default 0)
returns table(id uuid, code text, status public.purchase_status, item_type public.purchase_item_type, item_name text, price int,
  created_at timestamptz, user_note text, user_bkash_trx_id text, admin_note text, user_id uuid, full_name text, email text,
  phone text, whatsapp text, handled_at timestamptz, total bigint)
language plpgsql stable security definer set search_path = '' as $$
declare q text := '%' || replace(replace(replace(btrim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select r.id, r.code, r.status, r.item_type,
    case when r.item_type = 'batch' then b.title_bn else pl.name_bn end, r.quoted_price_bdt,
    r.created_at, r.user_note, r.user_bkash_trx_id, r.admin_note, r.user_id, p.full_name, u.email::text, p.phone, p.whatsapp, r.handled_at,
    count(*) over ()
  from public.purchase_requests r
  join public.profiles p on p.id = r.user_id
  join auth.users u on u.id = r.user_id
  left join public.batches b on b.id = r.batch_id
  left join public.plans pl on pl.id = r.plan_id
  where (p_status is null or p_status = '' or r.status::text = p_status or (p_status = 'open' and r.status in ('pending','contacted','paid')))
    and (btrim(coalesce(p_q, '')) = '' or r.code ilike q or p.full_name ilike q or u.email ilike q or p.phone ilike q or p.whatsapp ilike q or r.user_bkash_trx_id ilike q)
  order by (r.status in ('pending','contacted','paid')) desc,
           case when r.status in ('pending','contacted','paid') then r.created_at end asc,
           r.created_at desc
  limit least(p_limit, 200) offset greatest(p_offset, 0);
end $$;

create or replace function public.admin_list_users(
  p_q text default null, p_role text default null, p_has_sub boolean default null, p_batch uuid default null,
  p_limit int default 50, p_offset int default 0)
returns table(id uuid, email text, full_name text, phone text, institution text, role public.user_role, created_at timestamptz,
  has_sub boolean, enrolled_count bigint, total bigint)
language plpgsql stable security definer set search_path = '' as $$
declare q text := '%' || replace(replace(replace(btrim(coalesce(p_q, '')), '\', '\\'), '%', '\%'), '_', '\_') || '%';
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select p.id, u.email::text, p.full_name, p.phone, p.institution, p.role, p.created_at,
    public.has_active_subscription(p.id),
    (select count(*) from public.enrollments e where e.user_id = p.id and e.status = 'active' and (e.expires_at is null or e.expires_at > now())),
    count(*) over ()
  from public.profiles p join auth.users u on u.id = p.id
  where (btrim(coalesce(p_q, '')) = '' or p.full_name ilike q or u.email ilike q or p.phone ilike q or p.whatsapp ilike q or p.institution ilike q)
    and (p_role is null or p_role = '' or p.role::text = p_role)
    and (p_has_sub is null or public.has_active_subscription(p.id) = p_has_sub)
    and (p_batch is null or exists (select 1 from public.enrollments e where e.user_id = p.id and e.batch_id = p_batch and e.status = 'active'))
  order by p.created_at desc
  limit least(p_limit, 200) offset greatest(p_offset, 0);
end $$;

create or replace function public.admin_get_user(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare res jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object('profile', to_jsonb(p), 'email', u.email, 'last_sign_in_at', u.last_sign_in_at,
    'email_confirmed_at', u.email_confirmed_at) into res
  from public.profiles p join auth.users u on u.id = p.id where p.id = p_id;
  return res;
end $$;

create or replace function public.admin_batch_students(p_batch_id uuid)
returns table(enrollment_id uuid, user_id uuid, email text, full_name text, phone text, institution text, source public.grant_source,
  starts_at timestamptz, expires_at timestamptz, status public.grant_status)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select e.id, e.user_id, u.email::text, p.full_name, p.phone, p.institution, e.source, e.starts_at, e.expires_at, e.status
  from public.enrollments e join public.profiles p on p.id = e.user_id join auth.users u on u.id = e.user_id
  where e.batch_id = p_batch_id order by e.created_at desc;
end $$;

create or replace function public.admin_bulk_grant(p_batch_id uuid, p_emails text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare em text; uid uuid; ok int := 0; missing text[] := '{}';
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  foreach em in array p_emails loop
    select id into uid from auth.users where lower(email) = lower(btrim(em));
    if uid is null then missing := array_append(missing, em);
    else perform public.grant_enrollment(uid, p_batch_id, null, null, 'other', null, now(), 'bulk grant', null); ok := ok + 1;
    end if;
    uid := null;
  end loop;
  return jsonb_build_object('granted', ok, 'not_found', to_jsonb(missing));
end $$;

create or replace function public.admin_exam_results(p_exam_id uuid)
returns table(attempt_id uuid, user_id uuid, full_name text, email text, institution text, status public.attempt_status, score numeric,
  total_marks numeric, correct_count int, wrong_count int, skipped_count int, time_taken_seconds int, rank int, tab_switch_count int,
  started_at timestamptz, submitted_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select a.id, a.user_id, p.full_name, u.email::text, p.institution, a.status, a.score, a.total_marks, a.correct_count, a.wrong_count,
    a.skipped_count, a.time_taken_seconds, a.rank, a.tab_switch_count, a.started_at, a.submitted_at
  from public.attempts a join public.profiles p on p.id = a.user_id join auth.users u on u.id = a.user_id
  where a.exam_id = p_exam_id and a.status <> 'voided'
  order by a.rank nulls last, a.score desc nulls last, a.started_at;
end $$;

-- Per-student answer sheet for an exam attempt (admin only)
create or replace function public.admin_attempt_sheet(p_attempt_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare res jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'attempt', to_jsonb(a) - 'option_orders',
    'questions', (select jsonb_agg(jsonb_build_object('position', qi.ord, 'stem', left(q.stem_text, 200),
        'selected', (select o.position from public.question_options o where o.id = aa.selected_option_id),
        'correct', (select o.position from public.question_options o where o.question_id = q.id and o.is_correct),
        'is_correct', aa.is_correct) order by qi.ord)
      from unnest(a.question_ids) with ordinality as qi(qid, ord)
      join public.questions q on q.id = qi.qid
      left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = q.id))
  into res from public.attempts a where a.id = p_attempt_id;
  return res;
end $$;

-- Coverage report: question counts per subject/chapter/topic (all review states)
create or replace function public.admin_coverage()
returns table(level text, id uuid, total bigint, approved bigint, needs_review bigint, draft bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return query
  with q as (select subject_id, chapter_id, topic_id, review_status from public.questions where deleted_at is null)
  select 'subject', subject_id, count(*), count(*) filter (where review_status = 'approved'), count(*) filter (where review_status = 'needs_review'), count(*) filter (where review_status = 'draft') from q group by subject_id
  union all
  select 'chapter', chapter_id, count(*), count(*) filter (where review_status = 'approved'), count(*) filter (where review_status = 'needs_review'), count(*) filter (where review_status = 'draft') from q where chapter_id is not null group by chapter_id
  union all
  select 'topic', topic_id, count(*), count(*) filter (where review_status = 'approved'), count(*) filter (where review_status = 'needs_review'), count(*) filter (where review_status = 'draft') from q where topic_id is not null group by topic_id;
end $$;

revoke execute on function
  public.admin_list_requests(text, text, int, int), public.admin_list_users(text, text, boolean, uuid, int, int), public.admin_get_user(uuid),
  public.admin_batch_students(uuid), public.admin_bulk_grant(uuid, text[]), public.admin_exam_results(uuid),
  public.admin_attempt_sheet(uuid), public.admin_coverage() from public, anon, authenticated;
grant execute on function
  public.admin_list_requests(text, text, int, int), public.admin_list_users(text, text, boolean, uuid, int, int), public.admin_get_user(uuid),
  public.admin_batch_students(uuid), public.admin_bulk_grant(uuid, text[]), public.admin_exam_results(uuid),
  public.admin_attempt_sheet(uuid), public.admin_coverage() to authenticated, service_role;

-- Optional: call once after deploying the client to run the email processor every minute via pg_net.
create or replace function public.schedule_email_cron(p_url text, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  begin create extension if not exists pg_net with schema extensions; exception when others then null; end;
  perform cron.unschedule(jobid) from cron.job where jobname = 'pl-process-emails';
  perform cron.schedule('pl-process-emails', '* * * * *',
    format($c$select net.http_post(url := %L, headers := jsonb_build_object('Authorization', 'Bearer ' || %L), timeout_milliseconds := 20000)$c$, p_url, p_secret));
end $$;
revoke execute on function public.schedule_email_cron(text, text) from public, anon, authenticated;
