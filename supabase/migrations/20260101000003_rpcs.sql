-- Server-side logic. All security definer, search_path = '', auth.uid() checked.

create or replace function public.server_now() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;

-- ============ PURCHASE REQUESTS ============
create or replace function public.create_purchase_request(
  p_item_type public.purchase_item_type, p_batch_id uuid, p_plan_id uuid,
  p_trx text default null, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  v_price int; v_title text; v_code text; v_id uuid; tries int := 0;
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; open_count int; em text; i int;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if not public.check_rate_limit('pr:' || uid::text, 10, 3600) then raise exception 'rate_limited'; end if;
  select count(*) into open_count from public.purchase_requests
    where user_id = uid and status in ('pending','contacted');
  if open_count >= 5 then raise exception 'too_many_open_requests'; end if;

  if p_item_type = 'batch' then
    select price_bdt, title_bn into v_price, v_title from public.batches
      where id = p_batch_id and status = 'published' and enrollment_open;
    if not found then raise exception 'batch_unavailable'; end if;
    if public.has_batch_access(uid, p_batch_id) then raise exception 'already_has_access'; end if;
    p_plan_id := null;
  else
    select price_bdt, name_bn into v_price, v_title from public.plans where id = p_plan_id and is_active;
    if not found then raise exception 'plan_unavailable'; end if;
    p_batch_id := null;
  end if;

  loop
    v_code := 'PL-';
    for i in 1..(case when tries > 8 then 6 else 4 end) loop
      v_code := v_code || substr(chars, 1 + floor(random() * length(chars))::int, 1);
    end loop;
    begin
      insert into public.purchase_requests(code, user_id, item_type, batch_id, plan_id, quoted_price_bdt, user_note, user_bkash_trx_id)
      values (v_code, uid, p_item_type, p_batch_id, p_plan_id, v_price, left(nullif(btrim(p_note), ''), 500), left(nullif(btrim(p_trx), ''), 40))
      returning id into v_id;
      exit;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 20 then raise exception 'code_generation_failed'; end if;
    end;
  end loop;

  select email into em from auth.users where id = uid;
  perform public.queue_email(em, 'purchase_request_received',
    jsonb_build_object('code', v_code, 'item', v_title, 'price', v_price), now(), 'prreq:' || v_id::text);
  perform public.notify_user(uid, 'purchase_request', 'রিকোয়েস্ট জমা হয়েছে',
    v_title || ' — কোড: ' || v_code, '/dashboard/requests');
  return jsonb_build_object('id', v_id, 'code', v_code, 'item', v_title, 'price', v_price);
end $$;

-- ============ ATTEMPT ENGINE ============
create or replace function public.start_attempt(
  p_exam_id uuid default null, p_practice_set_id uuid default null, p_scope jsonb default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  ex public.exams; ps public.practice_sets; ex_att public.attempts;
  qids uuid[]; orders jsonb; v_id uuid; v_deadline timestamptz; shuf_q boolean := true; shuf_o boolean := true;
  v_title text; v_neg numeric := 0; v_marks numeric := 1; v_mode public.attempt_mode;
  v_count int; v_sub uuid; v_dur int; v_chapters uuid[]; v_topics uuid[]; v_subj uuid;
  v_is_sub boolean;
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  if p_exam_id is not null then
    -- ===== scheduled exam =====
    select * into ex from public.exams where id = p_exam_id;
    if not found or ex.status not in ('scheduled','live') or ex.results_published_at is not null then
      raise exception 'exam_unavailable';
    end if;
    if not public.has_batch_access(uid, ex.batch_id) then raise exception 'no_access'; end if;
    select * into ex_att from public.attempts where user_id = uid and exam_id = ex.id and status <> 'voided';
    if found then
      if ex_att.status = 'in_progress' then return ex_att.id; end if;
      raise exception 'already_attempted';
    end if;
    if now() < ex.starts_at then raise exception 'exam_not_started'; end if;
    if now() >= ex.ends_at then raise exception 'exam_ended'; end if;
    if not ex.allow_late_start and now() > ex.starts_at + interval '5 minutes' then raise exception 'late_start_not_allowed'; end if;
    v_mode := 'exam'; v_title := ex.title; v_neg := ex.negative_marks_per_wrong; v_marks := ex.marks_per_question;
    shuf_q := ex.shuffle_questions; shuf_o := ex.shuffle_options;
    v_deadline := least(now() + make_interval(mins => ex.duration_minutes), ex.ends_at);
    select array_agg(x.question_id order by case when shuf_q then random() else x.position end) into qids
      from public.exam_questions x join public.questions q on q.id = x.question_id
      where x.exam_id = ex.id and q.deleted_at is null;

  elsif p_practice_set_id is not null then
    -- ===== practice set =====
    select * into ps from public.practice_sets where id = p_practice_set_id;
    if not found then raise exception 'not_found'; end if;
    if not public.can_take_practice_set(uid, ps.id) then raise exception 'no_access'; end if;
    select id into v_id from public.attempts where user_id = uid and practice_set_id = ps.id and status = 'in_progress'
      and (deadline_at is null or deadline_at > now()) and started_at > now() - interval '24 hours' limit 1;
    if found then return v_id; end if;
    v_mode := 'practice'; v_title := ps.title; v_neg := ps.negative_marks_per_wrong;
    if ps.duration_minutes is not null then v_deadline := now() + make_interval(mins => ps.duration_minutes); end if;
    if ps.selection = 'fixed' then
      shuf_q := false;
      select array_agg(x.question_id order by x.position) into qids
        from public.practice_set_questions x join public.questions q on q.id = x.question_id
        where x.practice_set_id = ps.id and q.deleted_at is null and public.question_servable(q.review_status);
    else
      select array_agg(id) into qids from (
        select q.id from public.questions q
        where q.deleted_at is null and public.question_servable(q.review_status)
          and (ps.topic_id is null or q.topic_id = ps.topic_id)
          and (ps.chapter_id is null or q.chapter_id = ps.chapter_id)
          and (ps.subject_id is null or q.subject_id = ps.subject_id)
        order by random() limit coalesce(ps.question_count, 20)) s;
    end if;

  elsif p_scope is not null then
    -- ===== custom quiz =====
    v_mode := 'custom'; v_title := 'কাস্টম কুইজ';
    v_is_sub := public.has_active_subscription(uid);
    v_count := coalesce((p_scope->>'count')::int, 10);
    if v_count not in (10,20,30,50) then raise exception 'bad_count'; end if;
    if not v_is_sub then
      v_count := least(v_count, 10);
      if not public.check_rate_limit('custom:' || uid::text, 3, 86400) then raise exception 'custom_limit_reached'; end if;
    end if;
    v_subj := nullif(p_scope->>'subject_id', '')::uuid;
    if v_subj is null then raise exception 'subject_required'; end if;
    select coalesce(array_agg(x::uuid), '{}') into v_chapters from jsonb_array_elements_text(coalesce(p_scope->'chapter_ids', '[]'::jsonb)) x;
    select coalesce(array_agg(x::uuid), '{}') into v_topics from jsonb_array_elements_text(coalesce(p_scope->'topic_ids', '[]'::jsonb)) x;
    v_dur := nullif(p_scope->>'duration_minutes', '')::int;
    if v_dur is not null then v_deadline := now() + make_interval(mins => least(greatest(v_dur, 1), 240)); end if;
    select array_agg(id) into qids from (
      select q.id from public.questions q
      where q.deleted_at is null and public.question_servable(q.review_status) and q.subject_id = v_subj
        and (cardinality(v_topics) = 0 or q.topic_id = any(v_topics))
        and (cardinality(v_chapters) = 0 or cardinality(v_topics) > 0 or q.chapter_id = any(v_chapters))
      order by random() limit v_count) s;
    p_scope := jsonb_build_object('subject_id', v_subj, 'chapter_ids', to_jsonb(v_chapters), 'topic_ids', to_jsonb(v_topics), 'count', v_count);
  else
    raise exception 'bad_request';
  end if;

  if qids is null or cardinality(qids) = 0 then raise exception 'no_questions'; end if;

  select jsonb_object_agg(q.qid::text, (
    select jsonb_agg(o.id order by case when shuf_o then random() else o.position end)
    from public.question_options o where o.question_id = q.qid))
  into orders from unnest(qids) as q(qid);

  insert into public.attempts(user_id, mode, exam_id, practice_set_id, scope, title, question_ids, option_orders,
                              negative_marks_per_wrong, marks_per_question, deadline_at)
  values (uid, v_mode, p_exam_id, p_practice_set_id, p_scope, v_title, qids, orders, v_neg, v_marks, v_deadline)
  returning id into v_id;
  return v_id;
end $$;

-- practice on a finished exam (after results are published)
create or replace function public.start_exam_practice(p_exam_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); ex public.exams; qids uuid[]; orders jsonb; v_id uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select * into ex from public.exams where id = p_exam_id;
  if not found or ex.results_published_at is null or not ex.available_as_practice_after_results then raise exception 'exam_unavailable'; end if;
  if not public.has_batch_access(uid, ex.batch_id) then raise exception 'no_access'; end if;
  select array_agg(x.question_id order by random()) into qids
    from public.exam_questions x join public.questions q on q.id = x.question_id
    where x.exam_id = ex.id and q.deleted_at is null;
  if qids is null then raise exception 'no_questions'; end if;
  select jsonb_object_agg(q.qid::text, (select jsonb_agg(o.id order by random()) from public.question_options o where o.question_id = q.qid))
    into orders from unnest(qids) as q(qid);
  insert into public.attempts(user_id, mode, scope, title, question_ids, option_orders, negative_marks_per_wrong, marks_per_question)
  values (uid, 'practice', jsonb_build_object('exam_id', ex.id), ex.title || ' (প্র্যাকটিস)', qids, orders, ex.negative_marks_per_wrong, ex.marks_per_question)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.get_attempt_questions(p_attempt_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); a public.attempts; res jsonb;
begin
  select * into a from public.attempts where id = p_attempt_id and user_id = uid;
  if not found then raise exception 'not_found'; end if;
  if a.status <> 'in_progress' then raise exception 'attempt_closed'; end if;
  if a.deadline_at is not null and now() > a.deadline_at + interval '30 seconds' then
    perform public._grade_attempt(a.id, 'auto_submitted', a.deadline_at);
    raise exception 'attempt_closed';
  end if;
  select jsonb_build_object(
    'attempt', jsonb_build_object('id', a.id, 'mode', a.mode, 'title', a.title, 'started_at', a.started_at,
      'deadline_at', a.deadline_at, 'now', now(), 'total', cardinality(a.question_ids),
      'negative', a.negative_marks_per_wrong, 'exam_id', a.exam_id),
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'position', qi.ord, 'stem_html', q.stem_html,
        'options', (
          select jsonb_agg(jsonb_build_object('id', o.id, 'html', o.content_html, 'image_url', o.image_url) order by oo.ord2)
          from jsonb_array_elements_text(coalesce(a.option_orders -> q.id::text, '[]'::jsonb)) with ordinality as oo(oid, ord2)
          join public.question_options o on o.id = oo.oid::uuid),
        'selected_option_id', aa.selected_option_id,
        'marked', coalesce(aa.marked_for_review, false)) order by qi.ord)
      from unnest(a.question_ids) with ordinality as qi(qid, ord)
      join public.questions q on q.id = qi.qid
      left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = q.id))
  into res;
  return res;
end $$;

create or replace function public.save_answer(
  p_attempt_id uuid, p_question_id uuid, p_option_id uuid, p_marked boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); a record;
begin
  select user_id, status, deadline_at, question_ids into a from public.attempts where id = p_attempt_id;
  if not found or a.user_id <> uid then raise exception 'not_found'; end if;
  if a.status <> 'in_progress' then raise exception 'attempt_closed'; end if;
  if a.deadline_at is not null and now() > a.deadline_at + interval '30 seconds' then raise exception 'deadline_passed'; end if;
  if not (p_question_id = any(a.question_ids)) then raise exception 'bad_question'; end if;
  if p_option_id is not null and not exists (
    select 1 from public.question_options where id = p_option_id and question_id = p_question_id) then
    raise exception 'bad_option';
  end if;
  insert into public.attempt_answers(attempt_id, question_id, selected_option_id, marked_for_review, answered_at)
  values (p_attempt_id, p_question_id, p_option_id, coalesce(p_marked, false), case when p_option_id is null then null else now() end)
  on conflict (attempt_id, question_id) do update
    set selected_option_id = excluded.selected_option_id,
        marked_for_review = excluded.marked_for_review,
        answered_at = excluded.answered_at;
end $$;

create or replace function public.record_tab_switch(p_attempt_id uuid, p_count int) returns void
language sql security definer set search_path = '' as $$
  update public.attempts set tab_switch_count = greatest(tab_switch_count, least(p_count, 1000))
  where id = p_attempt_id and user_id = (select auth.uid()) and status = 'in_progress'
$$;

-- recompute counts/score from current answers (is_correct must be set)
create or replace function public._compute_attempt_score(p_attempt_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.attempts; c int; w int; s int; got numeric; tot numeric;
begin
  select * into a from public.attempts where id = p_attempt_id;
  select
    count(*) filter (where aa.is_correct is true),
    count(*) filter (where aa.selected_option_id is not null and aa.is_correct is not true),
    count(*) filter (where aa.selected_option_id is null),
    coalesce(sum(coalesce(eq.marks, a.marks_per_question)) filter (where aa.is_correct is true), 0),
    coalesce(sum(coalesce(eq.marks, a.marks_per_question)), 0)
  into c, w, s, got, tot
  from unnest(a.question_ids) as qid
  left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = qid
  left join public.exam_questions eq on eq.exam_id = a.exam_id and eq.question_id = qid;
  update public.attempts set correct_count = c, wrong_count = w, skipped_count = s,
    score = got - w * a.negative_marks_per_wrong, total_marks = tot
  where id = p_attempt_id;
end $$;

create or replace function public._grade_attempt(p_attempt_id uuid, p_status public.attempt_status, p_submitted_at timestamptz default now()) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.attempts; r record; sub_at timestamptz;
begin
  select * into a from public.attempts where id = p_attempt_id for update;
  if not found or a.status <> 'in_progress' then return; end if;
  update public.attempt_answers aa
    set is_correct = (select o.is_correct from public.question_options o where o.id = aa.selected_option_id)
    where aa.attempt_id = p_attempt_id;
  sub_at := least(p_submitted_at, now());
  update public.attempts set status = p_status, submitted_at = sub_at,
    time_taken_seconds = greatest(0, extract(epoch from (sub_at - a.started_at))::int)
    where id = p_attempt_id;
  perform public._compute_attempt_score(p_attempt_id);

  for r in
    select q.subject_id, q.chapter_id, q.topic_id, count(*)::int as n, (count(*) filter (where aa.is_correct is true))::int as c
    from public.attempt_answers aa join public.questions q on q.id = aa.question_id
    where aa.attempt_id = p_attempt_id and aa.selected_option_id is not null
    group by q.subject_id, q.chapter_id, q.topic_id
  loop
    update public.topic_stats set attempted = attempted + r.n, correct = correct + r.c
      where user_id = a.user_id and subject_id = r.subject_id
        and chapter_id is not distinct from r.chapter_id and topic_id is not distinct from r.topic_id;
    if not found then
      insert into public.topic_stats(user_id, subject_id, chapter_id, topic_id, attempted, correct)
      values (a.user_id, r.subject_id, r.chapter_id, r.topic_id, r.n, r.c);
    end if;
  end loop;
end $$;

create or replace function public.submit_attempt(p_attempt_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); a public.attempts;
begin
  select * into a from public.attempts where id = p_attempt_id and user_id = uid;
  if not found then raise exception 'not_found'; end if;
  if a.status = 'in_progress' then
    perform public._grade_attempt(a.id, 'submitted', now());
  end if;
  select * into a from public.attempts where id = p_attempt_id;
  return jsonb_build_object('id', a.id, 'status', a.status, 'mode', a.mode);
end $$;

create or replace function public.finalize_expired_attempts() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in select id, deadline_at from public.attempts
           where status = 'in_progress' and deadline_at is not null and deadline_at + interval '30 seconds' < now()
           order by deadline_at limit 1000
  loop
    perform public._grade_attempt(r.id, 'auto_submitted', r.deadline_at);
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.get_attempt_result(p_attempt_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid()); a public.attempts; ex public.exams;
  v_pct numeric; v_total int; res jsonb;
begin
  select * into a from public.attempts where id = p_attempt_id and (user_id = uid or public.is_staff());
  if not found then raise exception 'not_found'; end if;
  if a.status = 'in_progress' then raise exception 'attempt_open'; end if;

  if a.mode = 'exam' then
    select * into ex from public.exams where id = a.exam_id;
    if ex.results_published_at is null then
      return jsonb_build_object('published', false, 'mode', 'exam', 'title', a.title,
        'submitted_at', a.submitted_at, 'answered', coalesce(a.correct_count,0) + coalesce(a.wrong_count,0),
        'total', cardinality(a.question_ids), 'exam_id', a.exam_id);
    end if;
    select count(*), round(100.0 * count(*) filter (where x.score < a.score) / nullif(count(*), 0), 1)
      into v_total, v_pct from public.attempts x
      where x.exam_id = a.exam_id and x.status in ('submitted','auto_submitted');
  end if;

  select jsonb_build_object(
    'published', true, 'mode', a.mode, 'title', a.title, 'exam_id', a.exam_id,
    'summary', jsonb_build_object('score', a.score, 'total_marks', a.total_marks, 'correct', a.correct_count,
       'wrong', a.wrong_count, 'skipped', a.skipped_count, 'time_taken_seconds', a.time_taken_seconds,
       'rank', a.rank, 'percentile', v_pct, 'participants', v_total, 'negative', a.negative_marks_per_wrong,
       'submitted_at', a.submitted_at, 'total', cardinality(a.question_ids), 'tab_switch_count', a.tab_switch_count),
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'position', qi.ord, 'stem_html', q.stem_html,
        'options', (
          select jsonb_agg(jsonb_build_object('id', o.id, 'html', o.content_html, 'image_url', o.image_url, 'is_correct', o.is_correct) order by oo.ord2)
          from jsonb_array_elements_text(coalesce(a.option_orders -> q.id::text, '[]'::jsonb)) with ordinality as oo(oid, ord2)
          join public.question_options o on o.id = oo.oid::uuid),
        'selected_option_id', aa.selected_option_id, 'is_correct', aa.is_correct,
        'explanation_html', q.explanation_html, 'explanation_image_urls', q.explanation_image_urls,
        'subject_id', q.subject_id, 'topic_id', q.topic_id) order by qi.ord)
      from unnest(a.question_ids) with ordinality as qi(qid, ord)
      join public.questions q on q.id = qi.qid
      left join public.attempt_answers aa on aa.attempt_id = a.id and aa.question_id = q.id))
  into res;
  return res;
end $$;

create or replace function public.get_my_attempts(p_limit int default 20) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(t order by (t->>'sort')::timestamptz desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'id', a.id, 'mode', a.mode, 'title', a.title, 'status', a.status, 'submitted_at', a.submitted_at,
      'sort', coalesce(a.submitted_at, a.started_at),
      'exam_id', a.exam_id, 'total', cardinality(a.question_ids),
      'published', (a.mode <> 'exam' or e.results_published_at is not null),
      'score', case when a.mode <> 'exam' or e.results_published_at is not null then a.score end,
      'total_marks', case when a.mode <> 'exam' or e.results_published_at is not null then a.total_marks end,
      'correct', case when a.mode <> 'exam' or e.results_published_at is not null then a.correct_count end,
      'rank', case when e.results_published_at is not null then a.rank end,
      'batch_slug', b.slug, 'exam_slug', e.slug) as t
    from public.attempts a
    left join public.exams e on e.id = a.exam_id
    left join public.batches b on b.id = e.batch_id
    where a.user_id = (select auth.uid()) and a.status <> 'voided'
    order by coalesce(a.submitted_at, a.started_at) desc limit least(p_limit, 100)) s
$$;

create or replace function public.get_my_exam_attempts(p_batch_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'exam_id', a.exam_id, 'attempt_id', a.id, 'status', a.status,
    'score', case when e.results_published_at is not null then a.score end,
    'total_marks', case when e.results_published_at is not null then a.total_marks end,
    'rank', case when e.results_published_at is not null then a.rank end)), '[]'::jsonb)
  from public.attempts a join public.exams e on e.id = a.exam_id
  where a.user_id = (select auth.uid()) and e.batch_id = p_batch_id and a.status <> 'voided'
$$;

-- ============ RESULTS PUBLISHING ============
create or replace function public._rank_exam(p_exam_id uuid) returns void
language sql security definer set search_path = '' as $$
  with ranked as (
    select id, rank() over (order by score desc, time_taken_seconds asc, submitted_at asc) as rk
    from public.attempts where exam_id = p_exam_id and status in ('submitted','auto_submitted'))
  update public.attempts a set rank = r.rk from ranked r where a.id = r.id
$$;

create or replace function public.publish_exam_results(p_exam_id uuid, p_force boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ex public.exams; r record; n int := 0; b public.batches;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into ex from public.exams where id = p_exam_id for update;
  if not found then raise exception 'not_found'; end if;
  if ex.results_published_at is not null then raise exception 'already_published'; end if;
  if now() < ex.ends_at and not p_force then raise exception 'exam_not_ended'; end if;
  select * into b from public.batches where id = ex.batch_id;

  for r in select id, deadline_at from public.attempts where exam_id = p_exam_id and status = 'in_progress' loop
    perform public._grade_attempt(r.id, 'auto_submitted', least(now(), coalesce(r.deadline_at, now())));
  end loop;
  perform public._rank_exam(p_exam_id);
  update public.exams set status = 'results_published', results_published_at = now() where id = p_exam_id;

  insert into public.notifications(user_id, type, title, body, link)
  select a.user_id, 'results_published', 'ফলাফল প্রকাশিত: ' || ex.title,
         'তোমার স্কোর ও সমাধান দেখো।', '/dashboard/results/' || a.id::text
  from public.attempts a where a.exam_id = p_exam_id and a.status in ('submitted','auto_submitted');
  get diagnostics n = row_count;

  insert into public.email_outbox(to_email, template, payload, send_after, dedupe_key)
  select u.email, 'results_published',
    jsonb_build_object('name', coalesce(p.full_name, ''), 'exam', ex.title, 'score', a.score, 'total', a.total_marks,
      'rank', a.rank, 'attempt_id', a.id),
    now() + (row_number() over (order by a.rank) / 20) * interval '1 minute',
    'results:' || a.id::text
  from public.attempts a join auth.users u on u.id = a.user_id join public.profiles p on p.id = a.user_id
  where a.exam_id = p_exam_id and a.status in ('submitted','auto_submitted')
  on conflict (dedupe_key) do nothing;

  perform public.audit('publish_results', 'exam', p_exam_id::text, null, jsonb_build_object('participants', n));
  return jsonb_build_object('participants', n);
end $$;

create or replace function public.unpublish_exam_results(p_exam_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_super_admin() then raise exception 'forbidden'; end if;
  update public.exams set results_published_at = null, status = 'scheduled' where id = p_exam_id;
  update public.attempts set rank = null where exam_id = p_exam_id;
  perform public.audit('unpublish_results', 'exam', p_exam_id::text, null, null);
end $$;

create or replace function public.get_exam_report(p_exam_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare res jsonb; v_started int; v_sub int; v_avg numeric; v_med numeric; v_max numeric; v_min numeric; v_total numeric;
        v_tab numeric; buckets jsonb; qstats jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select count(*) filter (where status <> 'voided'),
         count(*) filter (where status in ('submitted','auto_submitted')),
         round(avg(score) filter (where status in ('submitted','auto_submitted')), 2),
         percentile_cont(0.5) within group (order by score) filter (where status in ('submitted','auto_submitted')),
         max(score) filter (where status in ('submitted','auto_submitted')),
         min(score) filter (where status in ('submitted','auto_submitted')),
         max(total_marks), round(avg(tab_switch_count), 1)
    into v_started, v_sub, v_avg, v_med, v_max, v_min, v_total, v_tab
  from public.attempts where exam_id = p_exam_id;

  select jsonb_agg(jsonb_build_object('from', g * 10, 'to', g * 10 + 10, 'count', coalesce(c.n, 0)) order by g) into buckets
  from generate_series(0, 9) g
  left join (
    select least(9, greatest(0, floor(100.0 * score / nullif(total_marks, 0) / 10)))::int as b, count(*) as n
    from public.attempts where exam_id = p_exam_id and status in ('submitted','auto_submitted') group by 1) c on c.b = g;

  with sub as (select id, score from public.attempts where exam_id = p_exam_id and status in ('submitted','auto_submitted')),
  n as (select count(*)::int as c, greatest(1, round(count(*) * 0.27))::int as k from sub),
  top as (select id from sub order by score desc, id limit (select k from n)),
  bot as (select id from sub order by score asc, id limit (select k from n)),
  ans as (select aa.question_id, aa.selected_option_id, aa.is_correct, aa.attempt_id from public.attempt_answers aa join sub on sub.id = aa.attempt_id)
  select jsonb_agg(jsonb_build_object(
    'question_id', eq.question_id, 'position', eq.position, 'stem', left(q.stem_text, 140),
    'correct_pct', round(100.0 * (select count(*) from ans where ans.question_id = eq.question_id and ans.is_correct is true) / nullif((select c from n), 0), 1),
    'wrong_pct', round(100.0 * (select count(*) from ans where ans.question_id = eq.question_id and ans.selected_option_id is not null and ans.is_correct is not true) / nullif((select c from n), 0), 1),
    'skipped_pct', round(100.0 * ((select c from n) - (select count(*) from ans where ans.question_id = eq.question_id and ans.selected_option_id is not null)) / nullif((select c from n), 0), 1),
    'discrimination', round(
      ((select count(*) from ans where ans.question_id = eq.question_id and ans.is_correct is true and ans.attempt_id in (select id from top))::numeric
       - (select count(*) from ans where ans.question_id = eq.question_id and ans.is_correct is true and ans.attempt_id in (select id from bot))::numeric)
      / nullif((select k from n), 0), 2),
    'options', (select jsonb_agg(jsonb_build_object('position', o.position, 'is_correct', o.is_correct,
        'pct', round(100.0 * (select count(*) from ans where ans.selected_option_id = o.id) / nullif((select c from n), 0), 1)) order by o.position)
        from public.question_options o where o.question_id = eq.question_id)
  ) order by eq.position) into qstats
  from public.exam_questions eq join public.questions q on q.id = eq.question_id
  where eq.exam_id = p_exam_id;

  return jsonb_build_object('started', v_started, 'submitted', v_sub, 'average', v_avg, 'median', v_med,
    'highest', v_max, 'lowest', v_min, 'total_marks', v_total, 'avg_tab_switches', v_tab,
    'buckets', coalesce(buckets, '[]'::jsonb), 'questions', coalesce(qstats, '[]'::jsonb));
end $$;

create or replace function public.regrade_question(p_question_id uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; ex uuid;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  update public.attempt_answers aa
    set is_correct = (select o.is_correct from public.question_options o where o.id = aa.selected_option_id)
    where aa.question_id = p_question_id and aa.selected_option_id is not null;
  for r in select distinct a.id, a.exam_id from public.attempts a
           join public.attempt_answers aa on aa.attempt_id = a.id
           where aa.question_id = p_question_id and a.status in ('submitted','auto_submitted') loop
    perform public._compute_attempt_score(r.id); n := n + 1;
  end loop;
  for ex in select distinct a.exam_id from public.attempts a join public.attempt_answers aa on aa.attempt_id = a.id
            join public.exams e on e.id = a.exam_id
            where aa.question_id = p_question_id and e.results_published_at is not null loop
    perform public._rank_exam(ex);
  end loop;
  perform public.audit('regrade', 'question', p_question_id::text, null, jsonb_build_object('attempts', n));
  return n;
end $$;

-- ============ GRANTS (enrollments, subscriptions, requests) ============
create or replace function public._record_payment(p_user uuid, p_request uuid, p_amount int,
  p_method public.payment_method, p_trx text, p_paid_at timestamptz, p_note text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.payments(user_id, purchase_request_id, amount_bdt, method, trx_id, paid_at, recorded_by, note)
  values (p_user, p_request, p_amount, p_method, nullif(btrim(p_trx), ''), coalesce(p_paid_at, now()), (select auth.uid()), p_note)
  returning id into v_id;
  perform public.audit('record_payment', 'payment', v_id::text, null,
    jsonb_build_object('user_id', p_user, 'amount', p_amount, 'method', p_method));
  return v_id;
exception when unique_violation then
  raise exception 'duplicate_trx';
end $$;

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
    values (p_user_id, p_batch_id, v_pay, (select auth.uid()), case when p_amount is null then 'complimentary' else 'manual' end, v_exp)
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

create or replace function public.grant_subscription(
  p_user_id uuid, p_plan_id uuid, p_days int default null,
  p_amount int default null, p_method public.payment_method default 'bkash_manual', p_trx_id text default null,
  p_paid_at timestamptz default now(), p_note text default null, p_request_id uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare pl public.plans; v_pay uuid; v_start timestamptz; v_end timestamptz; v_id uuid; em text; nm text;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into pl from public.plans where id = p_plan_id;
  if not found then raise exception 'plan_not_found'; end if;
  if p_amount is not null then
    v_pay := public._record_payment(p_user_id, p_request_id, p_amount, p_method, p_trx_id, p_paid_at, p_note);
  end if;
  select greatest(now(), coalesce(max(ends_at), now())) into v_start from public.subscriptions
    where user_id = p_user_id and status = 'active' and ends_at > now();
  v_end := v_start + make_interval(days => coalesce(p_days, pl.duration_days));
  insert into public.subscriptions(user_id, plan_id, payment_id, granted_by, starts_at, ends_at)
  values (p_user_id, p_plan_id, v_pay, (select auth.uid()), v_start, v_end) returning id into v_id;

  select u.email, coalesce(p.full_name, '') into em, nm from auth.users u join public.profiles p on p.id = u.id where u.id = p_user_id;
  perform public.queue_email(em, 'subscription_activated', jsonb_build_object('name', nm, 'ends_at', v_end), now(), 'sub:' || v_id::text);
  perform public.notify_user(p_user_id, 'subscription', 'সাবস্ক্রিপশন চালু হয়েছে', 'সব ব্যাচ ও কুইজ এখন আনলক।', '/dashboard');
  perform public.audit('grant_subscription', 'subscription', v_id::text, null,
    jsonb_build_object('user_id', p_user_id, 'plan_id', p_plan_id, 'ends_at', v_end));
  return v_id;
end $$;

create or replace function public.fulfill_purchase_request(
  p_request_id uuid, p_amount int, p_method public.payment_method, p_trx_id text,
  p_paid_at timestamptz default now(), p_note text default null, p_expires_at timestamptz default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r public.purchase_requests; v_id uuid;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into r from public.purchase_requests where id = p_request_id for update;
  if not found then raise exception 'not_found'; end if;
  if r.status not in ('pending','contacted','paid') then raise exception 'request_closed'; end if;
  if r.item_type = 'batch' then
    v_id := public.grant_enrollment(r.user_id, r.batch_id, p_expires_at, p_amount, p_method, p_trx_id, p_paid_at, p_note, r.id);
  else
    v_id := public.grant_subscription(r.user_id, r.plan_id, null, p_amount, p_method, p_trx_id, p_paid_at, p_note, r.id);
  end if;
  update public.purchase_requests set status = 'fulfilled', handled_by = (select auth.uid()), handled_at = now(),
    admin_note = coalesce(nullif(p_note, ''), admin_note) where id = r.id;
  perform public.audit('fulfill_request', 'purchase_request', r.id::text, jsonb_build_object('status', r.status), jsonb_build_object('status', 'fulfilled'));
  return v_id;
end $$;

create or replace function public.set_request_status(p_request_id uuid, p_status public.purchase_status, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_status = 'fulfilled' then raise exception 'use_fulfill'; end if;
  update public.purchase_requests set status = p_status, handled_by = (select auth.uid()), handled_at = now(),
    admin_note = coalesce(nullif(p_note, ''), admin_note) where id = p_request_id and status <> 'fulfilled';
  perform public.audit('request_status', 'purchase_request', p_request_id::text, null, jsonb_build_object('status', p_status));
end $$;

create or replace function public.revoke_enrollment(p_id uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.enrollments set status = 'revoked', revoked_reason = p_reason where id = p_id;
  perform public.audit('revoke_enrollment', 'enrollment', p_id::text, null, jsonb_build_object('reason', p_reason));
end $$;

create or replace function public.revoke_subscription(p_id uuid, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.subscriptions set status = 'revoked' where id = p_id;
  perform public.audit('revoke_subscription', 'subscription', p_id::text, null, jsonb_build_object('reason', p_reason));
end $$;

create or replace function public.admin_update_user(p_user_id uuid, p_admin_note text default null, p_show_on_leaderboard boolean default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.profiles set admin_note = coalesce(p_admin_note, admin_note),
    show_on_leaderboard = coalesce(p_show_on_leaderboard, show_on_leaderboard) where id = p_user_id;
  perform public.audit('admin_update_user', 'profile', p_user_id::text, null,
    jsonb_build_object('note_changed', p_admin_note is not null, 'show_on_leaderboard', p_show_on_leaderboard));
end $$;

create or replace function public.set_user_role(p_user_id uuid, p_role public.user_role) returns void
language plpgsql security definer set search_path = '' as $$
declare old public.user_role;
begin
  if not public.is_super_admin() then raise exception 'forbidden'; end if;
  select role into old from public.profiles where id = p_user_id;
  if old = 'super_admin' and p_role <> 'super_admin'
     and (select count(*) from public.profiles where role = 'super_admin') <= 1 then
    raise exception 'last_super_admin';
  end if;
  update public.profiles set role = p_role where id = p_user_id;
  perform public.audit('set_role', 'profile', p_user_id::text, jsonb_build_object('role', old), jsonb_build_object('role', p_role));
end $$;

create or replace function public.get_batch_member_info(p_batch_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); url text;
begin
  if uid is null or not (public.has_batch_access(uid, p_batch_id) or public.is_staff()) then
    return jsonb_build_object('member', false);
  end if;
  select whatsapp_community_url into url from public.batches where id = p_batch_id;
  return jsonb_build_object('member', true, 'whatsapp_community_url',
    coalesce(url, (public.get_setting('default_community_url') #>> '{}')));
end $$;

-- ============ LEADERBOARDS ============
create or replace function public.get_leaderboard(p_scope text, p_id uuid default null, p_limit int default 50)
returns table(rank bigint, display_name text, institution text, score numeric, extra numeric, is_me boolean)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := (select auth.uid());
begin
  p_limit := least(greatest(coalesce(p_limit, 50), 1), 200);
  if p_scope = 'exam' then
    return query
    select a.rank::bigint,
      case when p.show_on_leaderboard then coalesce(p.display_name, p.full_name, 'শিক্ষার্থী') else 'অজ্ঞাত শিক্ষার্থী' end,
      case when p.show_on_leaderboard then p.institution end,
      a.score, a.time_taken_seconds::numeric, (a.user_id = uid)
    from public.attempts a join public.exams e on e.id = a.exam_id and e.results_published_at is not null
    join public.profiles p on p.id = a.user_id
    where a.exam_id = p_id and a.status in ('submitted','auto_submitted') and a.rank is not null
    order by a.rank, a.submitted_at limit p_limit;
  elsif p_scope = 'batch' then
    return query
    with t as (
      select a.user_id, sum(a.score) as s, sum(a.time_taken_seconds) as tt, count(*) as n
      from public.attempts a join public.exams e on e.id = a.exam_id and e.results_published_at is not null
      where e.batch_id = p_id and a.status in ('submitted','auto_submitted') group by a.user_id)
    select rank() over (order by t.s desc, t.tt asc),
      case when p.show_on_leaderboard then coalesce(p.display_name, p.full_name, 'শিক্ষার্থী') else 'অজ্ঞাত শিক্ষার্থী' end,
      case when p.show_on_leaderboard then p.institution end,
      t.s, t.n::numeric, (t.user_id = uid)
    from t join public.profiles p on p.id = t.user_id
    order by 1, t.tt limit p_limit;
  elsif p_scope = 'global_weekly' then
    return query
    with t as (
      select a.user_id, sum(a.correct_count) as c, sum(a.correct_count + a.wrong_count) as answered
      from public.attempts a
      where a.mode in ('practice','custom') and a.status in ('submitted','auto_submitted')
        and a.submitted_at >= now() - interval '7 days'
      group by a.user_id having sum(a.correct_count + a.wrong_count) >= 30)
    select rank() over (order by round(100.0 * t.c / t.answered, 1) desc, t.answered desc),
      case when p.show_on_leaderboard then coalesce(p.display_name, p.full_name, 'শিক্ষার্থী') else 'অজ্ঞাত শিক্ষার্থী' end,
      case when p.show_on_leaderboard then p.institution end,
      round(100.0 * t.c / t.answered, 1), t.answered::numeric, (t.user_id = uid)
    from t join public.profiles p on p.id = t.user_id
    order by 1, t.answered desc limit p_limit;
  end if;
end $$;

-- ============ QUESTION SAVE (transactional) ============
create or replace function public.save_question(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid()); qid uuid := nullif(p->>'id', '')::uuid; opts jsonb := p->'options';
  n int; n_correct int; i int; v_dups jsonb; old_correct smallint; new_correct smallint; used boolean := false;
  review public.review_status := coalesce(nullif(p->>'review_status', '')::public.review_status, 'draft');
  has_expl boolean; o jsonb; old_n int; before_row jsonb;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  if opts is null or jsonb_typeof(opts) <> 'array' then raise exception 'options_required'; end if;
  n := jsonb_array_length(opts);
  if n < 2 or n > 6 then raise exception 'options_count'; end if;
  select count(*) into n_correct from jsonb_array_elements(opts) x where (x->>'is_correct')::boolean is true;
  if n_correct <> 1 then raise exception 'exactly_one_correct'; end if;
  has_expl := coalesce(nullif(btrim(p->>'explanation_text'), ''), null) is not null
              or coalesce(jsonb_array_length(p->'explanation_image_urls'), 0) > 0;
  if review = 'approved' and not has_expl then raise exception 'explanation_required'; end if;
  if coalesce(nullif(btrim(p->>'stem_text'), ''), '') = '' and coalesce(nullif(btrim(p->>'stem_html'), ''), '') = '' then
    raise exception 'stem_required';
  end if;

  -- duplicate detection
  if not coalesce((p->>'force')::boolean, false) then
    select jsonb_agg(jsonb_build_object('id', d.id, 'stem', left(d.stem_text, 160), 'similarity', d.sim)) into v_dups from (
      select q.id, q.stem_text, extensions.similarity(q.stem_text, coalesce(p->>'stem_text', '')) as sim
      from public.questions q
      where q.deleted_at is null and (qid is null or q.id <> qid)
        and ((p->>'content_hash' is not null and q.content_hash = p->>'content_hash')
             or extensions.similarity(q.stem_text, coalesce(p->>'stem_text', '')) > 0.8)
      order by 3 desc limit 5) d;
    if v_dups is not null then return jsonb_build_object('saved', false, 'duplicates', v_dups); end if;
  end if;

  if qid is null then
    insert into public.questions(subject_id, chapter_id, topic_id, difficulty, tags, stem_json, stem_html, stem_text,
      explanation_json, explanation_html, explanation_text, explanation_image_urls, source_label, source_year, source_kind,
      review_status, is_public_sample, default_marks, created_by, updated_by, content_hash)
    values ((p->>'subject_id')::uuid, nullif(p->>'chapter_id','')::uuid, nullif(p->>'topic_id','')::uuid,
      coalesce(nullif(p->>'difficulty','')::public.difficulty, 'medium'),
      coalesce(array(select jsonb_array_elements_text(coalesce(p->'tags','[]'::jsonb))), '{}'),
      p->'stem_json', coalesce(p->>'stem_html',''), coalesce(p->>'stem_text',''),
      p->'explanation_json', p->>'explanation_html', p->>'explanation_text',
      coalesce(array(select jsonb_array_elements_text(coalesce(p->'explanation_image_urls','[]'::jsonb))), '{}'),
      nullif(p->>'source_label',''), nullif(p->>'source_year','')::smallint,
      coalesce(nullif(p->>'source_kind','')::public.source_kind, 'original'),
      review, coalesce((p->>'is_public_sample')::boolean, false), coalesce(nullif(p->>'default_marks','')::numeric, 1),
      uid, uid, p->>'content_hash')
    returning id into qid;
    for i in 0..n-1 loop
      o := opts -> i;
      insert into public.question_options(question_id, position, content_json, content_html, content_text, image_url, is_correct)
      values (qid, i + 1, o->'content_json', coalesce(o->>'content_html',''), coalesce(o->>'content_text',''),
              nullif(o->>'image_url',''), coalesce((o->>'is_correct')::boolean, false));
    end loop;
    perform public.audit('create_question', 'question', qid::text, null, jsonb_build_object('review_status', review));
  else
    select to_jsonb(q) - 'stem_json' - 'explanation_json' into before_row from public.questions q where id = qid;
    if before_row is null then raise exception 'not_found'; end if;
    select position into old_correct from public.question_options where question_id = qid and is_correct;
    select count(*) into old_n from public.question_options where question_id = qid;
    for i in 0..n-1 loop
      if (opts->i->>'is_correct')::boolean then new_correct := i + 1; end if;
    end loop;
    select exists (select 1 from public.attempt_answers aa where aa.question_id = qid and aa.is_correct is not null) into used;
    if used and old_correct is distinct from new_correct and not coalesce((p->>'regrade')::boolean, false) then
      raise exception 'correct_change_requires_regrade';
    end if;
    if used and n < old_n then raise exception 'cannot_remove_used_option'; end if;

    update public.questions set subject_id = (p->>'subject_id')::uuid, chapter_id = nullif(p->>'chapter_id','')::uuid,
      topic_id = nullif(p->>'topic_id','')::uuid,
      difficulty = coalesce(nullif(p->>'difficulty','')::public.difficulty, 'medium'),
      tags = coalesce(array(select jsonb_array_elements_text(coalesce(p->'tags','[]'::jsonb))), '{}'),
      stem_json = p->'stem_json', stem_html = coalesce(p->>'stem_html',''), stem_text = coalesce(p->>'stem_text',''),
      explanation_json = p->'explanation_json', explanation_html = p->>'explanation_html', explanation_text = p->>'explanation_text',
      explanation_image_urls = coalesce(array(select jsonb_array_elements_text(coalesce(p->'explanation_image_urls','[]'::jsonb))), '{}'),
      source_label = nullif(p->>'source_label',''), source_year = nullif(p->>'source_year','')::smallint,
      source_kind = coalesce(nullif(p->>'source_kind','')::public.source_kind, 'original'),
      review_status = review, is_public_sample = coalesce((p->>'is_public_sample')::boolean, false),
      default_marks = coalesce(nullif(p->>'default_marks','')::numeric, 1), updated_by = uid, content_hash = p->>'content_hash'
    where id = qid;

    update public.question_options set is_correct = false where question_id = qid and is_correct;
    for i in 0..n-1 loop
      o := opts -> i;
      update public.question_options set content_json = o->'content_json', content_html = coalesce(o->>'content_html',''),
        content_text = coalesce(o->>'content_text',''), image_url = nullif(o->>'image_url','')
        where question_id = qid and position = i + 1;
      if not found then
        insert into public.question_options(question_id, position, content_json, content_html, content_text, image_url)
        values (qid, i + 1, o->'content_json', coalesce(o->>'content_html',''), coalesce(o->>'content_text',''), nullif(o->>'image_url',''));
      end if;
    end loop;
    delete from public.question_options where question_id = qid and position > n;
    update public.question_options set is_correct = true where question_id = qid and position = new_correct;

    perform public.audit('update_question', 'question', qid::text, before_row, jsonb_build_object('review_status', review));
    if used and old_correct is distinct from new_correct then perform public.regrade_question(qid); end if;
  end if;
  return jsonb_build_object('saved', true, 'id', qid);
end $$;

-- ============ PUBLIC HELPERS ============
create or replace function public.search_catalog(p_q text, p_limit int default 8) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare q text := '%' || replace(replace(replace(btrim(coalesce(p_q,'')), '\', '\\'), '%', '\%'), '_', '\_') || '%'; lim int := least(coalesce(p_limit, 8), 20);
begin
  if length(btrim(coalesce(p_q,''))) < 2 then return jsonb_build_object('batches','[]'::jsonb,'subjects','[]'::jsonb,'chapters','[]'::jsonb,'topics','[]'::jsonb); end if;
  return jsonb_build_object(
    'batches', coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'title', title_bn)) from (
        select slug, title_bn from public.batches where status in ('published','coming_soon')
          and (title_bn ilike q or coalesce(title_en,'') ilike q) order by sort_order limit lim) x), '[]'::jsonb),
    'subjects', coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'title', name_bn)) from (
        select slug, name_bn from public.subjects where status in ('active','coming_soon')
          and (name_bn ilike q or coalesce(name_en,'') ilike q) order by sort_order limit lim) x), '[]'::jsonb),
    'chapters', coalesce((select jsonb_agg(jsonb_build_object('subject', s.slug, 'slug', c.slug, 'title', c.name_bn)) from (
        select * from public.chapters where status in ('active','coming_soon')
          and (name_bn ilike q or coalesce(name_en,'') ilike q) limit lim) c join public.subjects s on s.id = c.subject_id), '[]'::jsonb),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('subject', s.slug, 'chapter', c.slug, 'slug', t.slug, 'title', t.name_bn)) from (
        select * from public.topics where status in ('active','coming_soon')
          and (name_bn ilike q or coalesce(name_en,'') ilike q) limit lim) t
        join public.chapters c on c.id = t.chapter_id join public.subjects s on s.id = c.subject_id), '[]'::jsonb));
end $$;

create or replace function public.get_public_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'questions', (select count(*) from public.questions where deleted_at is null and public.question_servable(review_status)),
    'subjects', (select count(*) from public.subjects where status = 'active'),
    'batches', (select count(*) from public.batches where status = 'published'),
    'exams', (select count(*) from public.exams where status <> 'draft' and status <> 'cancelled'),
    'students', (select count(*) from public.profiles where role = 'student'))
$$;

-- ============ FUNCTION PRIVILEGES ============
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.is_staff(), public.is_admin(), public.is_super_admin(), public.current_role_name(),
  public.has_active_subscription(uuid), public.has_batch_access(uuid, uuid), public.can_take_practice_set(uuid, uuid),
  public.batch_is_public(uuid), public.question_servable(public.review_status), public.get_setting(text),
  public.server_now(), public.search_catalog(text, int), public.get_public_stats(),
  public.get_leaderboard(text, uuid, int)
  to anon, authenticated;
grant execute on function
  public.create_purchase_request(public.purchase_item_type, uuid, uuid, text, text),
  public.start_attempt(uuid, uuid, jsonb), public.start_exam_practice(uuid), public.get_attempt_questions(uuid),
  public.save_answer(uuid, uuid, uuid, boolean), public.record_tab_switch(uuid, int), public.submit_attempt(uuid),
  public.get_attempt_result(uuid), public.get_my_attempts(int), public.get_my_exam_attempts(uuid),
  public.get_batch_member_info(uuid),
  public.publish_exam_results(uuid, boolean), public.unpublish_exam_results(uuid), public.get_exam_report(uuid),
  public.regrade_question(uuid),
  public.grant_enrollment(uuid, uuid, timestamptz, int, public.payment_method, text, timestamptz, text, uuid),
  public.grant_subscription(uuid, uuid, int, int, public.payment_method, text, timestamptz, text, uuid),
  public.fulfill_purchase_request(uuid, int, public.payment_method, text, timestamptz, text, timestamptz),
  public.set_request_status(uuid, public.purchase_status, text),
  public.revoke_enrollment(uuid, text), public.revoke_subscription(uuid, text),
  public.admin_update_user(uuid, text, boolean), public.set_user_role(uuid, public.user_role),
  public.save_question(jsonb)
  to authenticated;
-- internal-only helpers (finalize_expired_attempts, _grade_attempt, queue_email, notify_user, audit, check_rate_limit,
-- _compute_attempt_score, _rank_exam, _record_payment, handle_* triggers) stay executable by postgres/service_role only.
grant execute on all functions in schema public to service_role;
