-- Scheduled jobs, reminders, expiry, waitlist notifications

create or replace function public.expire_grants() returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.enrollments set status = 'expired' where status = 'active' and expires_at is not null and expires_at <= now();
  update public.subscriptions set status = 'expired' where status = 'active' and ends_at <= now();
  update public.purchase_requests set status = 'expired' where status in ('pending','contacted') and created_at < now() - interval '30 days';
  delete from public.rate_limits where window_start < now() - interval '2 days';

  -- subscription ends within 3 days (and no later subscription already queued)
  insert into public.email_outbox(to_email, template, payload, dedupe_key)
  select u.email, 'subscription_ending', jsonb_build_object('name', coalesce(p.full_name, ''), 'ends_at', s.ends_at), 'subend:' || s.id::text
  from public.subscriptions s
  join auth.users u on u.id = s.user_id join public.profiles p on p.id = s.user_id
  where s.status = 'active' and s.ends_at > now() and s.ends_at <= now() + interval '3 days'
    and not exists (select 1 from public.subscriptions s2 where s2.user_id = s.user_id and s2.status = 'active' and s2.ends_at > s.ends_at)
  on conflict (dedupe_key) do nothing;
end $$;

create or replace function public.queue_exam_reminders() returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- 24h reminder
  insert into public.email_outbox(to_email, template, payload, dedupe_key)
  select u.email, 'exam_reminder',
    jsonb_build_object('name', coalesce(p.full_name, ''), 'exam', e.title, 'starts_at', e.starts_at, 'batch_slug', b.slug, 'exam_slug', e.slug, 'when', '24h'),
    'rem24:' || e.id::text || ':' || u.id::text
  from public.exams e join public.batches b on b.id = e.batch_id
  join public.profiles p on true
  join auth.users u on u.id = p.id
  where e.status = 'scheduled' and e.starts_at > now() + interval '23 hours' and e.starts_at <= now() + interval '24 hours'
    and public.has_batch_access(p.id, e.batch_id)
  on conflict (dedupe_key) do nothing;
  -- 1h reminder
  insert into public.email_outbox(to_email, template, payload, dedupe_key)
  select u.email, 'exam_reminder',
    jsonb_build_object('name', coalesce(p.full_name, ''), 'exam', e.title, 'starts_at', e.starts_at, 'batch_slug', b.slug, 'exam_slug', e.slug, 'when', '1h'),
    'rem1:' || e.id::text || ':' || u.id::text
  from public.exams e join public.batches b on b.id = e.batch_id
  join public.profiles p on true
  join auth.users u on u.id = p.id
  where e.status = 'scheduled' and e.starts_at > now() and e.starts_at <= now() + interval '1 hour'
    and public.has_batch_access(p.id, e.batch_id)
  on conflict (dedupe_key) do nothing;
end $$;

-- Admin: email everyone waiting for an item that has launched
create or replace function public.notify_waitlist(p_target_type public.waitlist_target, p_target_id uuid, p_title text, p_link text) returns int
language plpgsql security definer set search_path = '' as $$
declare n int := 0; r record;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  for r in
    select w.id, w.user_id, coalesce(u.email, w.email) as em, coalesce(p.full_name, '') as nm
    from public.waitlist w
    left join auth.users u on u.id = w.user_id
    left join public.profiles p on p.id = w.user_id
    where w.target_type = p_target_type and w.target_id = p_target_id and w.notified_at is null
  loop
    perform public.queue_email(r.em, 'waitlist_launch', jsonb_build_object('name', r.nm, 'title', p_title, 'link', p_link),
      now(), 'waitlist:' || r.id::text);
    if r.user_id is not null then
      perform public.notify_user(r.user_id, 'waitlist_launch', p_title || ' চালু হয়েছে', null, p_link);
    end if;
    update public.waitlist set notified_at = now() where id = r.id;
    n := n + 1;
  end loop;
  perform public.audit('notify_waitlist', p_target_type::text, p_target_id::text, null, jsonb_build_object('count', n));
  return n;
end $$;
revoke execute on function public.notify_waitlist(public.waitlist_target, uuid, text, text) from public, anon;
grant execute on function public.notify_waitlist(public.waitlist_target, uuid, text, text) to authenticated, service_role;

-- Admin: demand counts for coming-soon items
create or replace function public.get_waitlist_demand() returns table(target_type public.waitlist_target, target_id uuid, total bigint, pending bigint)
language sql stable security definer set search_path = '' as $$
  select w.target_type, w.target_id, count(*), count(*) filter (where w.notified_at is null)
  from public.waitlist w where public.is_admin() group by 1, 2
$$;
revoke execute on function public.get_waitlist_demand() from public, anon;
grant execute on function public.get_waitlist_demand() to authenticated, service_role;

-- Admin dashboard KPIs
create or replace function public.get_admin_kpis() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare res jsonb;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'signups_30d', (select count(*) from public.profiles where created_at > now() - interval '30 days'),
    'signups_today', (select count(*) from public.profiles where created_at >= date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'),
    'active_subscribers', (select count(distinct user_id) from public.subscriptions where status = 'active' and now() between starts_at and ends_at),
    'active_enrollments', (select count(*) from public.enrollments where status = 'active' and (expires_at is null or expires_at > now())),
    'pending_requests', (select count(*) from public.purchase_requests where status in ('pending','contacted')),
    'oldest_pending_at', (select min(created_at) from public.purchase_requests where status in ('pending','contacted')),
    'payments_30d', (select coalesce(sum(amount_bdt), 0) from public.payments where paid_at > now() - interval '30 days'),
    'payments_month', (select coalesce(sum(amount_bdt), 0) from public.payments where paid_at >= date_trunc('month', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'),
    'requests_30d', (select count(*) from public.purchase_requests where created_at > now() - interval '30 days'),
    'fulfilled_30d', (select count(*) from public.purchase_requests where status = 'fulfilled' and created_at > now() - interval '30 days'),
    'exams_upcoming', (select count(*) from public.exams where status = 'scheduled' and starts_at > now()),
    'exams_live', (select count(*) from public.exams where status = 'scheduled' and now() between starts_at and ends_at),
    'attempts_by_day', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'count', c) order by d) from (
        select to_char(date_trunc('day', started_at at time zone 'Asia/Dhaka'), 'YYYY-MM-DD') as d, count(*) as c
        from public.attempts where started_at > now() - interval '30 days' group by 1) x), '[]'::jsonb),
    'payments_by_day', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'amount', c) order by d) from (
        select to_char(date_trunc('day', paid_at at time zone 'Asia/Dhaka'), 'YYYY-MM-DD') as d, sum(amount_bdt) as c
        from public.payments where paid_at > now() - interval '30 days' group by 1) x), '[]'::jsonb),
    'signups_by_day', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'count', c) order by d) from (
        select to_char(date_trunc('day', created_at at time zone 'Asia/Dhaka'), 'YYYY-MM-DD') as d, count(*) as c
        from public.profiles where created_at > now() - interval '30 days' group by 1) x), '[]'::jsonb)
  ) into res;
  return res;
end $$;
revoke execute on function public.get_admin_kpis() from public, anon;
grant execute on function public.get_admin_kpis() to authenticated, service_role;

-- ============ pg_cron schedules (skipped quietly if the extension is unavailable) ============
do $$
begin
  create extension if not exists pg_cron;
exception when others then
  raise notice 'pg_cron not available: %', sqlerrm;
end $$;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('pl-finalize-attempts','pl-expire-grants','pl-exam-reminders');
    perform cron.schedule('pl-finalize-attempts', '* * * * *', 'select public.finalize_expired_attempts()');
    perform cron.schedule('pl-expire-grants', '15 * * * *', 'select public.expire_grants()');
    perform cron.schedule('pl-exam-reminders', '*/10 * * * *', 'select public.queue_exam_reminders()');
  end if;
exception when others then
  raise notice 'cron scheduling skipped: %', sqlerrm;
end $$;
