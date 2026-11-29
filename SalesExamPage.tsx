import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Award, CheckCircle2, ChevronLeft, ChevronRight, Clock3, LoaderCircle, LockKeyhole, Send, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpenAuth } from '../components/SiteLayout';
import { supabase } from '../lib/supabase';
import examData from '../lib/salesExamData.json';
import type { Locale } from '../lib/i18n';

type Localized = Record<Locale, string>;
type Question = { id: string; question_number: number; prompt: Localized; options: Record<Locale, string[]> };
type Result = { attempt_id: string; correct_answers: number; total_questions: number; passed: boolean; certificate_id?: string | null };

const copy: Record<Locale, Record<string, string>> = {
  en: { eyebrow:'SALES ACADEMY · FINAL ASSESSMENT', title:'Professional Sales Examination', lead:'40 questions covering customer discovery, communication, prospecting, value, objections, negotiation, follow-up, CRM, and ethical selling.', threshold:'Pass mark: 30 / 40 (75%)', submit:'Submit examination', submitting:'Scoring securely…', unanswered:'Answer all 40 questions before submitting.', signIn:'Sign in to take the examination.', unavailable:'The exam service is not configured. Connect Supabase and run all migrations first.', success:'You passed the WIDER Sales Program assessment.', fail:'You did not reach the 30/40 pass mark. Review the curriculum and try again.', cert:'View your certificate', back:'Back to courses', question:'Question', of:'of', answered:'answered', previous:'Previous', next:'Next', finish:'Review answers', result:'Your result', score:'Correct answers', statusPass:'PASSED', statusFail:'NOT PASSED', source:'This examination is scored on the server. The answer key is never sent to the browser.', loadError:'Could not load the Sales examination. Make sure migrations 002 and 003 were applied.' },
  uz: { eyebrow:'SAVDO AKADEMIYASI · YAKUNIY BAHOLASH', title:'Professional savdo imtihoni', lead:'Mijoz ehtiyojini aniqlash, muloqot, mijoz izlash, qiymat, e’tirozlar, muzokara, qayta aloqa, CRM va axloqiy savdo bo‘yicha 40 ta savol.', threshold:'O‘tish bali: 30 / 40 (75%)', submit:'Imtihonni topshirish', submitting:'Xavfsiz tekshirilmoqda…', unanswered:'Yuborishdan oldin 40 ta savolning barchasiga javob bering.', signIn:'Imtihon topshirish uchun tizimga kiring.', unavailable:'Imtihon xizmati sozlanmagan. Avval Supabase ulang va barcha migratsiyalarni ishga tushiring.', success:'WIDER Savdo dasturi baholashidan muvaffaqiyatli o‘tdingiz.', fail:'Siz 30/40 o‘tish baliga erishmadingiz. O‘quv materiallarini takrorlab, yana urinib ko‘ring.', cert:'Sertifikatingizni ko‘rish', back:'Kurslarga qaytish', question:'Savol', of:'dan', answered:'javob berildi', previous:'Oldingi', next:'Keyingi', finish:'Javoblarni tekshirish', result:'Natijangiz', score:'To‘g‘ri javoblar', statusPass:'O‘TDI', statusFail:'O‘TMADI', source:'Imtihon serverda baholanadi. To‘g‘ri javoblar kaliti brauzerga yuborilmaydi.', loadError:'Savdo imtihonini yuklab bo‘lmadi. 002 va 003 migratsiyalari qo‘llanganini tekshiring.' },
  ru: { eyebrow:'АКАДЕМИЯ ПРОДАЖ · ИТОГОВАЯ ОЦЕНКА', title:'Экзамен по профессиональным продажам', lead:'40 вопросов о выявлении потребностей, коммуникации, поиске клиентов, ценности, возражениях, переговорах, последующих контактах, CRM и этичных продажах.', threshold:'Проходной балл: 30 / 40 (75%)', submit:'Отправить экзамен', submitting:'Безопасная проверка…', unanswered:'Перед отправкой ответьте на все 40 вопросов.', signIn:'Войдите, чтобы пройти экзамен.', unavailable:'Сервис экзамена не настроен. Сначала подключите Supabase и примените все миграции.', success:'Вы успешно прошли оценивание программы продаж WIDER.', fail:'Вы не набрали проходные 30/40. Повторите материал и попробуйте ещё раз.', cert:'Посмотреть сертификат', back:'Назад к курсам', question:'Вопрос', of:'из', answered:'отвечено', previous:'Назад', next:'Далее', finish:'Проверить ответы', result:'Ваш результат', score:'Правильные ответы', statusPass:'СДАНО', statusFail:'НЕ СДАНО', source:'Экзамен проверяется на сервере. Ключ ответов не передаётся в браузер.', loadError:'Не удалось загрузить экзамен. Проверьте применение миграций 002 и 003.' },
};

const fallbackQuestions = examData as Question[];

export function SalesExamPage() {
  const { profile, explanationLanguage, interfaceLanguage } = useAuth();
  const openAuth = useOpenAuth();
  const text = copy[interfaceLanguage];
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) {
        if (active) { setQuestions(fallbackQuestions); setBusy(false); }
        return;
      }
      const { data, error: loadError } = await supabase.from('exam_questions')
        .select('id,question_number,prompt,options,active')
        .eq('exam_slug', 'sales-foundations').eq('active', true).order('question_number');
      if (!active) return;
      if (loadError || !data || data.length !== 40) setError(text.loadError);
      else setQuestions(data as Question[]);
      setBusy(false);
    };
    void load();
    return () => { active = false; };
  }, [text.loadError]);

  const current = questions[index];
  const answered = useMemo(() => Object.keys(answers).length, [answers]);
  const selectAnswer = (choice: number) => {
    if (current) setAnswers((prev) => ({ ...prev, [current.id]: choice }));
  };

  const submit = async () => {
    setError('');
    if (!profile) { setError(text.signIn); return; }
    if (questions.length !== 40 || answered !== 40) { setError(text.unanswered); return; }
    if (!supabase) { setError(text.unavailable); return; }
    setSubmitting(true);
    try {
      const { data, error: submitError } = await supabase.rpc('submit_sales_exam', {
        p_answers: answers,
        p_language: explanationLanguage,
      });
      if (submitError) throw submitError;
      setResult(data as Result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : text.loadError);
    } finally {
      setSubmitting(false);
    }
  };

  if (busy) return <div className="container page-container"><div className="exam-state"><LoaderCircle className="spin" /><p>Loading examination…</p></div></div>;
  if (result) return <div className="container page-container exam-page"><div className="exam-result-card"><div className={`exam-result-icon ${result.passed ? 'passed' : 'failed'}`}>{result.passed ? <Award size={34} /> : <AlertCircle size={34} />}</div><div className="eyebrow">{text.result.toUpperCase()}</div><h1>{result.passed ? text.statusPass : text.statusFail}</h1><div className="exam-score"><strong>{result.correct_answers}/40</strong><span>{Math.round(result.correct_answers / 40 * 100)}%</span></div><p>{result.passed ? text.success : text.fail}</p>{result.certificate_id && <Link className="button button-primary" to={`/certificate/${result.certificate_id}`}>{text.cert} <ArrowRight size={16} /></Link>}<Link className="inline-link" to="/certificates">{text.back}</Link></div></div>;

  return <div className="container page-container exam-page">
    <Link to="/departments/sales" className="back-link"><ArrowLeft size={15} /> {text.back}</Link>
    <div className="page-heading"><div className="eyebrow">{text.eyebrow}</div><h1>{text.title}</h1><p>{text.lead}</p><div className="exam-threshold"><ShieldCheck size={16} /> {text.threshold}</div></div>
    {!profile && <div className="inline-alert alert-info"><LockKeyhole size={16} /> {text.signIn} <button className="text-button" type="button" onClick={openAuth}>Sign in</button></div>}
    {!supabase && <div className="inline-alert alert-info"><AlertCircle size={16} /> {text.unavailable}</div>}
    {error && <div className="inline-alert alert-error"><AlertCircle size={16} /> {error}</div>}
    {questions.length === 40 && <>
      <div className="exam-progress-head"><span>{text.question} {index + 1} {text.of} 40</span><span>{answered}/40 {text.answered}</span></div>
      <div className="progress-track exam-progress-track"><span style={{ width: `${answered / 40 * 100}%` }} /></div>
      <div className="exam-question-card">
        <div className="exam-question-top"><span className="level-tag">{String(current.question_number).padStart(2, '0')} / 40</span><span className="muted"><Clock3 size={14} /> 40 questions</span></div>
        <h2>{current.prompt[explanationLanguage]}</h2>
        <div className="exam-options">{current.options[explanationLanguage].map((option, choice) => <button key={choice} type="button" onClick={() => selectAnswer(choice)} className={`exam-option ${answers[current.id] === choice ? 'selected' : ''}`}><span className="exam-option-letter">{String.fromCharCode(65 + choice)}</span><span>{option}</span>{answers[current.id] === choice && <CheckCircle2 size={18} />}</button>)}</div>
        <div className="exam-question-footer"><button type="button" className="button button-secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}><ChevronLeft size={15} /> {text.previous}</button><span className="muted small-text">{index + 1} / 40</span>{index < 39 ? <button type="button" className="button button-primary" onClick={() => setIndex((i) => Math.min(39, i + 1))}>{text.next} <ChevronRight size={15} /></button> : <button type="button" className="button button-primary" onClick={() => { const firstMissing = questions.findIndex((q) => answers[q.id] === undefined); if (firstMissing >= 0) setIndex(firstMissing); else void submit(); }}>{text.finish} <ArrowRight size={15} /></button>}</div>
      </div>
      <div className="exam-question-jump"><div className="eyebrow">Answer overview</div><div className="exam-number-grid">{questions.map((q, i) => <button key={q.id} type="button" onClick={() => setIndex(i)} className={`${index === i ? 'current' : ''} ${answers[q.id] !== undefined ? 'answered' : ''}`} aria-label={`Question ${i + 1}`}>{i + 1}</button>)}</div></div>
      <div className="exam-submit-row"><span className="muted small-text"><LockKeyhole size={14} /> {text.source}</span><button type="button" onClick={() => void submit()} disabled={submitting || !profile || answered !== 40 || !supabase} className="button button-primary">{submitting ? text.submitting : text.submit} <Send size={15} /></button></div>
    </>}
  </div>;
}
