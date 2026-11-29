-- WIDER initial database schema.
-- Apply this migration in the Supabase SQL Editor or with Supabase CLI.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default 'WIDER Learner',
  role text not null default 'user' check (role in ('user', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  plan_expires_at timestamptz,
  interface_language text not null default 'en' check (interface_language in ('en', 'uz', 'ru')),
  explanation_language text not null default 'en' check (explanation_language in ('en', 'uz', 'ru')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title jsonb not null,
  description jsonb not null,
  icon text not null default 'BookOpen',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  title jsonb not null,
  description jsonb not null,
  level text not null default '6 levels',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_number integer not null default 1 check (lesson_number > 0),
  title jsonb not null,
  summary jsonb not null,
  content jsonb not null,
  estimated_minutes integer not null default 10 check (estimated_minutes between 1 and 240),
  source_name text not null default '',
  source_url text not null default '',
  source_status text not null default 'needs_review' check (source_status in ('draft', 'verified', 'needs_review')),
  source_verified_at timestamptz,
  published boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, lesson_number),
  check (title ? 'en' and title ? 'uz' and title ? 'ru'),
  check (summary ? 'en' and summary ? 'uz' and summary ? 'ru'),
  check (content ? 'en' and content ? 'uz' and content ? 'ru'),
  check (not published or (source_status = 'verified' and source_verified_at is not null and source_url ~ '^https://'))
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.premium_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  email text not null,
  plan text not null check (plan in ('monthly', 'yearly')),
  message text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  category text not null,
  message text not null check (char_length(message) between 8 and 4000),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'published', 'archived')),
  created_at timestamptz not null default now(),
  unique (user_id, message)
);

create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx on public.ai_usage(user_id, created_at desc);
create index if not exists lesson_progress_user_idx on public.lesson_progress(user_id, completed);
create index if not exists lessons_course_published_idx on public.lessons(course_id, published, lesson_number);
create index if not exists premium_requests_created_idx on public.premium_requests(created_at desc);
create index if not exists feedback_created_idx on public.feedback(created_at desc);

create table if not exists public.certificates (
  id text primary key default ('WDR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))),
  user_id uuid references public.profiles(id) on delete set null,
  learner_name text not null,
  program_title text not null,
  score numeric,
  issued_at timestamptz not null default now(),
  valid boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Keep updated_at current for the main editable records.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at before update on public.courses
for each row execute function public.set_updated_at();

drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at before update on public.lessons
for each row execute function public.set_updated_at();

-- Create a basic profile when a new Auth user is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), nullif(new.raw_user_meta_data->>'name', ''), 'WIDER Learner')
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS: public visitors may read active departments and published learning content.
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.premium_requests enable row level security;
alter table public.feedback enable row level security;
alter table public.ai_usage enable row level security;
alter table public.certificates enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Prevent ordinary users from changing role/plan fields through the REST API.
revoke update on public.profiles from authenticated;
grant update (full_name, interface_language, explanation_language) on public.profiles to authenticated;

drop policy if exists "departments_public_read_active" on public.departments;
create policy "departments_public_read_active" on public.departments for select
using (active = true or public.is_admin());
drop policy if exists "departments_admin_all" on public.departments;
create policy "departments_admin_all" on public.departments for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "courses_public_read_published" on public.courses;
create policy "courses_public_read_published" on public.courses for select
using (published = true or public.is_admin());
drop policy if exists "courses_admin_all" on public.courses;
create policy "courses_admin_all" on public.courses for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "lessons_public_read_published" on public.lessons;
create policy "lessons_public_read_published" on public.lessons for select
using (published = true or public.is_admin());
drop policy if exists "lessons_admin_all" on public.lessons;
create policy "lessons_admin_all" on public.lessons for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "progress_read_own" on public.lesson_progress;
create policy "progress_read_own" on public.lesson_progress for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "progress_insert_own" on public.lesson_progress;
create policy "progress_insert_own" on public.lesson_progress for insert to authenticated
with check (user_id = auth.uid());
drop policy if exists "progress_update_own" on public.lesson_progress;
create policy "progress_update_own" on public.lesson_progress for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "premium_requests_insert_own" on public.premium_requests;
create policy "premium_requests_insert_own" on public.premium_requests for insert to authenticated
with check (user_id = auth.uid() and lower(email) = lower((select email from auth.users where id = auth.uid())));
drop policy if exists "premium_requests_read_own_or_admin" on public.premium_requests;
create policy "premium_requests_read_own_or_admin" on public.premium_requests for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "premium_requests_update_admin" on public.premium_requests;
create policy "premium_requests_update_admin" on public.premium_requests for update to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own" on public.feedback for insert to authenticated
with check (user_id = auth.uid());
drop policy if exists "feedback_read_own_or_admin" on public.feedback;
create policy "feedback_read_own_or_admin" on public.feedback for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "feedback_update_admin" on public.feedback;
create policy "feedback_update_admin" on public.feedback for update to authenticated
using (public.is_admin()) with check (public.is_admin());

-- AI usage is read/written only by the Edge Function using the service-role key.
drop policy if exists "ai_usage_no_client_access" on public.ai_usage;
create policy "ai_usage_no_client_access" on public.ai_usage for all to authenticated
using (false) with check (false);

-- Learners and administrators can view only their own / managed certificates.
drop policy if exists "certificates_public_verify_valid" on public.certificates;
drop policy if exists "certificates_read_own_or_admin" on public.certificates;
create policy "certificates_read_own_or_admin" on public.certificates for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "certificates_admin_all" on public.certificates;
create policy "certificates_admin_all" on public.certificates for all to authenticated
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs for select to authenticated
using (public.is_admin());
drop policy if exists "audit_logs_admin_insert" on public.audit_logs;
create policy "audit_logs_admin_insert" on public.audit_logs for insert to authenticated
with check (public.is_admin());

-- This RPC is the only browser-facing way to change a learner's plan.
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
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if new_plan not in ('free', 'premium') then
    raise exception 'Invalid plan';
  end if;
  update public.profiles
  set plan = new_plan,
      plan_expires_at = case when new_plan = 'premium' then expires_at else null end
  where id = target_user_id;
  if not found then
    raise exception 'User not found';
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'change_user_plan', 'profile', target_user_id::text, jsonb_build_object('plan', new_plan, 'expires_at', expires_at));
end;
$$;
revoke all on function public.admin_set_user_plan(uuid, text, timestamptz) from public;
grant execute on function public.admin_set_user_plan(uuid, text, timestamptz) to authenticated;

-- Public certificate lookup is restricted to a single supplied ID; the table is not listable by anonymous visitors.
create or replace function public.verify_certificate(p_certificate_id text)
returns table (id text, learner_name text, program_title text, issued_at timestamptz, valid boolean)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.learner_name, c.program_title, c.issued_at, c.valid
  from public.certificates c
  where c.id = p_certificate_id and c.valid = true
  limit 1;
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- Starter learning catalog. Lessons are authored and reviewed separately before publication.
insert into public.departments (slug, title, description, icon, sort_order) values
('languages', '{"en":"Language learning","uz":"Xorijiy tillar","ru":"Изучение языков"}', '{"en":"Build communication skills in seven languages.","uz":"Yetti tilda muloqot ko‘nikmalarini rivojlantiring.","ru":"Развивайте навыки общения на семи языках."}', 'Languages', 1),
('ai-no-code', '{"en":"AI & no-code","uz":"AI va no-code","ru":"ИИ и no-code"}', '{"en":"Understand AI and create digital solutions.","uz":"AI’ni tushuning va raqamli yechimlar yarating.","ru":"Изучайте ИИ и создавайте цифровые решения."}', 'Bot', 2),
('sales', '{"en":"Sales academy","uz":"Savdo akademiyasi","ru":"Академия продаж"}', '{"en":"Learn communication and ethical sales.","uz":"Muloqot va axloqiy savdoni o‘rganing.","ru":"Изучайте коммуникацию и этичные продажи."}', 'Handshake', 3),
('first-principles', '{"en":"First principles thinking","uz":"Birinchi tamoyillar asosida fikrlash","ru":"Мышление от первых принципов"}', '{"en":"Question assumptions and reason from evidence.","uz":"Taxminlarni tekshiring va dalillarga asoslanib fikrlang.","ru":"Проверяйте предположения и рассуждайте на основе фактов."}', 'BrainCircuit', 4),
('leadership', '{"en":"Leadership","uz":"Yetakchilik","ru":"Лидерство"}', '{"en":"Build communication and responsible leadership skills.","uz":"Muloqot va mas’uliyatli yetakchilikni rivojlantiring.","ru":"Развивайте коммуникацию и ответственное лидерство."}', 'Users', 5),
('entrepreneurship', '{"en":"Entrepreneurship","uz":"Tadbirkorlik","ru":"Предпринимательство"}', '{"en":"Understand customers, test ideas, and build businesses.","uz":"Mijozlarni tushuning, g‘oyalarni sinang va biznes yarating.","ru":"Изучайте клиентов, проверяйте идеи и создавайте бизнес."}', 'Rocket', 6)
on conflict (slug) do nothing;

insert into public.courses (department_id, title, description, level, sort_order)
select d.id, v.title::jsonb, v.description::jsonb, v.level, 1
from (values
  ('languages', '{"en":"Seven-language foundations","uz":"Yetti til asoslari","ru":"Основы семи языков"}', '{"en":"Choose from English, French, Spanish, Mandarin Chinese, Russian, Korean, or German.","uz":"Ingliz, fransuz, ispan, xitoy, rus, koreys yoki nemis tilini tanlang.","ru":"Выберите английский, французский, испанский, китайский, русский, корейский или немецкий."}', 'CEFR / HSK / TOPIK'),
  ('ai-no-code', '{"en":"AI fundamentals","uz":"AI asoslari","ru":"Основы ИИ"}', '{"en":"Learn what AI is, how machine learning works, and how to use it responsibly.","uz":"AI nima ekanini, mashinaviy o‘rganish va mas’uliyatli foydalanishni o‘rganing.","ru":"Изучите основы ИИ, машинного обучения и ответственного использования."}', '6 levels'),
  ('sales', '{"en":"Professional sales foundations","uz":"Professional savdo asoslari","ru":"Основы профессиональных продаж"}', '{"en":"Learn customer discovery, communication, value, objections, and ethical selling.","uz":"Mijoz ehtiyojlari, muloqot, qiymat va axloqiy savdoni o‘rganing.","ru":"Изучайте потребности клиентов, коммуникацию, ценность и этичные продажи."}', '6 levels'),
  ('first-principles', '{"en":"Thinking clearly","uz":"Aniq fikrlash","ru":"Ясное мышление"}', '{"en":"Separate facts from assumptions and approach problems systematically.","uz":"Faktlarni taxminlardan ajrating va muammolarga tizimli yondashing.","ru":"Отделяйте факты от предположений и системно решайте задачи."}', '6 levels'),
  ('leadership', '{"en":"Leadership essentials","uz":"Yetakchilik asoslari","ru":"Основы лидерства"}', '{"en":"Build communication, trust, teamwork, feedback, and decision-making skills.","uz":"Muloqot, ishonch, jamoaviy ish va qaror qabul qilishni rivojlantiring.","ru":"Развивайте коммуникацию, доверие, командную работу и принятие решений."}', '6 levels'),
  ('entrepreneurship', '{"en":"Startup fundamentals","uz":"Startap asoslari","ru":"Основы стартапа"}', '{"en":"Identify customer problems, test assumptions, and design a first solution.","uz":"Mijoz muammolarini aniqlang, taxminlarni sinang va dastlabki yechim yarating.","ru":"Находите проблемы клиентов, проверяйте предположения и проектируйте первое решение."}', '6 levels')
) as v(slug, title, description, level)
join public.departments d on d.slug = v.slug
where not exists (select 1 from public.courses c where c.department_id = d.id);

-- Least-privilege grants for the Supabase API roles. RLS is still enforced for every row.
revoke all on public.profiles, public.departments, public.courses, public.lessons,
  public.lesson_progress, public.premium_requests, public.feedback, public.ai_usage,
  public.certificates, public.audit_logs from anon, authenticated;
grant usage on schema public to anon, authenticated;

grant select on public.departments, public.courses, public.lessons to anon, authenticated;
grant insert, update, delete on public.departments, public.courses, public.lessons to authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, interface_language, explanation_language) on public.profiles to authenticated;

grant select, insert, update on public.lesson_progress to authenticated;

grant select on public.premium_requests to authenticated;
grant insert (user_id, email, plan, message) on public.premium_requests to authenticated;
grant update (status, reviewed_at) on public.premium_requests to authenticated;

grant select on public.feedback to authenticated;
grant insert (user_id, rating, category, message) on public.feedback to authenticated;
grant update (status) on public.feedback to authenticated;

-- No client role receives any privilege on ai_usage. The Edge Function uses service_role.
grant select, insert, update, delete on public.certificates to authenticated;
-- Anonymous visitors use verify_certificate(text), not direct table reads.

grant select, insert on public.audit_logs to authenticated;

