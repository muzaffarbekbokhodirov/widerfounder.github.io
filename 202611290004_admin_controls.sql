-- Additional account administration state. Authentication bans are performed by the secure admin-user-action Edge Function.
alter table public.profiles add column if not exists account_suspended boolean not null default false;
grant select (account_suspended) on public.profiles to authenticated;

-- Preserve an accurate, auditable review status on feedback and source-managed lessons.
create index if not exists feedback_status_created_idx on public.feedback(status, created_at desc);
create index if not exists certificates_user_issued_idx on public.certificates(user_id, issued_at desc);

-- Do not let an expired Premium plan continue to be displayed as active in client queries.
create or replace function public.effective_plan(p_plan text, p_expires_at timestamptz)
returns text language sql stable as $$
  select case when p_plan = 'premium' and (p_expires_at is null or p_expires_at > now()) then 'premium' else 'free' end;
$$;
