from pathlib import Path
import hashlib, json

ROOT = Path(__file__).resolve().parents[1]

langs = [
  ('english','English','Ingliz tili','Английский язык','en','CEFR', ['A1','A2','B1','B2','C1','C2']),
  ('french','French','Fransuz tili','Французский язык','fr','CEFR', ['A1','A2','B1','B2','C1','C2']),
  ('spanish','Spanish','Ispan tili','Испанский язык','es','CEFR', ['A1','A2','B1','B2','C1','C2']),
  ('mandarin','Mandarin Chinese','Mandarin xitoy tili','Китайский (мандарин)','zh','HSK', ['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6']),
  ('russian','Russian','Rus tili','Русский язык','ru','CEFR', ['A1','A2','B1','B2','C1','C2']),
  ('korean','Korean','Koreys tili','Корейский язык','ko','TOPIK', ['TOPIK I · 1','TOPIK I · 2','TOPIK II · 3','TOPIK II · 4','TOPIK II · 5','TOPIK II · 6']),
  ('german','German','Nemis tili','Немецкий язык','de','CEFR', ['A1','A2','B1','B2','C1','C2']),
]
stages = [
 ('Complete beginner','Mutlaqo boshlang‘ich','Полный новичок'),
 ('Elementary','Boshlang‘ich','Элементарный'),
 ('Intermediate','O‘rta','Средний'),
 ('Upper intermediate','O‘rtadan yuqori','Выше среднего'),
 ('Advanced','Yuqori','Продвинутый'),
 ('Mastery','Mukammal daraja','Высокий уровень владения'),
]

language_topics = [
 ('Vocabulary','Lug‘at','Лексика',[
  ('Core words and semantic groups','Asosiy so‘zlar va ma’no guruhlari','Базовые слова и смысловые группы'),
  ('Words in context and collocations','Kontekstdagi so‘zlar va birikmalar','Слова в контексте и устойчивые сочетания'),
  ('Word formation and register','So‘z yasalishi va nutq uslubi','Словообразование и регистр речи'),
  ('Building an active vocabulary','Faol lug‘atni shakllantirish','Формирование активного словаря')]),
 ('Grammar','Grammatika','Грамматика',[
  ('Core structures and sentence patterns','Asosiy tuzilmalar va gap qoliplari','Основные структуры и модели предложений'),
  ('Form and meaning in context','Kontekstda shakl va ma’no','Форма и значение в контексте'),
  ('Combining clauses and expressing nuance','Ergash gaplar va nozik ma’nolarni ifodalash','Объединение частей предложения и передача оттенков смысла'),
  ('Accuracy in extended communication','Kengaytirilgan muloqotda aniqlik','Точность в развёрнутой коммуникации')]),
 ('Listening','Tinglab tushunish','Аудирование',[
  ('Recognizing key information','Asosiy ma’lumotni aniqlash','Распознавание ключевой информации'),
  ('Understanding connected speech','Uzluksiz nutqni tushunish','Понимание связной речи'),
  ('Following natural speech and registers','Tabiiy nutq va uslublarni kuzatish','Понимание естественной речи и регистров'),
  ('Inferring meaning and evaluating detail','Ma’noni anglash va tafsilotlarni baholash','Вывод значения и оценка деталей')]),
 ('Speaking','Gapirish','Говорение',[
  ('Clear pronunciation and short responses','Aniq talaffuz va qisqa javoblar','Чёткое произношение и короткие ответы'),
  ('Asking and answering naturally','Tabiiy savol berish va javob qaytarish','Естественная постановка вопросов и ответы'),
  ('Developing fluent extended responses','Ravon va keng javoblarni rivojlantirish','Развитие беглых развёрнутых ответов'),
  ('Presenting and discussing ideas','Fikrlarni taqdim etish va muhokama qilish','Представление и обсуждение идей')]),
 ('Reading','O‘qish','Чтение',[
  ('Finding main ideas and details','Asosiy g‘oya va tafsilotlarni topish','Поиск главных идей и деталей'),
  ('Reading for inference and purpose','Xulosa va maqsadni anglash uchun o‘qish','Чтение для вывода и понимания цели'),
  ('Analyzing structure, tone, and argument','Tuzilma, ohang va dalillarni tahlil qilish','Анализ структуры, тона и аргументации'),
  ('Reading complex texts critically','Murakkab matnlarni tanqidiy o‘qish','Критическое чтение сложных текстов')]),
 ('Writing','Yozish','Письмо',[
  ('Building accurate sentences','To‘g‘ri gaplar tuzish','Построение корректных предложений'),
  ('Organizing a clear paragraph','Aniq paragrafni tashkil etish','Построение связного абзаца'),
  ('Structuring connected and purposeful texts','Yaxlit va maqsadli matn tuzish','Структурирование связного и целенаправленного текста'),
  ('Revising for clarity, cohesion, and style','Aniqlik, yaxlitlik va uslub uchun tahrirlash','Редактирование для ясности, связности и стиля')]),
]

# Six departments' professional pathways: 12 progressive topics each. All generated entries remain unpublished editorial outlines.
professional = {
'ai-no-code': {
 'name': ('AI & No-Code','AI va No-Code','ИИ и No-Code'),
 'stages': [('AI fundamentals','AI asoslari','Основы ИИ'),('Working with AI','AI bilan ishlash','Работа с ИИ'),('No-code foundations','No-code asoslari','Основы no-code'),('Automation','Avtomatlashtirish','Автоматизация'),('Advanced AI systems','Ilg‘or AI tizimlari','Продвинутые системы ИИ'),('Advanced projects','Ilg‘or loyihalar','Продвинутые проекты')],
 'topics': [
 ('What AI is and where it is used','AI nima va qayerda qo‘llanadi','Что такое ИИ и где он применяется'),('Core AI terminology','AI asosiy atamalari','Основные термины ИИ'),('Algorithms, data, and patterns','Algoritmlar, ma’lumotlar va qonuniyatlar','Алгоритмы, данные и закономерности'),('Machine-learning foundations','Mashinaviy o‘rganish asoslari','Основы машинного обучения'),('Neural networks and model training','Neyron tarmoqlar va modelni o‘qitish','Нейронные сети и обучение моделей'),('Generative AI and its limits','Generativ AI va uning cheklovlari','Генеративный ИИ и его ограничения'),('Writing precise prompts','Aniq promptlar yozish','Составление точных промптов'),('Evaluating AI outputs','AI natijalarini baholash','Оценка результатов ИИ'),('Responsible and safe AI use','AI’dan mas’uliyatli va xavfsiz foydalanish','Ответственное и безопасное использование ИИ'),('No-code tools and application structure','No-code vositalari va ilova tuzilishi','No-code-инструменты и структура приложений'),('Workflow automation and integrations','Ish jarayonlarini avtomatlashtirish va integratsiyalar','Автоматизация процессов и интеграции'),('Designing a practical AI project','Amaliy AI loyihasini loyihalash','Проектирование практического проекта с ИИ') ]},
'sales': {
 'name': ('Sales Academy','Savdo akademiyasi','Академия продаж'),
 'stages': [('Sales fundamentals','Savdo asoslari','Основы продаж'),('Communication and customer insight','Muloqot va mijozni tushunish','Коммуникация и понимание клиента'),('Prospecting','Potensial mijozlarni izlash','Поиск потенциальных клиентов'),('Sales conversations','Savdo suhbatlari','Продажи в диалоге'),('Advanced sales','Ilg‘or savdo','Продвинутые продажи'),('Professional sales practice','Professional savdo amaliyoti','Практика профессиональных продаж')],
 'topics': [
 ('The role of sales and customer value','Savdoning vazifasi va mijoz qiymati','Роль продаж и ценность для клиента'),('Understanding customer needs','Mijoz ehtiyojlarini tushunish','Понимание потребностей клиента'),('Active listening and discovery questions','Faol tinglash va aniqlashtiruvchi savollar','Активное слушание и вопросы для выявления потребностей'),('Customer profiles and ideal fit','Mijoz profili va moslik','Профиль клиента и соответствие решения'),('Prospecting channels and research','Mijoz topish kanallari va tadqiqot','Каналы поиска клиентов и исследование'),('Lead qualification and prioritization','Lidlarni saralash va ustuvorlashtirish','Квалификация и приоритизация лидов'),('Presenting value and outcomes','Qiymat va natijalarni taqdim etish','Представление ценности и результатов'),('Handling objections ethically','E’tirozlarni axloqiy tarzda ko‘rib chiqish','Этичная работа с возражениями'),('Negotiation and mutual benefit','Muzokara va o‘zaro manfaat','Переговоры и взаимная выгода'),('Follow-up and next-step agreements','Qayta aloqa va keyingi qadamlar','Последующие контакты и согласование следующих шагов'),('CRM, pipeline, and sales metrics','CRM, savdo bosqichlari va ko‘rsatkichlar','CRM, воронка и показатели продаж'),('A complete ethical sales case','To‘liq axloqiy savdo vaziyati','Комплексный кейс этичных продаж') ]},
'first-principles': {
 'name': ('First Principles Thinking','Birinchi tamoyillar asosida fikrlash','Мышление от первых принципов'),
 'stages': [('Thinking fundamentals','Fikrlash asoslari','Основы мышления'),('Problem understanding','Muammoni tushunish','Понимание проблемы'),('Analytical reasoning','Tahliliy fikrlash','Аналитическое рассуждение'),('Applying first principles','Birinchi tamoyillarni qo‘llash','Применение первых принципов'),('Real-world problem solving','Haqiqiy muammolarni yechish','Решение реальных задач'),('Advanced independent reasoning','Ilg‘or mustaqil fikrlash','Продвинутое самостоятельное мышление')],
 'topics': [
 ('Facts, opinions, and assumptions','Faktlar, fikrlar va taxminlar','Факты, мнения и предположения'),('Breaking a problem into parts','Muammoni qismlarga ajratish','Разбиение проблемы на части'),('Asking precise questions','Aniq savollar berish','Постановка точных вопросов'),('Finding root causes','Asosiy sabablarni topish','Поиск корневых причин'),('Evaluating evidence quality','Dalillar sifatini baholash','Оценка качества доказательств'),('Cause, effect, and correlation','Sabab, oqibat va korrelyatsiya','Причина, следствие и корреляция'),('Identifying constraints','Cheklovlarni aniqlash','Определение ограничений'),('Generating alternative explanations','Muqobil izohlar ishlab chiqish','Формирование альтернативных объяснений'),('Rebuilding a solution from basics','Yechimni asoslardan qayta qurish','Построение решения с нуля'),('Testing assumptions with experiments','Taxminlarni tajribalar bilan sinash','Проверка предположений экспериментами'),('Making reasoned decisions','Asoslangan qarorlar qabul qilish','Принятие обоснованных решений'),('A structured real-world case study','Tizimli real vaziyat tahlili','Структурированный разбор реального кейса') ]},
'leadership': {
 'name': ('Leadership','Yetakchilik','Лидерство'),
 'stages': [('Leadership fundamentals','Yetakchilik asoslari','Основы лидерства'),('Communication','Muloqot','Коммуникация'),('Team leadership','Jamoaga yetakchilik qilish','Руководство командой'),('Management','Boshqaruv','Менеджмент'),('Advanced leadership','Ilg‘or yetakchilik','Продвинутое лидерство'),('Practical leadership','Amaliy yetakchilik','Практическое лидерство')],
 'topics': [
 ('Leadership, management, and responsibility','Yetakchilik, boshqaruv va mas’uliyat','Лидерство, управление и ответственность'),('Active listening and clear communication','Faol tinglash va aniq muloqot','Активное слушание и ясная коммуникация'),('Giving useful and respectful feedback','Foydali va hurmatli fikr bildirish','Полезная и уважительная обратная связь'),('Building trust and psychological safety','Ishonch va psixologik xavfsizlikni yaratish','Формирование доверия и психологической безопасности'),('Team roles and collaboration','Jamoa rollari va hamkorlik','Роли команды и сотрудничество'),('Delegation and accountability','Vazifa topshirish va javobgarlik','Делегирование и подотчётность'),('Motivation and individual development','Motivatsiya va individual rivojlanish','Мотивация и индивидуальное развитие'),('Planning and prioritization','Rejalashtirish va ustuvorlashtirish','Планирование и расстановка приоритетов'),('Managing conflict constructively','Nizolarni konstruktiv boshqarish','Конструктивное управление конфликтами'),('Leading change and uncertainty','O‘zgarishlar va noaniqlikda yetakchilik','Лидерство в условиях изменений и неопределённости'),('Ethical decisions and accountability','Axloqiy qarorlar va javobgarlik','Этичные решения и ответственность'),('A practical team leadership project','Amaliy jamoa boshqaruvi loyihasi','Практический проект управления командой') ]},
'entrepreneurship': {
 'name': ('Entrepreneurship','Tadbirkorlik','Предпринимательство'),
 'stages': [('Entrepreneurship fundamentals','Tadbirkorlik asoslari','Основы предпринимательства'),('Business opportunities','Biznes imkoniyatlari','Бизнес-возможности'),('Business fundamentals','Biznes asoslari','Основы бизнеса'),('Building a startup','Startap yaratish','Создание стартапа'),('Growing a business','Biznesni rivojlantirish','Развитие бизнеса'),('Advanced entrepreneurship','Ilg‘or tadbirkorlik','Продвинутое предпринимательство')],
 'topics': [
 ('Entrepreneurship and value creation','Tadbirkorlik va qiymat yaratish','Предпринимательство и создание ценности'),('Identifying customer problems','Mijoz muammolarini aniqlash','Выявление проблем клиентов'),('Market and customer research','Bozor va mijoz tadqiqoti','Исследование рынка и клиентов'),('Competitor and alternative analysis','Raqobatchilar va muqobillar tahlili','Анализ конкурентов и альтернатив'),('Demand and willingness to pay','Talab va to‘lashga tayyorlik','Спрос и готовность платить'),('Business models and revenue logic','Biznes modeli va daromad mantiqi','Бизнес-модели и логика выручки'),('Value proposition and positioning','Qiymat taklifi va pozitsiyalash','Ценностное предложение и позиционирование'),('Customer interviews and validation','Mijoz intervyulari va tasdiqlash','Интервью с клиентами и проверка гипотез'),('MVP scope and product learning','MVP ko‘lami va mahsulot orqali o‘rganish','Объём MVP и обучение через продукт'),('Sales, marketing, and retention','Savdo, marketing va mijozni saqlab qolish','Продажи, маркетинг и удержание клиентов'),('Business finance and unit economics','Biznes moliyasi va birlik iqtisodiyoti','Финансы бизнеса и юнит-экономика'),('A complete business concept project','To‘liq biznes konsepsiyasi loyihasi','Проект комплексной бизнес-концепции') ]},
}

# Language and professional draft lessons use localized, clearly labelled lesson scaffolds and are deliberately not publishable until completed and source-reviewed.
def q(s): return "'" + s.replace("'", "''") + "'"
def j(obj): return q(json.dumps(obj, ensure_ascii=False, separators=(',',':')))+"::jsonb"
def stable_uuid(s): return hashlib.md5(s.encode()).hexdigest()

sql = []
sql.append("""-- WIDER expansion: 1,368 structured multilingual curriculum lesson drafts, exam, certificates, subscriptions, and security.
-- These curriculum records are editorial OUTLINES, not falsely represented as complete source-verified lessons.

alter table public.courses add column if not exists language_code text;
alter table public.courses add column if not exists framework text;
alter table public.courses add column if not exists level_index smallint;
alter table public.courses add column if not exists target_lesson_count integer not null default 0;
alter table public.lessons add column if not exists content_status text not null default 'draft';
alter table public.lessons drop constraint if exists lessons_content_status_check;
alter table public.lessons add constraint lessons_content_status_check check (content_status in ('outline','draft','in_review','approved'));
update public.lessons set content_status = case when published then 'approved' else 'draft' end where content_status = 'draft';

alter table public.premium_requests add column if not exists activated_at timestamptz;
alter table public.premium_requests add column if not exists activated_by uuid references public.profiles(id) on delete set null;
alter table public.certificates add column if not exists program_slug text;
alter table public.certificates add column if not exists exam_attempt_id uuid;
alter table public.certificates add column if not exists certificate_language text not null default 'en' check (certificate_language in ('en','uz','ru'));

create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_slug text not null,
  question_number integer not null check (question_number > 0),
  prompt jsonb not null,
  options jsonb not null,
  correct_option smallint not null check (correct_option between 0 and 3),
  explanation jsonb not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(exam_slug, question_number),
  check (prompt ? 'en' and prompt ? 'uz' and prompt ? 'ru'),
  check (options ? 'en' and options ? 'uz' and options ? 'ru'),
  check (explanation ? 'en' and explanation ? 'uz' and explanation ? 'ru')
);
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_slug text not null,
  correct_answers integer not null check (correct_answers between 0 and 40),
  total_questions integer not null check (total_questions = 40),
  passed boolean not null,
  submitted_answers jsonb not null,
  submitted_at timestamptz not null default now()
);
create index if not exists exam_attempts_user_idx on public.exam_attempts(user_id, submitted_at desc);
create unique index if not exists certificates_exam_attempt_unique on public.certificates(exam_attempt_id) where exam_attempt_id is not null;

alter table public.exam_questions enable row level security;
alter table public.exam_attempts enable row level security;
drop policy if exists "exam_questions_public_active" on public.exam_questions;
create policy "exam_questions_public_active" on public.exam_questions for select to authenticated using (active = true);
drop policy if exists "exam_questions_admin_manage" on public.exam_questions;
create policy "exam_questions_admin_manage" on public.exam_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "exam_attempts_own_read" on public.exam_attempts;
create policy "exam_attempts_own_read" on public.exam_attempts for select to authenticated using (user_id = auth.uid() or public.is_admin());
revoke all on public.exam_questions, public.exam_attempts from anon, authenticated;
grant select (id, exam_slug, question_number, prompt, options, active) on public.exam_questions to authenticated;
grant select on public.exam_attempts to authenticated;

create or replace function public.submit_sales_exam(p_answers jsonb, p_language text default 'en')
returns jsonb language plpgsql security definer set search_path = public as $$
declare q record; v_choice integer; v_score integer := 0; v_total integer := 0; v_attempt uuid; v_certificate text; v_name text; v_title text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_language not in ('en','uz','ru') then raise exception 'Unsupported certificate language'; end if;
  if jsonb_typeof(p_answers) <> 'object' then raise exception 'Answers must be an object'; end if;
  select count(*) into v_total from public.exam_questions where exam_slug = 'sales-foundations' and active = true;
  if v_total <> 40 then raise exception 'The Sales exam is not correctly configured: expected exactly 40 active questions'; end if;
  for q in select id, correct_option from public.exam_questions where exam_slug = 'sales-foundations' and active = true order by question_number loop
    if not (p_answers ? q.id::text) then raise exception 'Please answer all 40 questions'; end if;
    if jsonb_typeof(p_answers -> q.id::text) <> 'number' then raise exception 'An answer value is invalid'; end if;
    v_choice := (p_answers ->> q.id::text)::integer;
    if v_choice < 0 or v_choice > 3 then raise exception 'An answer choice is invalid'; end if;
    if v_choice = q.correct_option then v_score := v_score + 1; end if;
  end loop;
  insert into public.exam_attempts(user_id, exam_slug, correct_answers, total_questions, passed, submitted_answers)
  values(auth.uid(), 'sales-foundations', v_score, 40, v_score >= 30, p_answers) returning id into v_attempt;
  if v_score >= 30 then
    select full_name into v_name from public.profiles where id = auth.uid();
    v_title := case p_language when 'uz' then 'WIDER Professional Sales Program' when 'ru' then 'Программа профессиональных продаж WIDER' else 'WIDER Professional Sales Program' end;
    insert into public.certificates(user_id, learner_name, program_title, score, valid, created_by, program_slug, exam_attempt_id, certificate_language)
    values(auth.uid(), coalesce(nullif(v_name,''),'WIDER Learner'), v_title, round((v_score::numeric/40)*100,2), true, auth.uid(), 'sales-foundations', v_attempt, p_language)
    returning id into v_certificate;
  end if;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'submit_sales_exam','exam_attempt',v_attempt::text,jsonb_build_object('score',v_score,'passed',v_score>=30));
  return jsonb_build_object('attempt_id',v_attempt,'correct_answers',v_score,'total_questions',40,'passed',v_score>=30,'certificate_id',v_certificate);
end; $$;
revoke all on function public.submit_sales_exam(jsonb,text) from public;
grant execute on function public.submit_sales_exam(jsonb,text) to authenticated;

create or replace function public.admin_activate_premium_request(p_request_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r public.premium_requests%rowtype; v_expires timestamptz;
begin
  if not public.is_admin() then raise exception 'Administrator access required'; end if;
  select * into r from public.premium_requests where id = p_request_id for update;
  if not found then raise exception 'Premium request not found'; end if;
  if r.status = 'rejected' then raise exception 'A rejected request cannot be activated'; end if;
  v_expires := case when r.plan = 'monthly' then now() + interval '1 month' else now() + interval '1 year' end;
  update public.profiles set plan='premium', plan_expires_at=v_expires where id=r.user_id;
  update public.premium_requests set status='approved', reviewed_at=now(), activated_at=now(), activated_by=auth.uid() where id=p_request_id;
  insert into public.audit_logs(actor_id,action,target_type,target_id,details)
  values(auth.uid(),'activate_premium_request','premium_request',p_request_id::text,jsonb_build_object('user_id',r.user_id,'plan',r.plan,'expires_at',v_expires));
end; $$;
revoke all on function public.admin_activate_premium_request(uuid) from public;
grant execute on function public.admin_activate_premium_request(uuid) to authenticated;

-- Atomic per-user daily AI quota reservation. Service-role Edge Function calls this after authenticating the user.
create or replace function public.reserve_ai_question(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_profile public.profiles%rowtype; v_count integer; v_recent integer; v_day timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  perform pg_advisory_xact_lock(hashtext(p_user_id::text), hashtext(v_day::text));
  select * into v_profile from public.profiles where id=p_user_id;
  if not found then raise exception 'Profile not found'; end if;
  -- A per-minute safety limit protects the model key from automated bursts, including Premium accounts.
  select count(*) into v_recent from public.ai_usage where user_id=p_user_id and created_at >= now() - interval '1 minute';
  if v_recent >= 6 then return jsonb_build_object('allowed',false,'reason','rate_limit','premium',false,'remaining',null); end if;
  if v_profile.plan='premium' and (v_profile.plan_expires_at is null or v_profile.plan_expires_at > now()) then
    insert into public.ai_usage(user_id) values(p_user_id);
    return jsonb_build_object('allowed',true,'premium',true,'remaining',null);
  end if;
  select count(*) into v_count from public.ai_usage where user_id=p_user_id and created_at >= v_day;
  if v_count >= 15 then return jsonb_build_object('allowed',false,'reason','daily_limit','premium',false,'remaining',0); end if;
  insert into public.ai_usage(user_id) values(p_user_id);
  return jsonb_build_object('allowed',true,'premium',false,'remaining',14-v_count);
end; $$;
revoke all on function public.reserve_ai_question(uuid) from public;
grant execute on function public.reserve_ai_question(uuid) to service_role;

-- Public verification reveals only one certificate explicitly looked up by exact ID.
-- Drop the v1 signature first because PostgreSQL cannot change RETURNS TABLE columns via CREATE OR REPLACE.
drop function if exists public.verify_certificate(text);
create or replace function public.verify_certificate(p_certificate_id text)
returns table (id text, learner_name text, program_title text, issued_at timestamptz, valid boolean, score numeric, certificate_language text)
language sql stable security definer set search_path = public as $$
 select c.id,c.learner_name,c.program_title,c.issued_at,c.valid,c.score,c.certificate_language
 from public.certificates c where c.id=p_certificate_id and c.valid=true limit 1;
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

""")

# Generate 42 language courses x 24 lessons and 30 professional courses x 12 lessons.
# Content is an outline scaffold with full three-locale structure; publication is blocked until editorial completion + source verification.
for slug,enname,uzname,runame,code,framework,framework_levels in langs:
  for level_idx, (framework_level, stage) in enumerate(zip(framework_levels, stages), 1):
    course_id = stable_uuid(f'wider-curriculum-course-{slug}-{level_idx}')
    names = {'en':f'{enname} · {framework_level} · {stage[0]}','uz':f'{uzname} · {framework_level} · {stage[1]}','ru':f'{runame} · {framework_level} · {stage[2]}'}
    descriptions = {
      'en':f'A structured {framework} {framework_level} learning pathway for {enname}, covering vocabulary, grammar, listening, speaking, reading, and writing.',
      'uz':f'{uzname} uchun {framework} {framework_level} darajasidagi tizimli yo‘nalish: lug‘at, grammatika, tinglash, gapirish, o‘qish va yozish.',
      'ru':f'Структурированная траектория {framework} {framework_level} для курса «{runame}»: лексика, грамматика, аудирование, говорение, чтение и письмо.'}
    sql.append(f"insert into public.courses(id,department_id,title,description,level,sort_order,published,language_code,framework,level_index,target_lesson_count) select '{course_id}'::uuid,d.id,{j(names)},{j(descriptions)},{q(framework+' '+framework_level)}, {level_idx}, true, {q(code)}, {q(framework)}, {level_idx}, 24 from public.departments d where d.slug='languages' on conflict(id) do nothing;")
    lesson_no = 0
    for skill_en,skill_uz,skill_ru,topics in language_topics:
      for title_en,title_uz,title_ru in topics:
        lesson_no += 1
        lid = stable_uuid(f'wider-curriculum-lesson-{course_id}-{lesson_no}')
        titles = {'en':f'{skill_en}: {title_en}','uz':f'{skill_uz}: {title_uz}','ru':f'{skill_ru}: {title_ru}'}
        summaries = {
          'en':f'Practise {title_en.lower()} as part of the {framework_level} {enname} pathway. This outline needs a subject-specific explanation, examples, exercises, and an approved reference before publication.',
          'uz':f'{framework_level} {uzname} yo‘nalishida “{title_uz.lower()}” mavzusini mashq qiling. Nashrdan oldin mavzuga mos izoh, misollar, mashqlar va tasdiqlangan manba qo‘shilishi kerak.',
          'ru':f'Практикуйте тему «{title_ru.lower()}» в траектории {framework_level} курса «{runame}». Перед публикацией нужно добавить профильное объяснение, примеры, упражнения и проверенный источник.'}
        contents = {
          'en':f'Learning objective\nBuild the {framework_level} ability to work with {title_en.lower()} in {enname}.\n\nGuided study\n1. Define the key terms and explain them in your own words.\n2. Study examples that match the learner level.\n3. Compare a correct example with a common mistake.\n4. Apply the skill in a realistic communication task.\n\nPractice\nCreate your own example, complete a short task, and explain why your answer fits the context.\n\nReflection\nWhat can you now do more confidently, and what still needs practice?\n\nEDITORIAL STATUS: curriculum outline only. Add a complete subject-expert lesson, audio/text assets where relevant, assessment, and a verified official reference before publication.',
          'uz':f'O‘quv maqsadi\n{uzname} kursining {framework_level} bosqichida “{title_uz.lower()}” ko‘nikmasini rivojlantirish.\n\nYo‘naltirilgan o‘rganish\n1. Asosiy atamalarni aniqlang va ularni o‘z so‘zlaringiz bilan tushuntiring.\n2. O‘quvchi darajasiga mos misollarni o‘rganing.\n3. To‘g‘ri misolni keng tarqalgan xato bilan taqqoslang.\n4. Ko‘nikmani haqiqiy muloqot vazifasida qo‘llang.\n\nAmaliyot\nO‘zingiz misol yarating, qisqa topshiriqni bajaring va javobingiz nima uchun mosligini izohlang.\n\nMulohaza\nEndi nimani ishonchliroq bajara olasiz va yana nimani mashq qilish kerak?\n\nTAHRIR HOLATI: faqat o‘quv reja loyihasi. Nashrdan oldin mutaxassis yozgan to‘liq dars, zarur audio/matn materiallari, baholash va tekshirilgan rasmiy manbani qo‘shing.',
          'ru':f'Цель обучения\nРазвить навык работы с темой «{title_ru.lower()}» на уровне {framework_level} курса «{runame}».\n\nПошаговое изучение\n1. Определите ключевые термины и объясните их своими словами.\n2. Изучите примеры, соответствующие уровню учащегося.\n3. Сравните правильный пример с типичной ошибкой.\n4. Примените навык в реалистичной коммуникативной задаче.\n\nПрактика\nСоздайте собственный пример, выполните короткое задание и объясните, почему ответ подходит к контексту.\n\nРефлексия\nЧто теперь получается увереннее и что ещё нужно практиковать?\n\nРЕДАКЦИОННЫЙ СТАТУС: только план урока. До публикации добавьте полный материал от профильного эксперта, необходимые аудио/текстовые ресурсы, оценивание и проверенный официальный источник.'}
        sql.append(f"insert into public.lessons(id,course_id,lesson_number,title,summary,content,estimated_minutes,source_name,source_url,source_status,published,content_status) values ('{lid}'::uuid,'{course_id}'::uuid,{lesson_no},{j(titles)},{j(summaries)},{j(contents)},18,'','', 'draft',false,'outline') on conflict(id) do nothing;")

# Professional courses, one course per level per department, 12 lesson outlines each.
for slug,info in professional.items():
  dept_names = info['name']
  for level_idx,stage in enumerate(info['stages'],1):
    course_id = stable_uuid(f'wider-curriculum-course-{slug}-{level_idx}')
    names = {'en':f'{dept_names[0]} · Level {level_idx}: {stage[0]}','uz':f'{dept_names[1]} · {level_idx}-bosqich: {stage[1]}','ru':f'{dept_names[2]} · Уровень {level_idx}: {stage[2]}'}
    descriptions = {'en':f'A progressive {stage[0].lower()} pathway with 12 topic outlines, practical activities, and a project. Editorial completion and source review are required before publication.','uz':f'{stage[1]} bo‘yicha 12 ta mavzu rejasi, amaliy mashg‘ulotlar va loyiha. Nashrdan oldin tahririy to‘ldirish va manba tekshiruvi talab qilinadi.','ru':f'Последовательная траектория «{stage[2]}»: 12 тематических планов, практические задания и проект. Перед публикацией необходимы редакционная доработка и проверка источников.'}
    sql.append(f"insert into public.courses(id,department_id,title,description,level,sort_order,published,level_index,target_lesson_count) select '{course_id}'::uuid,d.id,{j(names)},{j(descriptions)},{q('Level '+str(level_idx)+' / '+stage[0])},{level_idx},true,{level_idx},12 from public.departments d where d.slug={q(slug)} on conflict(id) do nothing;")
    for lesson_no,(title_en,title_uz,title_ru) in enumerate(info['topics'],1):
      lid = stable_uuid(f'wider-curriculum-lesson-{course_id}-{lesson_no}')
      titles = {'en':title_en,'uz':title_uz,'ru':title_ru}
      summaries = {'en':f'Explore {title_en.lower()} at the {stage[0].lower()} stage. This editorial outline needs specific instruction, examples, applied practice, and a verified official source before publication.','uz':f'{stage[1]} bosqichida “{title_uz.lower()}” mavzusini o‘rganing. Nashrdan oldin aniq izoh, misollar, amaliy topshiriqlar va tekshirilgan rasmiy manba qo‘shilishi kerak.','ru':f'Изучите тему «{title_ru.lower()}» на этапе «{stage[2]}». До публикации нужно добавить профильное объяснение, примеры, практические задания и проверенный официальный источник.'}
      contents = {
       'en':f'Learning objective\nUnderstand and apply {title_en.lower()} at the {stage[0].lower()} stage.\n\nConcept study\n1. Write a plain-language definition of the topic.\n2. Identify its key elements, assumptions, and limitations.\n3. Review a realistic example and explain the reasoning behind it.\n4. Compare at least two possible approaches and state when each is appropriate.\n\nApplied practice\nUse a real or carefully constructed case. State the situation, choose an approach, explain your reasoning, and identify what evidence would show whether it worked.\n\nReflection\nWhat would you change after receiving new evidence or feedback?\n\nEDITORIAL STATUS: curriculum outline only. Add a complete expert-reviewed explanation, practical worksheet, assessment, and official source before publication.',
       'uz':f'O‘quv maqsadi\n{stage[1]} bosqichida “{title_uz.lower()}” mavzusini tushunish va qo‘llash.\n\nMavzuni o‘rganish\n1. Mavzuga sodda tilda ta’rif yozing.\n2. Uning asosiy qismlari, taxminlari va cheklovlarini aniqlang.\n3. Haqiqiy vaziyatga yaqin misolni ko‘rib chiqing va undagi fikrlash jarayonini tushuntiring.\n4. Kamida ikki yondashuvni taqqoslang va qaysi vaziyatda qaysi biri mosligini ayting.\n\nAmaliy topshiriq\nHaqiqiy yoki puxta tuzilgan vaziyatdan foydalaning. Vaziyatni bayon qiling, yondashuvni tanlang, sababini tushuntiring va natijani baholash uchun qanday dalil kerakligini belgilang.\n\nMulohaza\nYangi dalil yoki fikr-mulohaza olganingizdan keyin nimani o‘zgartirgan bo‘lardingiz?\n\nTAHRIR HOLATI: faqat o‘quv reja loyihasi. Nashrdan oldin mutaxassis tekshirgan to‘liq izoh, amaliy ish varaqasi, baholash va rasmiy manbani qo‘shing.',
       'ru':f'Цель обучения\nПонять и применить тему «{title_ru.lower()}» на этапе «{stage[2]}».\n\nИзучение концепции\n1. Дайте теме определение простыми словами.\n2. Определите её основные элементы, предположения и ограничения.\n3. Рассмотрите реалистичный пример и объясните ход рассуждений.\n4. Сравните как минимум два подхода и укажите, когда каждый уместен.\n\nПрактическое задание\nИспользуйте реальный или тщательно смоделированный кейс. Опишите ситуацию, выберите подход, объясните решение и определите, какие данные покажут его эффективность.\n\nРефлексия\nЧто бы вы изменили после получения новых данных или обратной связи?\n\nРЕДАКЦИОННЫЙ СТАТУС: только план урока. До публикации добавьте полное объяснение, проверенное экспертом, практический лист, оценивание и официальный источник.'}
      sql.append(f"insert into public.lessons(id,course_id,lesson_number,title,summary,content,estimated_minutes,source_name,source_url,source_status,published,content_status) values ('{lid}'::uuid,'{course_id}'::uuid,{lesson_no},{j(titles)},{j(summaries)},{j(contents)},20,'','', 'draft',false,'outline') on conflict(id) do nothing;")

sql.append("""
-- Expected totals: 42 language courses / 1,008 language lesson outlines; 30 professional courses / 360 outlines.
create index if not exists courses_pathway_idx on public.courses(language_code, level_index);
create index if not exists lessons_content_status_idx on public.lessons(content_status, published);
""")

out = ROOT / 'supabase/migrations/202611290002_platform_completion.sql'
out.write_text('\n'.join(sql), encoding='utf-8')
print(f'Wrote {out} ({out.stat().st_size:,} bytes; expected 1,368 lesson outlines).')
