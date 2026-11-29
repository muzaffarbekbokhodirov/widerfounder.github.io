-- Additional account controls, non-duplicating certificate issuance, and audit trails.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_suspended = false
  );
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and account_suspended = false
  );
$$;
revoke all on function public.is_active_user() from public;
grant execute on function public.is_active_user() to authenticated;

-- A valid certificate is issued once per learner/program. A revoked certificate can be replaced on a later pass.
create unique index if not exists certificates_one_valid_sales_per_user
  on public.certificates(user_id, program_slug)
  where program_slug = 'sales-foundations' and valid = true and user_id is not null;

create or replace function public.submit_sales_exam(p_answers jsonb, p_language text default 'en')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  q record;
  v_choice integer;
  v_score integer := 0;
  v_total integer := 0;
  v_attempt uuid;
  v_certificate text;
  v_name text;
  v_title text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if not public.is_active_user() then raise exception 'This account is suspended'; end if;
  if p_language not in ('en','uz','ru') then raise exception 'Unsupported certificate language'; end if;
  if jsonb_typeof(p_answers) <> 'object' or jsonb_object_length(p_answers) <> 40 then
    raise exception 'Answers must contain exactly 40 question responses';
  end if;

  select count(*) into v_total
  from public.exam_questions
  where exam_slug = 'sales-foundations' and active = true;
  if v_total <> 40 then raise exception 'The Sales exam is not correctly configured: expected exactly 40 active questions'; end if;

  for q in
    select id, correct_option
    from public.exam_questions
    where exam_slug = 'sales-foundations' and active = true
    order by question_number
  loop
    if not (p_answers ? q.id::text) then raise exception 'Please answer all 40 questions'; end if;
    if jsonb_typeof(p_answers -> q.id::text) <> 'number' then raise exception 'An answer value is invalid'; end if;
    v_choice := (p_answers ->> q.id::text)::integer;
    if v_choice < 0 or v_choice > 3 then raise exception 'An answer choice is invalid'; end if;
    if v_choice = q.correct_option then v_score := v_score + 1; end if;
  end loop;

  insert into public.exam_attempts(user_id, exam_slug, correct_answers, total_questions, passed, submitted_answers)
  values(auth.uid(), 'sales-foundations', v_score, 40, v_score >= 30, p_answers)
  returning id into v_attempt;

  if v_score >= 30 then
    select full_name into v_name from public.profiles where id = auth.uid();
    v_title := case p_language
      when 'uz' then 'WIDER Professional Sales Program'
      when 'ru' then 'Программа профессиональных продаж WIDER'
      else 'WIDER Professional Sales Program'
    end;

    insert into public.certificates(
      user_id, learner_name, program_title, score, valid, created_by,
      program_slug, exam_attempt_id, certificate_language
    ) values (
      auth.uid(), coalesce(nullif(v_name,''),'WIDER Learner'), v_title,
      round((v_score::numeric/40)*100,2), true, auth.uid(),
      'sales-foundations', v_attempt, p_language
    )
    on conflict (user_id, program_slug)
      where program_slug = 'sales-foundations' and valid = true and user_id is not null
    do nothing
    returning id into v_certificate;

    if v_certificate is null then
      select c.id into v_certificate
      from public.certificates c
      where c.user_id = auth.uid() and c.program_slug = 'sales-foundations' and c.valid = true
      order by c.issued_at desc limit 1;
    end if;
  end if;

  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'submit_sales_exam','exam_attempt',v_attempt::text,jsonb_build_object('score',v_score,'passed',v_score>=30));

  return jsonb_build_object(
    'attempt_id',v_attempt,
    'correct_answers',v_score,
    'total_questions',40,
    'passed',v_score>=30,
    'certificate_id',v_certificate
  );
end;
$$;
revoke all on function public.submit_sales_exam(jsonb,text) from public;
grant execute on function public.submit_sales_exam(jsonb,text) to authenticated;

-- Premium must always have an expiry date and a request can be activated only once.
create or replace function public.admin_activate_premium_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare r public.premium_requests%rowtype; v_expires timestamptz;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into r from public.premium_requests where id=p_request_id for update;
  if not found then raise exception 'Premium request not found'; end if;
  if r.status='rejected' then raise exception 'A rejected request cannot be activated'; end if;
  if r.activated_at is not null then raise exception 'This Premium request has already been activated'; end if;
  v_expires := case when r.plan='monthly' then now()+interval '1 month' else now()+interval '1 year' end;
  update public.profiles set plan='premium', plan_expires_at=v_expires where id=r.user_id;
  if not found then raise exception 'Learner profile not found'; end if;
  update public.premium_requests set status='approved', reviewed_at=now(), activated_at=now(), activated_by=auth.uid() where id=p_request_id;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'activate_premium_request','premium_request',p_request_id::text,jsonb_build_object('user_id',r.user_id,'plan',r.plan,'expires_at',v_expires));
end;
$$;
revoke all on function public.admin_activate_premium_request(uuid) from public;
grant execute on function public.admin_activate_premium_request(uuid) to authenticated;

create or replace function public.admin_set_user_plan(
  target_user_id uuid,
  new_plan text,
  expires_at timestamptz default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  if new_plan not in ('free','premium') then raise exception 'Invalid plan'; end if;
  if new_plan='premium' and (expires_at is null or expires_at <= now()) then
    raise exception 'Premium access requires a future expiry date';
  end if;
  update public.profiles
  set plan=new_plan, plan_expires_at=case when new_plan='premium' then expires_at else null end
  where id=target_user_id;
  if not found then raise exception 'User not found'; end if;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'change_user_plan','profile',target_user_id::text,jsonb_build_object('plan',new_plan,'expires_at',expires_at));
end;
$$;
revoke all on function public.admin_set_user_plan(uuid,text,timestamptz) from public;
grant execute on function public.admin_set_user_plan(uuid,text,timestamptz) to authenticated;

-- Existing bearer tokens for suspended users are denied by RLS as well as by Auth bans.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
using ((id = auth.uid() and public.is_active_user()) or public.is_admin());
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated
using ((id = auth.uid() and public.is_active_user()) or public.is_admin())
with check ((id = auth.uid() and public.is_active_user()) or public.is_admin());

drop policy if exists "progress_read_own" on public.lesson_progress;
create policy "progress_read_own" on public.lesson_progress for select to authenticated
using ((user_id = auth.uid() and public.is_active_user()) or public.is_admin());
drop policy if exists "progress_insert_own" on public.lesson_progress;
create policy "progress_insert_own" on public.lesson_progress for insert to authenticated
with check (user_id = auth.uid() and public.is_active_user());
drop policy if exists "progress_update_own" on public.lesson_progress;
create policy "progress_update_own" on public.lesson_progress for update to authenticated
using (user_id = auth.uid() and public.is_active_user())
with check (user_id = auth.uid() and public.is_active_user());

drop policy if exists "premium_requests_insert_own" on public.premium_requests;
create policy "premium_requests_insert_own" on public.premium_requests for insert to authenticated
with check (user_id = auth.uid() and public.is_active_user() and lower(email) = lower((select email from auth.users where id=auth.uid())));

drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own" on public.feedback for insert to authenticated
with check (user_id = auth.uid() and public.is_active_user());

drop policy if exists "exam_questions_public_active" on public.exam_questions;
create policy "exam_questions_public_active" on public.exam_questions for select to authenticated
using ((active = true and public.is_active_user()) or public.is_admin());
drop policy if exists "exam_attempts_own_read" on public.exam_attempts;
create policy "exam_attempts_own_read" on public.exam_attempts for select to authenticated
using ((user_id = auth.uid() and public.is_active_user()) or public.is_admin());

drop policy if exists "certificates_read_own_or_admin" on public.certificates;
create policy "certificates_read_own_or_admin" on public.certificates for select to authenticated
using ((user_id = auth.uid() and public.is_active_user()) or public.is_admin());

create or replace function public.reserve_ai_question(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles%rowtype;
  v_count integer;
  v_recent integer;
  v_day timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  if p_user_id is null then raise exception 'User ID is required'; end if;
  perform pg_advisory_xact_lock(hashtext(p_user_id::text), hashtext(v_day::text));
  select * into v_profile from public.profiles where id=p_user_id;
  if not found then raise exception 'Profile not found'; end if;
  if v_profile.account_suspended then
    return jsonb_build_object('allowed',false,'reason','suspended','premium',false,'remaining',0);
  end if;
  select count(*) into v_recent from public.ai_usage where user_id=p_user_id and created_at>=now()-interval '1 minute';
  if v_recent>=6 then return jsonb_build_object('allowed',false,'reason','rate_limit','premium',false,'remaining',null); end if;
  if v_profile.plan='premium' and (v_profile.plan_expires_at is null or v_profile.plan_expires_at>now()) then
    insert into public.ai_usage(user_id) values(p_user_id);
    return jsonb_build_object('allowed',true,'premium',true,'remaining',null);
  end if;
  select count(*) into v_count from public.ai_usage where user_id=p_user_id and created_at>=v_day;
  if v_count>=15 then return jsonb_build_object('allowed',false,'reason','daily_limit','premium',false,'remaining',0); end if;
  insert into public.ai_usage(user_id) values(p_user_id);
  return jsonb_build_object('allowed',true,'premium',false,'remaining',14-v_count);
end;
$$;
revoke all on function public.reserve_ai_question(uuid) from public;
grant execute on function public.reserve_ai_question(uuid) to service_role;

-- Audit log summaries for administrator-created and edited learning content.
create or replace function public.audit_admin_content_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_id text; v_action text; v_title jsonb; v_details jsonb;
begin
  if tg_op='DELETE' then
    v_id := old.id::text; v_action := 'delete_' || tg_table_name;
    v_title := old.title;
    v_details := jsonb_build_object('title',v_title);
  elsif tg_op='INSERT' then
    v_id := new.id::text; v_action := 'create_' || tg_table_name;
    v_title := new.title;
    v_details := jsonb_build_object('title',v_title,'published',new.published);
  else
    v_id := new.id::text; v_action := 'update_' || tg_table_name;
    v_title := new.title;
    v_details := jsonb_build_object('title',v_title,'published',new.published);
  end if;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),v_action,tg_table_name,v_id,v_details);
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists courses_admin_audit on public.courses;
create trigger courses_admin_audit after insert or update or delete on public.courses
for each row when (public.is_admin()) execute function public.audit_admin_content_change();
drop trigger if exists lessons_admin_audit on public.lessons;
create trigger lessons_admin_audit after insert or update or delete on public.lessons
for each row when (public.is_admin()) execute function public.audit_admin_content_change();

create index if not exists ai_usage_rate_limit_idx on public.ai_usage(user_id,created_at desc);
create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at desc);
