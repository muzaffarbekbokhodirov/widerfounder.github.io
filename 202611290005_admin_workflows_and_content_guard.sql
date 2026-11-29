-- Audited administrator workflows and publication quality guardrails.

create or replace function public.admin_reject_premium_request(p_request_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r public.premium_requests%rowtype;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into r from public.premium_requests where id=p_request_id for update;
  if not found then raise exception 'Premium request not found'; end if;
  if r.status='approved' or r.activated_at is not null then raise exception 'An activated Premium request cannot be rejected'; end if;
  update public.premium_requests set status='rejected', reviewed_at=now() where id=p_request_id;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'reject_premium_request','premium_request',p_request_id::text,jsonb_build_object('user_id',r.user_id,'plan',r.plan));
end; $$;
revoke all on function public.admin_reject_premium_request(uuid) from public;
grant execute on function public.admin_reject_premium_request(uuid) to authenticated;

create or replace function public.admin_set_feedback_status(p_feedback_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare old_status text;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if p_status not in ('reviewed','published','archived') then raise exception 'Invalid feedback status'; end if;
  select status into old_status from public.feedback where id=p_feedback_id for update;
  if not found then raise exception 'Feedback entry not found'; end if;
  update public.feedback set status=p_status where id=p_feedback_id;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'set_feedback_status','feedback',p_feedback_id::text,jsonb_build_object('from',old_status,'to',p_status));
end; $$;
revoke all on function public.admin_set_feedback_status(uuid,text) from public;
grant execute on function public.admin_set_feedback_status(uuid,text) to authenticated;

create or replace function public.admin_set_certificate_validity(p_certificate_id text, p_valid boolean)
returns void language plpgsql security definer set search_path = public as $$
declare old_valid boolean;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select valid into old_valid from public.certificates where id=p_certificate_id for update;
  if not found then raise exception 'Certificate not found'; end if;
  update public.certificates set valid=p_valid where id=p_certificate_id;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),case when p_valid then 'restore_certificate' else 'revoke_certificate' end,'certificate',p_certificate_id,jsonb_build_object('from',old_valid,'to',p_valid));
end; $$;
revoke all on function public.admin_set_certificate_validity(text,boolean) from public;
grant execute on function public.admin_set_certificate_validity(text,boolean) to authenticated;

-- A UI checkbox alone is not enough to publish a lesson. Enforce minimum content and source metadata in PostgreSQL.
create or replace function public.guard_lesson_publication()
returns trigger language plpgsql set search_path = public as $$
declare locale_code text; body text;
begin
  if new.published then
    if not public.is_admin() then raise exception 'Administrator access required to publish lessons'; end if;
    if new.source_status <> 'verified' or new.source_verified_at is null then raise exception 'A lesson requires a verified source status and verification timestamp'; end if;
    if coalesce(btrim(new.source_name),'') = '' or coalesce(new.source_url,'') !~ '^https://[^[:space:]]+$' then raise exception 'A lesson requires an official source name and HTTPS link'; end if;
    foreach locale_code in array array['en','uz','ru'] loop
      body := coalesce(new.content ->> locale_code,'');
      if char_length(btrim(body)) < 600 then raise exception 'The % lesson text is too short to publish', locale_code; end if;
      if body ~* '(EDITORIAL STATUS|TAHRIR HOLATI|РЕДАКЦИОННЫЙ СТАТУС)' then raise exception 'Remove editorial placeholder text from the % lesson', locale_code; end if;
      if coalesce(btrim(new.title ->> locale_code),'') = '' or coalesce(btrim(new.summary ->> locale_code),'') = '' then raise exception 'Title and summary are required in all three languages'; end if;
    end loop;
    new.content_status := 'approved';
  end if;
  return new;
end; $$;

drop trigger if exists lessons_publication_quality_guard on public.lessons;
create trigger lessons_publication_quality_guard
before insert or update of published, content, title, summary, source_name, source_url, source_status, source_verified_at
on public.lessons for each row execute function public.guard_lesson_publication();

-- Index supports admin review queues and reporting.
create index if not exists lessons_content_review_idx on public.lessons(content_status,published,course_id,lesson_number);
