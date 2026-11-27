-- Audit helper for generic admin CRUD and bulk question actions (all audited).

create or replace function public.log_audit(p_action text, p_type text, p_entity text, p_before jsonb default null, p_after jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  perform public.audit(p_action, p_type, p_entity, p_before, p_after);
end $$;

create or replace function public.admin_bulk_question_action(p_ids uuid[], p_action text, p_value jsonb default null) returns int
language plpgsql security definer set search_path = '' as $$
declare n int := 0;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  if p_action = 'delete' then
    update public.questions set deleted_at = now(), updated_by = (select auth.uid()) where id = any(p_ids) and deleted_at is null;
  elsif p_action = 'restore' then
    update public.questions set deleted_at = null, updated_by = (select auth.uid()) where id = any(p_ids);
  elsif p_action = 'set_status' then
    if (p_value #>> '{}') = 'approved' and exists (
      select 1 from public.questions q where q.id = any(p_ids) and coalesce(btrim(q.explanation_text), '') = '' and cardinality(q.explanation_image_urls) = 0) then
      raise exception 'explanation_required';
    end if;
    update public.questions set review_status = (p_value #>> '{}')::public.review_status, updated_by = (select auth.uid()) where id = any(p_ids) and deleted_at is null;
  elsif p_action = 'set_public' then
    update public.questions set is_public_sample = ((p_value #>> '{}')::boolean), updated_by = (select auth.uid()) where id = any(p_ids) and deleted_at is null;
  elsif p_action = 'move_topic' then
    update public.questions q set subject_id = coalesce((p_value ->> 'subject_id')::uuid, q.subject_id),
      chapter_id = (p_value ->> 'chapter_id')::uuid, topic_id = (p_value ->> 'topic_id')::uuid, updated_by = (select auth.uid())
    where q.id = any(p_ids) and q.deleted_at is null;
  else
    raise exception 'bad_action';
  end if;
  get diagnostics n = row_count;
  perform public.audit('bulk_question_' || p_action, 'question', null, jsonb_build_object('ids', p_ids), p_value);
  return n;
end $$;

revoke execute on function public.log_audit(text, text, text, jsonb, jsonb), public.admin_bulk_question_action(uuid[], text, jsonb) from public, anon, authenticated;
grant execute on function public.log_audit(text, text, text, jsonb, jsonb), public.admin_bulk_question_action(uuid[], text, jsonb) to authenticated, service_role;
