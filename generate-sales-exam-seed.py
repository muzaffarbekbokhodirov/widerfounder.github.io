from pathlib import Path
import hashlib, json
ROOT=Path(__file__).resolve().parents[1]

# Each competency is assessed in four different business contexts: 10 competencies x 4 = 40 questions.
competencies = [
{
 'template': {'en':'{scenario}. What is the strongest first step in the sales conversation?','uz':'{scenario}. Savdo suhbatida eng to‘g‘ri birinchi qadam qaysi?','ru':'{scenario}. Какой первый шаг в такой беседе о продаже наиболее уместен?'},
 'options': {
  'en':['Ask open questions about the current situation, needs, and desired outcome','Immediately list every feature and price','Assume the buyer has already decided','Offer a discount before understanding the need'],
  'uz':['Mavjud vaziyat, ehtiyoj va kutilgan natija haqida ochiq savollar berish','Darhol barcha funksiyalar va narxlarni sanab chiqish','Xaridor allaqachon qaror qilgan deb taxmin qilish','Ehtiyojni tushunmasdan chegirma taklif qilish'],
  'ru':['Задать открытые вопросы о текущей ситуации, потребностях и желаемом результате','Сразу перечислить все функции и цены','Предположить, что покупатель уже принял решение','Предложить скидку, не выяснив потребность']},
 'correct':0,
 'explain': {'en':'Discovery should clarify the customer’s context before a solution is presented.','uz':'Yechim taqdim etilishidan oldin aniqlashtiruvchi suhbat mijozning vaziyatini tushunishga yordam beradi.','ru':'Выявляющая беседа помогает понять ситуацию клиента до презентации решения.'},
 'scenarios': [
  ('A clinic is comparing patient-booking systems','Klinika bemorlarni qabulga yozish tizimlarini taqqoslamoqda','Клиника сравнивает системы записи пациентов'),
  ('A school is reviewing online learning platforms','Maktab onlayn ta’lim platformalarini ko‘rib chiqmoqda','Школа рассматривает платформы онлайн-обучения'),
  ('A small retailer is considering inventory software','Kichik chakana savdo do‘koni ombor dasturini ko‘rib chiqmoqda','Небольшой магазин рассматривает программу учёта запасов'),
  ('A service company is exploring a customer-management tool','Xizmat ko‘rsatish kompaniyasi mijozlarni boshqarish vositasini izlamoqda','Сервисная компания выбирает инструмент управления клиентами')]
},
{
 'template': {'en':'During a discovery call, {scenario}. Which response best demonstrates active listening?','uz':'Ehtiyojni aniqlash suhbatida {scenario}. Qaysi javob faol tinglashni yaxshiroq ko‘rsatadi?','ru':'Во время выявляющего разговора {scenario}. Какой ответ лучше всего демонстрирует активное слушание?'},
 'options': {
  'en':['Paraphrase the concern and ask whether you understood it correctly','Interrupt to correct the customer immediately','Change the subject to a product feature','Prepare your reply without acknowledging what was said'],
  'uz':['Xavotirni o‘z so‘zlaringiz bilan qaytarib, to‘g‘ri tushunganingizni so‘rash','Mijozni darhol tuzatish uchun gapini bo‘lish','Mavzuni mahsulot funksiyasiga o‘zgartirish','Aytilgan fikrni tasdiqlamasdan javob tayyorlash'],
  'ru':['Переформулировать опасение и уточнить, правильно ли вы его поняли','Сразу перебить клиента, чтобы его поправить','Перевести разговор на функцию продукта','Готовить ответ, не подтверждая, что вы услышали собеседника']},
 'correct':0,
 'explain': {'en':'Paraphrasing checks understanding and shows the customer that their point was heard.','uz':'Fikrni qayta ifodalash tushunganingizni tekshiradi va mijozni diqqat bilan tinglaganingizni ko‘rsatadi.','ru':'Перефразирование проверяет понимание и показывает клиенту, что его услышали.'},
 'scenarios': [
  ('the owner says staff are too busy to learn another system','egasi xodimlar yana bir tizimni o‘rganishga vaqti yo‘qligini aytadi','владелец говорит, что у сотрудников нет времени осваивать ещё одну систему'),
  ('the buyer says the current process creates repeated errors','xaridor amaldagi jarayon tez-tez xatolarga sabab bo‘lishini aytadi','покупатель говорит, что текущий процесс часто приводит к ошибкам'),
  ('the manager says previous software projects were difficult','menejer avvalgi dasturiy ta’minot loyihalari qiyin kechganini aytadi','менеджер говорит, что прошлые проекты по внедрению ПО были сложными'),
  ('the prospect says the team is worried about changing its routine','potensial mijoz jamoa odatdagi tartib o‘zgarishidan xavotirda ekanini aytadi','потенциальный клиент говорит, что команда опасается менять привычный порядок работы')]
},
{
 'template': {'en':'A prospect likes the idea, but {scenario}. What should you clarify before moving forward?','uz':'Potensial mijozga g‘oya yoqdi, biroq {scenario}. Keyingi qadamdan oldin nimani aniqlashtirish kerak?','ru':'Идея понравилась потенциальному клиенту, но {scenario}. Что следует уточнить до следующего шага?'},
 'options': {
  'en':['Need, impact, decision participants, timing, and buying process','Only whether the prospect liked the presentation','Whether the salesperson can pressure them to decide today','A discount amount before understanding the decision'],
  'uz':['Ehtiyoj, ta’sir, qaror ishtirokchilari, muddat va xarid jarayoni','Faqat taqdimot mijozga yoqqan-yoqmaganini','Sotuvchi uni bugun qaror qilishga majburlay olishini','Qarorni tushunmasdan chegirma miqdorini'],
  'ru':['Потребность, последствия, участников решения, сроки и процесс покупки','Только то, понравилась ли презентация','Можно ли заставить клиента принять решение сегодня','Размер скидки до понимания процесса принятия решения']},
 'correct':0,
 'explain': {'en':'Qualification checks whether there is a real fit and clarifies how a decision will be made.','uz':'Saralash haqiqiy moslikni va qaror qanday qabul qilinishini aniqlaydi.','ru':'Квалификация проверяет реальное соответствие и проясняет процесс принятия решения.'},
 'scenarios': [
  ('no one has confirmed who approves the purchase','xaridni kim tasdiqlashi aniq emas','неясно, кто утверждает покупку'),
  ('the business has not identified a target date','biznes maqsadli muddatni belgilamagan','компания не определила желаемый срок'),
  ('the buyer has not explained the cost of the current problem','xaridor amaldagi muammo xarajatini tushuntirmagan','покупатель не объяснил стоимость текущей проблемы'),
  ('the team has not agreed on what success should look like','jamoa muvaffaqiyat mezonlarini kelishib olmagan','команда не согласовала критерии успеха')]
},
{
 'template': {'en':'You are presenting a solution to {scenario}. How should you communicate value?','uz':'Siz {scenario} uchun yechim taqdim etyapsiz. Qiymatni qanday tushuntirish kerak?','ru':'Вы представляете решение для ситуации: {scenario}. Как лучше объяснить его ценность?'},
 'options': {
  'en':['Connect the relevant capability to a customer outcome they said matters','List as many technical features as possible','Use impressive claims without evidence','Compare competitors using unverified statements'],
  'uz':['Tegishli imkoniyatni mijoz muhim deb aytgan natija bilan bog‘lash','Iloji boricha ko‘p texnik funksiyalarni sanash','Dalilsiz ta’sirli da’volardan foydalanish','Raqobatchilar haqida tekshirilmagan fikrlar aytish'],
  'ru':['Связать нужную возможность с результатом, который важен клиенту','Перечислить как можно больше технических функций','Использовать впечатляющие заявления без доказательств','Сравнивать конкурентов с помощью непроверенных утверждений']},
 'correct':0,
 'explain': {'en':'A value presentation links a specific customer need to a relevant outcome, not a feature list.','uz':'Qiymat taqdimoti funksiyalar ro‘yxati emas, balki mijoz ehtiyoji va tegishli natija o‘rtasidagi bog‘liqlikdir.','ru':'Презентация ценности связывает конкретную потребность клиента с подходящим результатом, а не просто перечисляет функции.'},
 'scenarios': [
  ('a shop wants to reduce time spent reconciling stock','do‘kon ombor hisobini solishtirishga ketadigan vaqtni kamaytirmoqchi','магазин хочет сократить время на сверку остатков'),
  ('a training centre wants to reduce missed trial lessons','o‘quv markazi sinov darslariga kelmaslik holatlarini kamaytirmoqchi','учебный центр хочет сократить число пропусков пробных занятий'),
  ('a clinic wants staff to coordinate appointments more clearly','klinika xodimlar qabul vaqtlarini aniqroq muvofiqlashtirishini istaydi','клиника хочет наладить координацию записей на приём'),
  ('a small company wants to track requests in one place','kichik kompaniya so‘rovlarni bitta joyda kuzatmoqchi','небольшая компания хочет отслеживать обращения в одном месте')]
},
{
 'template': {'en':'A prospect says, “{objection}.” What is the most constructive response?','uz':'Potensial mijoz: “{objection}”, dedi. Eng konstruktiv javob qaysi?','ru':'Потенциальный клиент говорит: «{objection}». Какой ответ будет наиболее конструктивным?'},
 'options': {
  'en':['Acknowledge the concern and ask what information would help them evaluate it','Tell them the concern is not important','Repeat the same pitch more loudly','Create artificial urgency to force a decision'],
  'uz':['Xavotirni tan olib, baholashga qanday ma’lumot yordam berishini so‘rash','Bu xavotir muhim emasligini aytish','Xuddi shu taqdimotni balandroq ovozda takrorlash','Qaror qildirish uchun sun’iy shoshilinchlik yaratish'],
  'ru':['Признать опасение и спросить, какая информация поможет оценить предложение','Сказать, что это опасение неважно','Повторить ту же презентацию громче','Создать искусственную срочность, чтобы вынудить принять решение']},
 'correct':0,
 'explain': {'en':'A respectful clarification identifies the real issue and lets the customer make an informed decision.','uz':'Hurmat bilan aniqlashtirish haqiqiy muammoni topishga va mijozga ongli qaror qilishga yordam beradi.','ru':'Уважительное уточнение помогает выявить настоящую проблему и принять информированное решение.'},
 'scenarios': [
  ('I need to think about it','Bu haqda o‘ylab ko‘rishim kerak','Мне нужно это обдумать'),
  ('the price is higher than we expected','Narx biz kutgandan yuqori','Цена выше, чем мы ожидали'),
  ('we are not sure the team will use it','Jamoa bundan foydalanishiga ishonchimiz komil emas','Мы не уверены, что команда будет этим пользоваться'),
  ('we already have a process that mostly works','Bizda asosan ishlayotgan jarayon bor','У нас уже есть процесс, который в целом работает')]
},
{
 'template': {'en':'You are preparing outreach to {scenario}. Which approach is most likely to be relevant and respectful?','uz':'Siz {scenario} uchun murojaat tayyorlayapsiz. Qaysi yondashuv mos va hurmatli bo‘ladi?','ru':'Вы готовите обращение к потенциальному клиенту: {scenario}. Какой подход будет уместным и уважительным?'},
 'options': {
  'en':['Research a relevant business context and explain briefly why you are contacting them','Send the same generic message to every address','Pretend to know the prospect personally','Use misleading subject lines to get attention'],
  'uz':['Biznes vaziyatini o‘rganib, nima sababdan murojaat qilayotganingizni qisqa tushuntirish','Hamma manzilga bir xil umumiy xabar yuborish','Potensial mijozni shaxsan taniyman deb ko‘rsatish','E’tibor tortish uchun chalg‘ituvchi mavzu yozish'],
  'ru':['Изучить контекст компании и кратко объяснить причину обращения','Отправить одно и то же общее сообщение всем адресатам','Притвориться, что вы лично знакомы с потенциальным клиентом','Использовать вводящую в заблуждение тему письма ради внимания']},
 'correct':0,
 'explain': {'en':'Relevant prospecting is researched, personalized, truthful, and respectful of the recipient’s time.','uz':'Maqsadli izlash tadqiqotga asoslangan, shaxsiylashtirilgan, rostgo‘y va qabul qiluvchining vaqtiga hurmatli bo‘ladi.','ru':'Качественный поиск клиентов основан на исследовании, персонализации, честности и уважении ко времени адресата.'},
 'scenarios': [
  ('a regional retailer recently opened a second location','hududiy chakana savdo tarmog‘i yaqinda ikkinchi filialini ochdi','региональная розничная сеть недавно открыла вторую точку'),
  ('a language school has announced new evening classes','til maktabi yangi kechki darslarni e’lon qildi','языковая школа объявила о новых вечерних занятиях'),
  ('a local service company is hiring additional coordinators','mahalliy xizmat kompaniyasi qo‘shimcha koordinatorlar ishga olayapti','местная сервисная компания нанимает дополнительных координаторов'),
  ('a growing distributor is entering a new city','o‘sayotgan distribyutor yangi shaharga kirib bormoqda','растущий дистрибьютор выходит в новый город')]
},
{
 'template': {'en':'In a negotiation, {scenario}. What is the best next move?','uz':'Muzokarada {scenario}. Keyingi eng to‘g‘ri qadam qaysi?','ru':'На переговорах {scenario}. Какой следующий шаг будет лучшим?'},
 'options': {
  'en':['Explore the interests behind the request and discuss trade-offs such as scope or timing','Agree to every demand immediately','Hide important conditions until after the agreement','Treat the discussion as a contest to defeat the buyer'],
  'uz':['Talab ortidagi manfaatlarni aniqlab, ko‘lam yoki muddat kabi murosalarni muhokama qilish','Barcha talablarni darhol qabul qilish','Kelishuvdan keyingina muhim shartlarni yashirib aytish','Suhbatni xaridorni yengish musobaqasi deb bilish'],
  'ru':['Выяснить интересы за запросом и обсудить компромиссы по объёму или срокам','Сразу согласиться на все требования','Скрыть важные условия до заключения соглашения','Считать переговоры соревнованием, в котором нужно победить покупателя']},
 'correct':0,
 'explain': {'en':'Good negotiation uncovers interests and creates transparent options that can work for both sides.','uz':'Yaxshi muzokara manfaatlarni aniqlaydi va har ikki tomon uchun maqbul, shaffof variantlarni yaratadi.','ru':'Хорошие переговоры выявляют интересы и создают прозрачные варианты, приемлемые для обеих сторон.'},
 'scenarios': [
  ('the buyer asks for a lower price but also wants extra services','xaridor pastroq narx bilan birga qo‘shimcha xizmatlarni ham so‘raydi','покупатель просит снизить цену и добавить услуги'),
  ('the customer needs a faster start than the standard schedule allows','mijoz standart jadvaldan tezroq boshlashni xohlaydi','клиент хочет начать быстрее, чем позволяет стандартный график'),
  ('the buyer asks to remove a feature that affects implementation effort','xaridor joriy etish ishlariga ta’sir qiladigan funksiyani olib tashlashni so‘raydi','покупатель просит убрать функцию, влияющую на объём внедрения'),
  ('both sides disagree about the length of the initial agreement','har ikki tomon dastlabki kelishuv muddatida kelisha olmayapti','стороны не согласны со сроком первоначального договора')]
},
{
 'template': {'en':'After a product demonstration, {scenario}. What should the salesperson do?','uz':'Mahsulot namoyishidan so‘ng {scenario}. Sotuvchi nima qilishi kerak?','ru':'После демонстрации продукта {scenario}. Что следует сделать продавцу?'},
 'options': {
  'en':['Agree on a specific next step, owner, and date with the customer','Send repeated messages without asking about timing','Assume silence means the deal is won','Close the record without documenting the conversation'],
  'uz':['Mijoz bilan aniq keyingi qadam, mas’ul shaxs va sanani kelishib olish','Muddatni so‘ramasdan qayta-qayta xabar yuborish','Jimlik bitim yutildi degani deb taxmin qilish','Suhbatni qayd etmasdan ishni yopish'],
  'ru':['Согласовать с клиентом конкретный следующий шаг, ответственного и дату','Отправлять повторные сообщения, не уточняя удобное время','Считать молчание признаком выигранной сделки','Закрыть запись, не задокументировав разговор']},
 'correct':0,
 'explain': {'en':'A clear next-step agreement prevents ambiguity and respects the customer’s decision process.','uz':'Aniq keyingi qadam noaniqlikni kamaytiradi va mijozning qaror jarayonini hurmat qiladi.','ru':'Согласованный следующий шаг устраняет неопределённость и уважает процесс принятия решения клиентом.'},
 'scenarios': [
  ('the buyer wants to review the proposal with a colleague','xaridor taklifni hamkasbi bilan ko‘rib chiqmoqchi','покупатель хочет обсудить предложение с коллегой'),
  ('the manager asks for a written summary before a meeting','menejer uchrashuvdan oldin yozma xulosa so‘radi','менеджер просит письменное резюме перед встречей'),
  ('the team needs time to test a trial account','jamoaga sinov hisobini tekshirish uchun vaqt kerak','команде нужно время, чтобы протестировать пробный аккаунт'),
  ('the prospect says they will return after their budget meeting','potensial mijoz budjet yig‘ilishidan keyin qaytishini aytdi','потенциальный клиент обещает вернуться после обсуждения бюджета')]
},
{
 'template': {'en':'You have just finished a customer meeting where {scenario}. What belongs in the CRM record?','uz':'Siz mijoz bilan uchrashuvni yakunladingiz: {scenario}. CRM yozuviga nima kiritilishi kerak?','ru':'Вы завершили встречу с клиентом: {scenario}. Что следует внести в CRM?'},
 'options': {
  'en':['Factual needs, context, agreed actions, responsible people, and next date','A personal opinion about the customer’s personality','An optimistic forecast that is not supported by the conversation','Only the salesperson’s preferred closing date'],
  'uz':['Haqiqiy ehtiyojlar, vaziyat, kelishilgan ishlar, mas’ullar va keyingi sana','Mijoz shaxsiyati haqidagi subyektiv fikr','Suhbat bilan tasdiqlanmagan optimistik prognoz','Faqat sotuvchi xohlagan yopish sanasi'],
  'ru':['Фактические потребности, контекст, согласованные действия, ответственных и следующую дату','Личное мнение о характере клиента','Оптимистичный прогноз, не подтверждённый разговором','Только желаемую продавцом дату закрытия сделки']},
 'correct':0,
 'explain': {'en':'A useful CRM record is factual, actionable, and clear enough for an authorized colleague to understand the status.','uz':'Foydali CRM yozuvi faktlarga asoslangan, amaliy va vakolatli hamkasb holatni tushunishi uchun yetarlicha aniq bo‘ladi.','ru':'Полезная запись в CRM основана на фактах, содержит действия и позволяет уполномоченному коллеге понять статус.'},
 'scenarios': [
  ('the customer described a bottleneck and agreed to send sample data','mijoz jarayondagi to‘siqni aytib, namunaviy ma’lumot yuborishga rozi bo‘ldi','клиент описал узкое место и согласился отправить пример данных'),
  ('the buyer asked for a revised quote by Friday','xaridor juma kunigacha yangilangan taklif so‘radi','покупатель попросил обновлённое предложение к пятнице'),
  ('two decision participants requested a follow-up demonstration','ikki qaror ishtirokchisi keyingi namoyishni so‘radi','два участника принятия решения попросили повторную демонстрацию'),
  ('the customer explained why the current tool is not sufficient','mijoz amaldagi vosita nima uchun yetarli emasligini tushuntirdi','клиент объяснил, почему текущего инструмента недостаточно')]
},
{
 'template': {'en':'A prospect asks whether your product guarantees {claim}. You do not have evidence for that guarantee. What is the ethical response?','uz':'Potensial mijoz mahsulotingiz {claim} kafolatlaydimi, deb so‘radi. Sizda bunday kafolat uchun dalil yo‘q. Axloqiy javob qaysi?','ru':'Потенциальный клиент спрашивает, гарантирует ли продукт {claim}. У вас нет доказательств такой гарантии. Как ответить этично?'},
 'options': {
  'en':['State what is known, explain the limitation, and offer verifiable evidence or a careful test','Promise the result to secure the sale','Avoid the question and change the subject','Invent a customer case that sounds convincing'],
  'uz':['Ma’lum faktlarni aytish, cheklovni tushuntirish va tekshiriladigan dalil yoki sinov taklif qilish','Savdoni amalga oshirish uchun natijani kafolatlash','Savoldan qochib, mavzuni o‘zgartirish','Ishonarli eshitiladigan mijoz misolini to‘qish'],
  'ru':['Сообщить известные факты, объяснить ограничение и предложить проверяемые данные или аккуратный тест','Пообещать результат ради продажи','Уйти от вопроса и сменить тему','Придумать убедительно звучащий пример клиента']},
 'correct':0,
 'explain': {'en':'Ethical selling is truthful about evidence and limitations. Never guarantee an outcome you cannot substantiate.','uz':'Axloqiy savdo dalillar va cheklovlar haqida rostgo‘y bo‘ladi. Tasdiqlay olmaydigan natijani hech qachon kafolatlamang.','ru':'Этичные продажи честно описывают доказательства и ограничения. Нельзя гарантировать результат, который невозможно подтвердить.'},
 'scenarios': [
  ('a 50% increase in revenue','daromad 50 foizga oshishini','рост выручки на 50 процентов'),
  ('zero errors after implementation','joriy etishdan keyin xatolar butunlay yo‘qolishini','полное отсутствие ошибок после внедрения'),
  ('a fixed number of new customers every month','har oy aniq miqdorda yangi mijoz kelishini','фиксированное число новых клиентов каждый месяц'),
  ('a guaranteed payback period for every business','har qanday biznes uchun kafolatlangan o‘zini oqlash muddatini','гарантированный срок окупаемости для любого бизнеса')]
}
]

rows=[]
for ci, competency in enumerate(competencies,1):
  for si, scenario in enumerate(competency['scenarios'],1):
    number=(ci-1)*4+si
    prompts={loc:competency['template'][loc].replace('{scenario}',scenario[idx]).replace('{objection}',scenario[idx]).replace('{claim}',scenario[idx]) for idx,loc in enumerate(['en','uz','ru'])}
    options=competency['options']
    correct=competency['correct']
    # Rotate the answer position so a fixed option index is not the test-taking pattern.
    shift=(number*3)%4
    rotated={}
    for loc in ('en','uz','ru'):
      rotated[loc]=options[loc][shift:]+options[loc][:shift]
    rotated_correct=(correct-shift)%4
    qid=hashlib.md5(f'wider-sales-exam-{number}'.encode()).hexdigest()
    rows.append((qid,number,prompts,rotated,rotated_correct,competency['explain']))

# Keep a frontend-safe dataset without answer keys; backend SQL contains the keys.
frontend=[{'id':rid,'question_number':n,'prompt':p,'options':o} for rid,n,p,o,_,_ in rows]
(ROOT/'src/lib/salesExamData.json').write_text(json.dumps(frontend,ensure_ascii=False,indent=2),encoding='utf-8')

def sqlq(s): return "'"+s.replace("'","''")+"'"
def j(obj): return sqlq(json.dumps(obj,ensure_ascii=False,separators=(',',':')))+"::jsonb"

sql=["""-- 40-question multilingual Sales examination. Correct answers remain server-only.
insert into public.exam_questions(id,exam_slug,question_number,prompt,options,correct_option,explanation,active) values"""]
values=[]
for rid,n,p,o,correct,explain in rows:
  values.append(f"('{rid}'::uuid,'sales-foundations',{n},{j(p)},{j(o)},{correct},{j(explain)},true)")
sql.append(',\n'.join(values)+"\non conflict(exam_slug,question_number) do update set prompt=excluded.prompt,options=excluded.options,correct_option=excluded.correct_option,explanation=excluded.explanation,active=true;")
sql.append("""
-- The browser can read only the question text and answer choices, never the correct option or explanations.
revoke all on public.exam_questions from anon, authenticated;
grant select (id, exam_slug, question_number, prompt, options, active) on public.exam_questions to authenticated;
grant select, insert, update, delete on public.exam_questions to authenticated;
-- Column-level grants above are intentionally overridden only for admin accounts by RLS; use the admin panel's RPCs for exam maintenance.
""")
# Avoid a table-level SELECT grant for the correct answer key. Admin table maintenance is performed by a separate service process, not direct client reads.
sql[-1]="""
-- The browser can read only these safe columns; correct_option and explanation remain server-only.
revoke all on public.exam_questions from anon, authenticated;
grant select (id, exam_slug, question_number, prompt, options, active) on public.exam_questions to authenticated;
"""
(ROOT/'supabase/migrations/202611290003_sales_exam_seed.sql').write_text('\n'.join(sql),encoding='utf-8')
print(f'Generated {len(rows)} localized Sales questions and seed migration.')
