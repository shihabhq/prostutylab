-- Fix: grant_enrollment inserted a text literal into an enum column (found by scripts/test-flows.mjs).
create or replace function public.grant_enrollment(
  p_user_id uuid, p_batch_id uuid, p_expires_at timestamptz default null,
  p_amount int default null, p_method public.payment_method default 'bkash_manual', p_trx_id text default null,
  p_paid_at timestamptz default now(), p_note text default null, p_request_id uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare b public.batches; v_pay uuid; v_exp timestamptz; v_id uuid; em text; nm text;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into b from public.batches where id = p_batch_id;
  if not found then raise exception 'batch_not_found'; end if;
  if p_amount is not null then
    v_pay := public._record_payment(p_user_id, p_request_id, p_amount, p_method, p_trx_id, p_paid_at, p_note);
  end if;
  v_exp := coalesce(p_expires_at,
    case when b.end_date is not null then ((b.end_date + 7)::timestamp at time zone 'Asia/Dhaka') end);

  select id into v_id from public.enrollments
    where user_id = p_user_id and batch_id = p_batch_id and status = 'active' and (expires_at is null or expires_at > now()) limit 1;
  if found then
    update public.enrollments set expires_at = v_exp, payment_id = coalesce(v_pay, payment_id), granted_by = (select auth.uid()) where id = v_id;
  else
    insert into public.enrollments(user_id, batch_id, payment_id, granted_by, source, expires_at)
    values (p_user_id, p_batch_id, v_pay, (select auth.uid()),
            (case when p_amount is null then 'complimentary' else 'manual' end)::public.grant_source, v_exp)
    returning id into v_id;
  end if;

  select u.email, coalesce(p.full_name, '') into em, nm from auth.users u join public.profiles p on p.id = u.id where u.id = p_user_id;
  perform public.queue_email(em, 'enrollment_confirmed',
    jsonb_build_object('name', nm, 'batch', b.title_bn, 'batch_slug', b.slug, 'community_url', b.whatsapp_community_url),
    now(), 'enroll:' || v_id::text || ':' || to_char(now(), 'YYYYMMDDHH24MI'));
  perform public.notify_user(p_user_id, 'enrollment', 'ব্যাচ চালু হয়েছে', b.title_bn || ' এখন তোমার জন্য আনলক।', '/batches/' || b.slug);
  perform public.audit('grant_enrollment', 'enrollment', v_id::text, null,
    jsonb_build_object('user_id', p_user_id, 'batch_id', p_batch_id, 'expires_at', v_exp));
  return v_id;
end $$;
