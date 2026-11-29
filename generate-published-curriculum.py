"""Generate a migration that publishes all 1,368 multilingual WIDER lessons.

The lessons are original WIDER instructional material generated from the declared
curriculum topics. External sources are provided as further-study references and
remain explicitly marked needs_review until a human editor verifies alignment,
licensing, and any claims. Do not upgrade source_status to 'verified' automatically.
"""
from pathlib import Path
import json
import runpy

ROOT = Path(__file__).resolve().parents[1]
# Reuse the exact stable course/lesson IDs and curriculum definitions already used
# by the first curriculum migration. runpy also regenerates migration 002.
ns = runpy.run_path(str(ROOT / "scripts" / "generate-curriculum-migration.py"))
langs = ns["langs"]
stages = ns["stages"]
language_topics = ns["language_topics"]
professional = ns["professional"]
stable_uuid = ns["stable_uuid"]
q = ns["q"]
j = ns["j"]

SOURCES = {
    "english": ("British Council — LearnEnglish", "https://learnenglish.britishcouncil.org/free-resources"),
    "french": ("TV5MONDE — Apprendre le français", "https://apprendre.tv5monde.com/en"),
    "spanish": ("Instituto Cervantes — Centro Virtual Cervantes", "https://cvc.cervantes.es/"),
    "mandarin": ("Chinese Testing International — HSK", "https://www.chinesetest.cn/"),
    "russian": ("Pushkin State Russian Language Institute", "https://pushkininstitute.ru/"),
    "korean": ("TOPIK — Test of Proficiency in Korean", "https://www.topik.go.kr/"),
    "german": ("Goethe-Institut — German practice", "https://www.goethe.de/en/spr/ueb.html"),
}
PRO_SOURCES = {
    "ai-no-code": ("IBM SkillsBuild — AI learning", "https://skillsbuild.org/"),
    "sales": ("HubSpot Academy — Inbound Sales", "https://academy.hubspot.com/courses/inbound-sales"),
    "first-principles": ("MIT OpenCourseWare — Open learning resources", "https://ocw.mit.edu/"),
    "leadership": ("OpenStax — Principles of Management", "https://openstax.org/details/books/principles-management"),
    "entrepreneurship": ("U.S. Small Business Administration — Business Guide", "https://www.sba.gov/business-guide/10-steps-start-your-business"),
}
PHRASES = {
    "english": "Could you say that again, please?",
    "french": "Pourriez-vous répéter, s’il vous plaît ?",
    "spanish": "¿Podría repetirlo, por favor?",
    "mandarin": "请再说一遍，好吗？ (Qǐng zài shuō yí biàn, hǎo ma?)",
    "russian": "Не могли бы вы повторить?",
    "korean": "다시 말씀해 주시겠어요?",
    "german": "Könnten Sie das bitte wiederholen?",
}
LANG_LABELS = {
    "en": {"objective":"Learning objective", "idea":"Core idea", "example":"Worked example", "practice":"Guided practice", "check":"Check your understanding", "reflect":"Reflection"},
    "uz": {"objective":"O‘quv maqsadi", "idea":"Asosiy tushuncha", "example":"Bosqichma-bosqich misol", "practice":"Yo‘naltirilgan amaliyot", "check":"O‘zlashtirishni tekshiring", "reflect":"Mulohaza"},
    "ru": {"objective":"Цель обучения", "idea":"Основная идея", "example":"Разобранный пример", "practice":"Практика с подсказками", "check":"Проверьте понимание", "reflect":"Рефлексия"},
}
LEVEL_GUIDANCE = {
    "en": ["Use short, familiar material and one clear target at a time.", "Work with everyday topics and connect two or three ideas.", "Use connected material and explain your choices.", "Handle longer material, compare alternatives, and justify conclusions.", "Work with nuanced, academic, or professional material and evaluate evidence.", "Work independently with complex material, adapt your method, and teach the reasoning to another person."],
    "uz": ["Qisqa va tanish materialdan foydalaning; bir vaqtda bitta aniq maqsadga e’tibor qarating.", "Kundalik mavzular bilan ishlang va ikki-uch fikrni bog‘lang.", "Yaxlit materialdan foydalaning va tanlovlaringizni izohlang.", "Uzunroq materialni tahlil qiling, muqobillarni taqqoslang va xulosangizni asoslang.", "Nozik ma’noli, akademik yoki kasbiy material bilan ishlang va dalillarni baholang.", "Murakkab materialni mustaqil o‘rganing, usulingizni moslang va fikrlash jarayonini boshqalarga tushuntiring."],
    "ru": ["Используйте короткий знакомый материал и сосредоточьтесь на одной ясной цели за раз.", "Работайте с повседневными темами и связывайте две-три идеи.", "Используйте связный материал и объясняйте свой выбор.", "Работайте с более длинным материалом, сравнивайте варианты и обосновывайте выводы.", "Изучайте нюансированный, академический или профессиональный материал и оценивайте доказательства.", "Самостоятельно работайте со сложным материалом, адаптируйте метод и объясняйте ход рассуждений другим."],
}

SKILL_DETAILS = {
    "Vocabulary": {
        "en": "Build a semantic set of 6–10 useful words. Record each word with its meaning, part of speech, one natural collocation, and an original sentence. Separate words you recognize from words you can actively use.",
        "uz": "6–10 ta foydali so‘zdan iborat ma’no guruhini tuzing. Har bir so‘zning ma’nosi, so‘z turkumi, tabiiy birikmasi va o‘zingiz tuzgan gapini yozing. Tanish so‘zlar bilan faol ishlata oladigan so‘zlarni ajrating.",
        "ru": "Составьте тематическую группу из 6–10 полезных слов. Запишите значение, часть речи, естественное словосочетание и собственное предложение для каждого слова. Разделяйте слова, которые узнаёте, и слова, которые умеете активно использовать.",
    },
    "Grammar": {
        "en": "Describe the target structure by its form, meaning, and communicative purpose. Study two contrasting examples, identify what changes and why, then create three original sentences in different contexts. Note exceptions instead of assuming one rule explains every use.",
        "uz": "Maqsadli grammatik tuzilmani shakli, ma’nosi va muloqotdagi vazifasi orqali tushuntiring. Farqli ikkita misolni o‘rganing, nima va nima sababdan o‘zgarishini aniqlang, so‘ng turli vaziyatlarda uchta yangi gap tuzing. Bitta qoida barcha holatlarni tushuntiradi deb o‘ylamang; istisnolarni ham qayd eting.",
        "ru": "Опишите изучаемую грамматическую конструкцию через форму, значение и коммуникативную функцию. Изучите два контрастных примера, определите, что и почему меняется, затем составьте три собственных предложения в разных ситуациях. Отмечайте исключения и не считайте, что одно правило объясняет все случаи.",
    },
    "Listening": {
        "en": "Choose a short authentic recording at the target level. Listen once for the overall situation, a second time for key facts, and a third time to check details. Only then use a transcript, mark connected speech or unfamiliar expressions, and listen again without reading.",
        "uz": "Maqsadli darajaga mos qisqa tabiiy audio tanlang. Birinchi tinglashda umumiy vaziyatni, ikkinchisida muhim faktlarni, uchinchisida tafsilotlarni aniqlang. Shundan keyingina transkriptni oching, qo‘shilib aytiladigan nutq yoki notanish iboralarni belgilang va matnga qaramasdan qayta tinglang.",
        "ru": "Выберите короткую аутентичную запись подходящего уровня. При первом прослушивании определите общую ситуацию, при втором — ключевые факты, при третьем — детали. Только после этого откройте расшифровку, отметьте связную речь или незнакомые выражения и прослушайте запись ещё раз без текста.",
    },
    "Speaking": {
        "en": "Prepare a short response for a real communication purpose. Note 3–5 key points rather than writing every sentence. Speak or record yourself, then review clarity, pace, pronunciation, and whether your message answers the task. Repeat once after choosing one improvement target.",
        "uz": "Haqiqiy muloqot maqsadi uchun qisqa javob tayyorlang. Har bir gapni yozish o‘rniga 3–5 ta asosiy fikrni belgilang. Gapiring yoki ovozingizni yozib oling, keyin aniqlik, tezlik, talaffuz va javob vazifaga mosligini tekshiring. Bitta yaxshilash maqsadini tanlab, yana bir marta takrorlang.",
        "ru": "Подготовьте короткий ответ для реальной коммуникативной задачи. Запишите 3–5 ключевых пунктов, а не весь текст. Выскажитесь или запишите себя, затем оцените ясность, темп, произношение и соответствие ответа задаче. Выберите одну цель для улучшения и повторите попытку.",
    },
    "Reading": {
        "en": "Preview the title, headings, and text type before reading. Read once for the main idea, then return to locate supporting details. Underline unknown words only when they affect meaning; infer them from context before checking a dictionary. Finish with a two-sentence summary.",
        "uz": "O‘qishdan oldin sarlavha, bo‘lim nomlari va matn turini ko‘zdan kechiring. Birinchi o‘qishda asosiy g‘oyani toping, keyin dalil va tafsilotlarni aniqlash uchun qayting. Notanish so‘zlarni faqat ma’noga ta’sir qilsa belgilang; lug‘atdan oldin kontekstdan taxmin qiling. Ikki gapli xulosa bilan yakunlang.",
        "ru": "Перед чтением просмотрите заголовок, подзаголовки и тип текста. При первом чтении найдите основную мысль, затем вернитесь к тексту за подтверждающими деталями. Отмечайте незнакомые слова, только если они влияют на смысл; сначала попробуйте понять их по контексту. Завершите двумя предложениями-резюме.",
    },
    "Writing": {
        "en": "Define the purpose and reader before drafting. Plan a beginning, a logical sequence of points, and a clear ending. Write a first version without stopping for every small correction. Revise once for meaning and structure, then again for grammar, spelling, and register.",
        "uz": "Matn yozishdan oldin maqsad va o‘quvchini aniqlang. Kirish, fikrlarning mantiqiy ketma-ketligi va aniq yakunni rejalashtiring. Har bir kichik xatoda to‘xtamasdan birinchi variantni yozing. Avval mazmun va tuzilmani, keyin grammatika, imlo va uslubni tekshiring.",
        "ru": "Перед написанием определите цель и читателя. Спланируйте вступление, логичную последовательность мыслей и ясное завершение. Напишите первый вариант, не останавливаясь из-за каждой мелочи. Сначала отредактируйте смысл и структуру, затем грамматику, орфографию и стиль.",
    },
}

PRO_COPY = {
    "ai-no-code": {
        "en": ("Treat the topic as a system: identify the user, input, process, output, and failure case. Distinguish what a model predicts or generates from what fixed automation rules do. Test with representative examples, protect personal data, and keep a human review step wherever an error could materially affect someone.", "A small team receives repeated customer questions. Map the current process, identify which steps are predictable, draft an AI-assisted response flow, and test it against normal, ambiguous, and out-of-scope examples before using it."),
        "uz": ("Mavzuni tizim sifatida ko‘ring: foydalanuvchi, kirish ma’lumoti, jarayon, natija va xato holatini aniqlang. Model taxmin qiladigan yoki yaratadigan natijani qat’iy avtomatlashtirish qoidalaridan farqlang. Vakil misollar bilan sinang, shaxsiy ma’lumotlarni himoya qiling va xato odamga jiddiy ta’sir qilishi mumkin bo‘lgan joyda inson nazoratini saqlang.", "Kichik jamoaga mijozlardan bir xil savollar qayta-qayta keladi. Hozirgi jarayon xaritasini tuzing, takrorlanuvchi bosqichlarni toping, AI yordamidagi javob oqimini loyihalang va uni oddiy, noaniq hamda mavzudan tashqari misollar bilan sinang."),
        "ru": ("Рассматривайте тему как систему: определите пользователя, входные данные, процесс, результат и сценарий сбоя. Отличайте прогноз или генерацию модели от фиксированных правил автоматизации. Проверяйте систему на репрезентативных примерах, защищайте персональные данные и сохраняйте проверку человеком там, где ошибка может существенно повлиять на человека.", "Небольшая команда регулярно получает одинаковые вопросы клиентов. Опишите текущий процесс, найдите предсказуемые шаги, спроектируйте поток ответов с поддержкой ИИ и проверьте его на обычных, неоднозначных и нерелевантных примерах."),
    },
    "sales": {
        "en": ("Apply the topic through customer value and ethical discovery. Separate what the seller knows from what still needs to be asked. Use open questions, listen without interrupting, confirm the customer's meaning, and present only a solution that fits the stated need. Never invent scarcity, results, guarantees, or product capabilities.", "A prospect says that the current process is slow. Ask how the process works today, how often the delay occurs, who is affected, and what has already been tried. Summarize the answer before presenting a relevant next step."),
        "uz": ("Mavzuni mijoz qiymati va axloqiy ehtiyojni aniqlash orqali qo‘llang. Sotuvchi biladigan faktlarni hali so‘ralishi kerak bo‘lgan ma’lumotlardan ajrating. Ochiq savollar bering, gapni bo‘lmasdan tinglang, mijoz fikrini qayta tasdiqlang va faqat aytilgan ehtiyojga mos yechimni taklif qiling. Soxta tanqislik, natija, kafolat yoki mahsulot imkoniyatini o‘ylab topmang.", "Potensial mijoz hozirgi jarayon sekinligini aytadi. Jarayon bugun qanday ishlashi, kechikish qanchalik tez-tez yuz berishi, kimga ta’sir qilishi va avval nimalar sinab ko‘rilganini so‘rang. Keyingi qadamni taklif qilishdan oldin javobni qisqacha umumlashtiring."),
        "ru": ("Применяйте тему через ценность для клиента и этичное выявление потребностей. Отделяйте известные продавцу факты от того, что ещё нужно спросить. Задавайте открытые вопросы, не перебивайте, уточняйте смысл ответа и предлагайте только решение, соответствующее заявленной потребности. Не придумывайте дефицит, результаты, гарантии или возможности продукта.", "Потенциальный клиент говорит, что текущий процесс занимает слишком много времени. Спросите, как процесс устроен сейчас, как часто возникает задержка, кого она затрагивает и что уже пробовали. Кратко перескажите ответ, прежде чем предложить следующий шаг."),
    },
    "first-principles": {
        "en": ("Start by separating observations, sourced claims, assumptions, constraints, and unknowns. Break the problem into parts that can be examined independently. Rebuild a solution from the facts rather than copying a familiar answer. State what evidence would disprove your explanation and run the smallest useful test.", "A service is described as 'too expensive'. Break that statement into price, perceived value, alternatives, customer segment, and usage frequency. Interview several affected users and compare evidence before deciding which part of the problem to solve."),
        "uz": ("Kuzatuvlar, manbaga tayangan da’volar, taxminlar, cheklovlar va noma’lum jihatlarni ajrating. Muammoni alohida tekshirish mumkin bo‘lgan qismlarga bo‘ling. Tanish javobni ko‘chirib olish o‘rniga, faktlardan kelib chiqib yechimni qayta tuzing. Qaysi dalil izohingizni rad etishini yozing va eng kichik foydali sinovni o‘tkazing.", "Xizmat 'juda qimmat' deb ta’riflanadi. Bu fikrni narx, sezilgan qiymat, muqobil yechimlar, mijozlar guruhi va foydalanish chastotasiga ajrating. Qaysi muammoni hal qilishni tanlashdan oldin bir nechta foydalanuvchi bilan suhbatlashing va dalillarni solishtiring."),
        "ru": ("Сначала отделите наблюдения, утверждения с источниками, предположения, ограничения и неизвестные факты. Разбейте проблему на части, которые можно исследовать независимо. Постройте решение заново на основе фактов, а не копируйте привычный ответ. Укажите, какие доказательства опровергли бы ваше объяснение, и проведите минимально полезную проверку.", "Услугу называют «слишком дорогой». Разделите это утверждение на цену, воспринимаемую ценность, альтернативы, сегмент клиентов и частоту использования. Поговорите с несколькими затронутыми пользователями и сравните данные, прежде чем выбирать проблему для решения."),
    },
    "leadership": {
        "en": ("Connect the topic to shared goals, role clarity, communication, and accountability. Make expectations observable: who owns a task, what 'done' means, when progress is reviewed, and how blockers are raised. Invite different perspectives and give feedback about specific behaviour and impact rather than personal traits.", "A project is late and team members disagree about responsibility. Restate the shared outcome, list the remaining work, agree one owner per task, define checkpoints, and ask each person what support or information they need."),
        "uz": ("Mavzuni umumiy maqsad, vazifalarning aniqligi, muloqot va mas’uliyat bilan bog‘lang. Kutilmalarni kuzatish mumkin bo‘lsin: vazifa kimga tegishli, 'tugallandi' nimani anglatadi, jarayon qachon ko‘rib chiqiladi va to‘siqlar qanday bildiriladi. Turli fikrlarni taklif qiling va shaxsiy xususiyatlarni emas, aniq xatti-harakat hamda uning ta’sirini muhokama qiling.", "Loyiha kechikmoqda va jamoa a’zolari mas’uliyat borasida kelisha olmayapti. Umumiy natijani qayta ayting, qolgan ishlarni sanang, har bir vazifaga bitta mas’ul belgilang, nazorat nuqtalarini kelishing va har bir kishidan qanday yordam yoki ma’lumot kerakligini so‘rang."),
        "ru": ("Свяжите тему с общей целью, ясностью ролей, коммуникацией и ответственностью. Сделайте ожидания наблюдаемыми: кто отвечает за задачу, что означает «готово», когда проверяется прогресс и как сообщать о препятствиях. Приглашайте разные точки зрения и обсуждайте конкретное поведение и его влияние, а не личные качества.", "Проект задерживается, а участники команды не согласны по поводу ответственности. Повторно сформулируйте общий результат, перечислите оставшиеся задачи, назначьте одного ответственного за каждую, согласуйте контрольные точки и спросите каждого, какая поддержка или информация ему нужна."),
    },
    "entrepreneurship": {
        "en": ("Translate the topic into a testable business assumption. Specify the customer group, problem, current alternative, frequency, cost, and evidence of willingness to change or pay. Prefer behaviour and past decisions over compliments about an idea. Keep experiments small, record results, and update the business model when evidence disagrees with the original belief.", "A founder believes local tutors need a scheduling tool. Interview tutors about how they currently schedule, what breaks, how often it happens, and what they use instead. Offer a simple prototype only after understanding the workflow, then measure repeated use rather than stated enthusiasm."),
        "uz": ("Mavzuni sinab ko‘rish mumkin bo‘lgan biznes taxminiga aylantiring. Mijozlar guruhi, muammo, hozirgi muqobil yechim, takrorlanish chastotasi, xarajat va o‘zgarish yoki to‘lovga tayyorlik dalilini aniqlang. G‘oya haqidagi maqtovdan ko‘ra, haqiqiy xatti-harakat va avvalgi qarorlarga e’tibor bering. Tajribalarni kichik o‘tkazing, natijalarni yozing va dalillar dastlabki fikrga zid bo‘lsa biznes modelini yangilang.", "Asoschi mahalliy repetitorlarga jadval vositasi kerak deb o‘ylaydi. Repetitorlardan hozir darslarni qanday rejalashtirishi, nimalar buzilishi, bu qanchalik tez-tez sodir bo‘lishi va qanday muqobil vosita ishlatishini so‘rang. Jarayonni tushungandan keyingina sodda prototip taklif qiling va og‘zaki qiziqishdan ko‘ra takroriy foydalanishni o‘lchang."),
        "ru": ("Преобразуйте тему в проверяемое бизнес-предположение. Определите группу клиентов, проблему, текущую альтернативу, частоту, стоимость и признаки готовности изменить поведение или платить. Ставьте прошлые решения и реальные действия выше комплиментов идее. Проводите небольшие эксперименты, записывайте результаты и меняйте бизнес-модель, если данные противоречат исходному убеждению.", "Основатель считает, что местным преподавателям нужен инструмент расписания. Спросите, как они планируют занятия сейчас, что не работает, как часто это происходит и чем они пользуются вместо этого. Предложите простой прототип только после понимания процесса и измеряйте повторное использование, а не только высказанный интерес."),
    },
}


def lang_lesson(skill_en, skill_uz, skill_ru, title_en, title_uz, title_ru, lang_slug, lang_name, framework, framework_level, stage_idx):
    skill_index = ["Vocabulary", "Grammar", "Listening", "Speaking", "Reading", "Writing"].index(skill_en)
    skill = skill_en
    reference = PHRASES[lang_slug]
    contents = {}
    titles = {"en": f"{skill_en}: {title_en}", "uz": f"{skill_uz}: {title_uz}", "ru": f"{skill_ru}: {title_ru}"}
    summaries = {
        "en": f"A practical {framework_level} lesson in {lang_name}: {title_en.lower()}. Learn a repeatable method, study an example, and complete an independent task.",
        "uz": f"{lang_name} tilining {framework_level} bosqichi uchun amaliy dars: {title_uz.lower()}. Takror qo‘llanadigan usulni o‘rganing, misolni tahlil qiling va mustaqil vazifani bajaring.",
        "ru": f"Практический урок по курсу «{lang_name}», уровень {framework_level}: {title_ru.lower()}. Освойте повторяемый метод, разберите пример и выполните самостоятельное задание.",
    }
    for locale in ("en", "uz", "ru"):
        label = LANG_LABELS[locale]
        level_guidance = LEVEL_GUIDANCE[locale][stage_idx]
        if locale == "en":
            skill_body = SKILL_DETAILS[skill][locale]
            example = f"Use this short, natural request in {lang_name}: “{reference}”. Identify the communicative purpose, notice the level of politeness, and practise adapting the wording to a familiar situation. The exact forms and pronunciation should be checked against the linked language institution’s materials."
            practice = f"1. Choose one real-life situation connected to “{title_en.lower()}”.\n2. Collect or create 6–10 examples suitable for {framework_level}.\n3. Sort them by meaning or function.\n4. Use at least three in your own response.\n5. Review your result against the task purpose, accuracy, and clarity.\n\nLevel guidance: {level_guidance}"
            check = "Can you explain the skill without reading the lesson? Can you produce a new example rather than repeat the model? Can you identify one error and correct it? If not, repeat the practice with shorter material before moving on."
            reflection = "Save two examples you want to remember and one question to revisit. Re-test yourself tomorrow without looking at the notes, then use the same skill in a different context."
            objective = f"By the end of this lesson, you will practise {title_en.lower()} in {lang_name} at {framework_level}, explain the method you used, and apply it to a new example."
        elif locale == "uz":
            skill_body = SKILL_DETAILS[skill][locale]
            example = f"{lang_name} tilidagi quyidagi tabiiy iltimosni ko‘rib chiqing: “{reference}”. Uning muloqotdagi maqsadini, muloyimlik darajasini aniqlang va iborani tanish vaziyatga moslashtirib mashq qiling. Aniq grammatik shakl va talaffuzni havoladagi til tashkiloti materiallari bilan tekshiring."
            practice = f"1. “{title_uz.lower()}” bilan bog‘liq haqiqiy vaziyatni tanlang.\n2. {framework_level} darajasiga mos 6–10 ta misol yig‘ing yoki yarating.\n3. Ularni ma’no yoki vazifasiga qarab guruhlang.\n4. Kamida uchtasini o‘z javobingizda ishlating.\n5. Natijani vazifa maqsadi, aniqlik va tushunarlilik bo‘yicha tekshiring.\n\nDaraja bo‘yicha yo‘l-yo‘riq: {level_guidance}"
            check = "Ko‘nikmani darsga qaramasdan tushuntira olasizmi? Namunani takrorlash o‘rniga yangi misol yarata olasizmi? Bitta xatoni aniqlab, tuzata olasizmi? Agar yo‘q bo‘lsa, keyingi mavzuga o‘tishdan oldin qisqaroq material bilan qayta mashq qiling."
            reflection = "Eslab qolmoqchi bo‘lgan ikkita misol va keyinroq qaytadigan bitta savolni saqlang. Ertaga qaydlaringizga qaramasdan o‘zingizni sinang, so‘ng ko‘nikmani boshqa vaziyatda qo‘llang."
            objective = f"Dars yakunida {lang_name} tilida {framework_level} bosqichiga mos “{title_uz.lower()}” mavzusini mashq qilasiz, usulingizni izohlaysiz va uni yangi misolda qo‘llaysiz."
        else:
            skill_body = SKILL_DETAILS[skill][locale]
            example = f"Рассмотрите естественную просьбу на языке «{lang_name}»: «{reference}». Определите коммуникативную цель и степень вежливости, затем потренируйтесь адаптировать формулировку к знакомой ситуации. Точные формы и произношение сверяйте с материалами языковой организации по ссылке."
            practice = f"1. Выберите реальную ситуацию, связанную с темой «{title_ru.lower()}».\n2. Подберите или создайте 6–10 примеров уровня {framework_level}.\n3. Сгруппируйте их по значению или функции.\n4. Используйте как минимум три примера в собственном ответе.\n5. Оцените результат по цели задания, точности и ясности.\n\nОриентир уровня: {level_guidance}"
            check = "Можете ли вы объяснить навык без текста урока? Можете ли создать новый пример, а не только повторить образец? Можете ли найти и исправить одну ошибку? Если нет, повторите практику на более коротком материале перед переходом дальше."
            reflection = "Сохраните два примера для запоминания и один вопрос, к которому стоит вернуться. Завтра проверьте себя без заметок, а затем примените тот же навык в другой ситуации."
            objective = f"К концу урока вы потренируете тему «{title_ru.lower()}» на языке «{lang_name}» на уровне {framework_level}, объясните использованный метод и примените его к новому примеру."
        contents[locale] = (
            f"{label['objective']}\n{objective}\n\n"
            f"{label['idea']}\n{skill_body}\n\n"
            f"{label['example']}\n{example}\n\n"
            f"{label['practice']}\n{practice}\n\n"
            f"{label['check']}\n{check}\n\n"
            f"{label['reflect']}\n{reflection}"
        )
    return titles, summaries, contents


def professional_lesson(slug, title_en, title_uz, title_ru, stage, stage_idx):
    titles = {"en": title_en, "uz": title_uz, "ru": title_ru}
    summaries = {
        "en": f"A practical level {stage_idx} lesson on {title_en.lower()}. Learn the core model, work through a scenario, and complete an applied task.",
        "uz": f"{stage_idx}-bosqich uchun “{title_uz.lower()}” mavzusidagi amaliy dars. Asosiy modelni o‘rganing, vaziyatni tahlil qiling va amaliy vazifani bajaring.",
        "ru": f"Практический урок {stage_idx}-го уровня по теме «{title_ru.lower()}». Изучите основную модель, разберите ситуацию и выполните практическое задание.",
    }
    contents = {}
    for locale in ("en", "uz", "ru"):
        label = LANG_LABELS[locale]
        explanation, example = PRO_COPY[slug][locale]
        if locale == "en":
            objective = f"By the end of this lesson, you will be able to explain {title_en.lower()}, apply it to a realistic situation, and identify evidence that would show whether your approach worked."
            practice = f"1. Describe a situation where “{title_en.lower()}” matters.\n2. Write down the facts you know and the information you still need.\n3. Apply the method from this lesson.\n4. State the risks, limits, and next action.\n5. Define one observable measure of success.\n\nLevel focus: {stage[0]}. Increase the complexity of the case, independence, and quality of evidence as you progress through the six stages."
            check = "Can you explain the concept in plain language? Can you use it in a new case? Have you separated evidence from assumptions? Can you name a limitation and a sensible next step?"
            reflect = "Write one principle you will use again, one assumption you need to test, and one action you can take. Review the result after the action rather than judging only by intention."
        elif locale == "uz":
            objective = f"Dars yakunida “{title_uz.lower()}” mavzusini tushuntira olasiz, uni real vaziyatga qo‘llaysiz va yondashuvingiz ishlaganini ko‘rsatadigan dalilni aniqlaysiz."
            practice = f"1. “{title_uz.lower()}” muhim bo‘lgan vaziyatni tasvirlang.\n2. Ma’lum faktlar va hali kerak bo‘lgan ma’lumotlarni yozing.\n3. Ushbu darsdagi usulni qo‘llang.\n4. Xatarlar, cheklovlar va keyingi harakatni belgilang.\n5. Muvaffaqiyatni ko‘rsatadigan bitta kuzatiladigan mezonni tanlang.\n\nBosqichga e’tibor: {stage[1]}. Olti bosqich davomida vaziyat murakkabligini, mustaqillikni va dalillar sifatini bosqichma-bosqich oshiring."
            check = "Tushunchani sodda tilda tushuntira olasizmi? Uni yangi vaziyatda ishlata olasizmi? Dalilni taxmindan ajratdingizmi? Cheklov va oqilona keyingi qadamni ayta olasizmi?"
            reflect = "Qayta ishlatadigan bitta tamoyil, tekshirishingiz kerak bo‘lgan bitta taxmin va bajarishingiz mumkin bo‘lgan bitta harakatni yozing. Natijani niyatga qarab emas, amaldan keyin baholang."
        else:
            objective = f"К концу урока вы сможете объяснить тему «{title_ru.lower()}», применить её к реалистичной ситуации и определить доказательства эффективности выбранного подхода."
            practice = f"1. Опишите ситуацию, в которой важна тема «{title_ru.lower()}».\n2. Запишите известные факты и недостающую информацию.\n3. Примените метод из урока.\n4. Определите риски, ограничения и следующий шаг.\n5. Выберите один наблюдаемый показатель успеха.\n\nФокус уровня: {stage[2]}. По мере прохождения шести этапов повышайте сложность кейса, самостоятельность и качество доказательств."
            check = "Можете ли вы объяснить концепцию простыми словами? Можете ли применить её в новом кейсе? Отделили ли вы доказательства от предположений? Можете ли назвать ограничение и разумный следующий шаг?"
            reflect = "Запишите один принцип для повторного использования, одно предположение для проверки и одно конкретное действие. Оцените результат после действия, а не только по намерениям."
        contents[locale] = (
            f"{label['objective']}\n{objective}\n\n"
            f"{label['idea']}\n{explanation}\n\n"
            f"{label['example']}\n{example}\n\n"
            f"{label['practice']}\n{practice}\n\n"
            f"{label['check']}\n{check}\n\n"
            f"{label['reflect']}\n{reflect}"
        )
    return titles, summaries, contents


sql = ["""-- WIDER: publish the complete 1,368-lesson multilingual library.
-- Original WIDER explanations are published; external references are visibly marked pending human review.
-- This migration intentionally does NOT assert source verification or external accreditation.

do $$
declare c record;
begin
  -- Remove the original all-or-nothing verified-source publication check.
  for c in
    select conname from pg_constraint
    where conrelid = 'public.lessons'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%source_status%'
      and pg_get_constraintdef(oid) ilike '%source_verified_at%'
  loop
    execute format('alter table public.lessons drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.lessons drop constraint if exists lessons_published_requires_https_reference;
alter table public.lessons add constraint lessons_published_requires_https_reference
  check (not published or source_url ~ '^https://');

alter table public.lessons drop constraint if exists lessons_content_status_check;
alter table public.lessons add constraint lessons_content_status_check
  check (content_status in ('outline','draft','in_review','approved','published_review_needed'));

-- The editor may publish original WIDER explanations while clearly retaining
-- a pending external-reference review status. Authenticated writes still require admin.
create or replace function public.guard_lesson_publication()
returns trigger language plpgsql set search_path = public as $$
declare locale_code text; body text;
begin
  if new.published then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Administrator access required to publish lessons';
    end if;
    if coalesce(btrim(new.source_name),'') = '' or coalesce(new.source_url,'') !~ '^https://[^[:space:]]+$' then
      raise exception 'A published lesson requires a named HTTPS further-study reference';
    end if;
    foreach locale_code in array array['en','uz','ru'] loop
      body := coalesce(new.content ->> locale_code,'');
      if char_length(btrim(body)) < 600 then raise exception 'The % lesson text is too short to publish', locale_code; end if;
      if body ~* '(EDITORIAL STATUS|TAHRIR HOLATI|РЕДАКЦИОННЫЙ СТАТУС)' then raise exception 'Remove editorial placeholder text from the % lesson', locale_code; end if;
      if coalesce(btrim(new.title ->> locale_code),'') = '' or coalesce(btrim(new.summary ->> locale_code),'') = '' then
        raise exception 'Title and summary are required in all three languages';
      end if;
    end loop;
    if new.source_status = 'verified' and new.source_verified_at is not null then
      new.content_status := 'approved';
    else
      new.source_status := 'needs_review';
      new.source_verified_at := null;
      new.content_status := 'published_review_needed';
    end if;
  end if;
  return new;
end; $$;

"""]

count = 0
# Update the 42 language courses and their 1,008 lessons.
for slug, enname, uzname, runame, code, framework, framework_levels in langs:
    source_name, source_url = SOURCES[slug]
    for level_idx, (framework_level, stage) in enumerate(zip(framework_levels, stages), 1):
        course_id = stable_uuid(f'wider-curriculum-course-{slug}-{level_idx}')
        descriptions = {
            "en": f"A published 24-lesson {framework} {framework_level} pathway for {enname}. Includes vocabulary, grammar, listening, speaking, reading, and writing practice. Explanations are available in English, Uzbek, and Russian.",
            "uz": f"{uzname} uchun {framework} {framework_level} darajasidagi 24 ta nashr qilingan dars. Lug‘at, grammatika, tinglash, gapirish, o‘qish va yozish mashqlari mavjud. Izohlar o‘zbek, ingliz va rus tillarida beriladi.",
            "ru": f"Опубликованная траектория из 24 уроков {framework} {framework_level} для курса «{runame}». Включает лексику, грамматику, аудирование, говорение, чтение и письмо. Объяснения доступны на английском, узбекском и русском языках.",
        }
        sql.append(f"update public.courses set description={j(descriptions)}, published=true, target_lesson_count=24 where id='{course_id}'::uuid;")
        lesson_no = 0
        for skill_en, skill_uz, skill_ru, topics in language_topics:
            for title_en, title_uz, title_ru in topics:
                lesson_no += 1
                lesson_id = stable_uuid(f'wider-curriculum-lesson-{course_id}-{lesson_no}')
                titles, summaries, contents = lang_lesson(skill_en, skill_uz, skill_ru, title_en, title_uz, title_ru, slug, enname, framework, framework_level, level_idx-1)
                minutes = 15 + (level_idx * 2) + (lesson_no % 4)
                sql.append(
                    "insert into public.lessons(id,course_id,lesson_number,title,summary,content,estimated_minutes,source_name,source_url,source_status,source_verified_at,published,content_status) values "
                    f"('{lesson_id}'::uuid,'{course_id}'::uuid,{lesson_no},{j(titles)},{j(summaries)},{j(contents)},{minutes},{q(source_name)},{q(source_url)},'needs_review',null,true,'published_review_needed') "
                    "on conflict(id) do update set title=excluded.title, summary=excluded.summary, content=excluded.content, estimated_minutes=excluded.estimated_minutes, source_name=excluded.source_name, source_url=excluded.source_url, source_status='needs_review', source_verified_at=null, published=true, content_status='published_review_needed', updated_at=now();"
                )
                count += 1

# Update the five professional departments: 30 courses and 360 lessons.
for slug, info in professional.items():
    source_name, source_url = PRO_SOURCES[slug]
    dept_names = info["name"]
    for level_idx, stage in enumerate(info["stages"], 1):
        course_id = stable_uuid(f'wider-curriculum-course-{slug}-{level_idx}')
        descriptions = {
            "en": f"A published 12-lesson {stage[0]} course with original explanations, worked scenarios, exercises, reflection, and a practical assignment. Available in English, Uzbek, and Russian.",
            "uz": f"{stage[1]} bo‘yicha 12 ta nashr qilingan dars: original izohlar, vaziyatli misollar, mashqlar, mulohaza va amaliy topshiriq. O‘zbek, ingliz va rus tillarida mavjud.",
            "ru": f"Опубликованный курс из 12 уроков «{stage[2]}»: авторские объяснения, разобранные ситуации, упражнения, рефлексия и практическое задание. Доступен на английском, узбекском и русском языках.",
        }
        sql.append(f"update public.courses set description={j(descriptions)}, published=true, target_lesson_count=12 where id='{course_id}'::uuid;")
        for lesson_no, (title_en, title_uz, title_ru) in enumerate(info["topics"], 1):
            lesson_id = stable_uuid(f'wider-curriculum-lesson-{course_id}-{lesson_no}')
            titles, summaries, contents = professional_lesson(slug, title_en, title_uz, title_ru, stage, level_idx)
            minutes = 18 + (level_idx * 2) + (lesson_no % 5)
            sql.append(
                "insert into public.lessons(id,course_id,lesson_number,title,summary,content,estimated_minutes,source_name,source_url,source_status,source_verified_at,published,content_status) values "
                f"('{lesson_id}'::uuid,'{course_id}'::uuid,{lesson_no},{j(titles)},{j(summaries)},{j(contents)},{minutes},{q(source_name)},{q(source_url)},'needs_review',null,true,'published_review_needed') "
                "on conflict(id) do update set title=excluded.title, summary=excluded.summary, content=excluded.content, estimated_minutes=excluded.estimated_minutes, source_name=excluded.source_name, source_url=excluded.source_url, source_status='needs_review', source_verified_at=null, published=true, content_status='published_review_needed', updated_at=now();"
            )
            count += 1

sql.append("""
-- Guardrails: every published curriculum record must have all three explanation versions.
do $$
declare n integer;
begin
  select count(*) into n from public.lessons l
  join public.courses c on c.id=l.course_id
  where c.target_lesson_count > 0 and l.published = true
    and (not (l.title ? 'en' and l.title ? 'uz' and l.title ? 'ru')
      or not (l.summary ? 'en' and l.summary ? 'uz' and l.summary ? 'ru')
      or not (l.content ? 'en' and l.content ? 'uz' and l.content ? 'ru')
      or coalesce(length(l.content->>'en'),0) < 600
      or coalesce(length(l.content->>'uz'),0) < 600
      or coalesce(length(l.content->>'ru'),0) < 600);
  if n > 0 then raise exception 'WIDER publication validation failed: % lessons are missing full multilingual content', n; end if;
  select count(*) into n from public.lessons l
  join public.courses c on c.id=l.course_id
  where c.target_lesson_count > 0 and l.published=true;
  if n <> 1368 then raise exception 'WIDER publication validation failed: expected 1368 published lessons, found %', n; end if;
end $$;

create index if not exists lessons_published_review_idx on public.lessons(published, content_status);
""")

out = ROOT / "supabase" / "migrations" / "202611290007_publish_complete_curriculum.sql"
out.write_text("\n".join(sql), encoding="utf-8")
print(f"Wrote {out} with {count} upserted multilingual lessons ({out.stat().st_size:,} bytes)")
if count != 1368:
    raise SystemExit(f"Expected 1,368 lessons, got {count}")
