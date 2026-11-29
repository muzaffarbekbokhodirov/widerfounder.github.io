import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, Award, Ban, BookOpen, Check, CheckCircle2, ChevronRight, FilePlus2, MessageSquare, RefreshCw, ShieldAlert, Users, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { t } from '../lib/i18n';
import { supabase } from '../lib/supabase';
import type { Course, Department, Lesson, LocalizedText } from '../lib/types';
import type { Locale } from '../lib/i18n';

interface AdminUser { id: string; full_name: string; role: string; plan: string; plan_expires_at: string | null; account_suspended: boolean; created_at: string; }
interface PremiumRequest { id: string; user_id: string; email: string; plan: 'monthly' | 'yearly'; message: string | null; status: string; activated_at: string | null; created_at: string; }
interface FeedbackItem { id: string; rating: number; category: string; message: string; status: string; created_at: string; }
interface AdminCertificate { id: string; user_id: string | null; learner_name: string; program_title: string; score: number | null; issued_at: string; valid: boolean; }

const adminText: Record<Locale, Record<string, string>> = {
  en: {
    overview:'Overview', learner:'Learner', role:'Role', plan:'Plan', access:'Access', active:'Active', suspended:'Suspended', until:'Until', you:'You', restore:'Restore', suspend:'Suspend', noUsers:'No user records yet.', loaded:'loaded', lessonCompletions:'Lesson completions', examAttempts:'Exam attempts', sourceReminder:'Keep the original source URL, language versions, and editorial approval evidence for every published lesson.',
    requestsCount:'requests', activated:'Activated', confirmPayment:'Confirm payment & activate', noRequests:'No Premium requests yet.', markReviewed:'Mark reviewed', approvePublic:'Approve for publication', archive:'Archive', noFeedback:'No feedback yet.', issuedCertificates:'Issued certificates', records:'records', score:'Score', issued:'Issued', status:'Status', valid:'Valid', revoked:'Revoked', revoke:'Revoke', noCertificates:'No certificates have been issued.',
    manageCourses:'Manage course pathways', course:'Course', newCourse:'Create a new course', chooseCourse:'Choose a course to edit', department:'Department', courseTitle:'Course title', courseDescription:'Course description', levelName:'Level / framework', targetLessons:'Lesson target count', saveCourse:'Save course', courseSaved:'Course saved.', courseRequired:'Complete all three course titles and descriptions.',
    curriculumReview:'Curriculum and source review', unpublishedOutlines:'published lessons pending source or editorial review · showing up to 100 filtered matches', searchLessonCourse:'Search lesson or course', searchTitle:'Search by title…', noMatchingDrafts:'No matching lessons.', titleLanguages:'Lesson title — EN / UZ / RU', summaryLanguages:'Summary — EN / UZ / RU', contentLanguages:'Full lesson content — EN / UZ / RU', sourceName:'Suggested learning reference', sourceUrl:'Reference URL (HTTPS)', approval:'I have reviewed the reference, usage rights, lesson accuracy, and all three language versions and approve their editorial status.', saving:'Saving…', verifyPublish:'Approve reference & lesson review', saveChanges:'Save review changes', saveDraft:'Save as draft', selectOutline:'Select a lesson to review', selectOutlineHelp:'Review lesson accuracy, source alignment and usage terms, plus the completeness and quality of all three language versions.',
    courseCreated:'Course created.', createCourse:'Create course', lessonTitle:'Lesson title', shortSummary:'Short summary', fullExplanation:'Full lesson explanation', addNewCourse:'New course pathway', keepOriginal:'Publish original explanations; do not copy protected course materials.',
  },
  uz: {
    overview:'Umumiy ko‘rinish', learner:'O‘quvchi', role:'Rol', plan:'Tarif', access:'Kirish holati', active:'Faol', suspended:'To‘xtatilgan', until:'Muddat', you:'Siz', restore:'Tiklash', suspend:'To‘xtatish', noUsers:'Hozircha foydalanuvchi yo‘q.', loaded:'yuklandi', lessonCompletions:'Tugallangan darslar', examAttempts:'Imtihon urinishlari', sourceReminder:'Har bir nashr qilingan dars uchun asl manba havolasi, til versiyalari va tahririy tasdiq dalillarini saqlang.',
    requestsCount:'so‘rov', activated:'Faollashtirilgan', confirmPayment:'To‘lovni tasdiqlash va Premiumni yoqish', noRequests:'Hozircha Premium so‘rovlari yo‘q.', markReviewed:'Ko‘rib chiqildi deb belgilash', approvePublic:'Nashrga tasdiqlash', archive:'Arxivlash', noFeedback:'Hozircha fikrlar yo‘q.', issuedCertificates:'Berilgan sertifikatlar', records:'yozuv', score:'Natija', issued:'Berilgan sana', status:'Holat', valid:'Haqiqiy', revoked:'Bekor qilingan', revoke:'Bekor qilish', noCertificates:'Hali sertifikat berilmagan.',
    manageCourses:'Kurs yo‘nalishlarini boshqarish', course:'Kurs', newCourse:'Yangi kurs yaratish', chooseCourse:'Tahrirlash uchun kurs tanlang', department:'Yo‘nalish', courseTitle:'Kurs nomi', courseDescription:'Kurs tavsifi', levelName:'Daraja / tizim', targetLessons:'Darslar soni', saveCourse:'Kursni saqlash', courseSaved:'Kurs saqlandi.', courseRequired:'Kurs nomi va tavsifining uchala til versiyasini to‘ldiring.',
    curriculumReview:'O‘quv dasturi va manbalarni ko‘rib chiqish', unpublishedOutlines:'manba yoki tahririy tekshiruv navbatidagi nashr qilingan darslar · 100 tagacha natija', searchLessonCourse:'Dars yoki kursni qidirish', searchTitle:'Sarlavha bo‘yicha qidirish…', noMatchingDrafts:'Mos dars topilmadi.', titleLanguages:'Dars nomi — EN / UZ / RU', summaryLanguages:'Qisqa mazmun — EN / UZ / RU', contentLanguages:'To‘liq dars mazmuni — EN / UZ / RU', sourceName:'Tavsiya etilgan o‘quv manbasi', sourceUrl:'Manba havolasi (HTTPS)', approval:'Manba, foydalanish huquqlari, dars aniqligi va uchala til versiyasini tekshirdim hamda tahririy holatini tasdiqlayman.', saving:'Saqlanmoqda…', verifyPublish:'Manba va dars tekshiruvini tasdiqlash', saveChanges:'Tekshiruv o‘zgarishlarini saqlash', saveDraft:'Qoralama sifatida saqlash', selectOutline:'Tekshirish uchun dars tanlang', selectOutlineHelp:'Dars aniqligi, manbaning mavzuga mosligi va foydalanish shartlarini, shuningdek uchala til versiyasining to‘liqligi va sifatini tekshiring.',
    courseCreated:'Kurs yaratildi.', createCourse:'Kurs yaratish', lessonTitle:'Dars nomi', shortSummary:'Qisqa mazmun', fullExplanation:'Darsning to‘liq izohi', addNewCourse:'Yangi kurs yo‘nalishi', keepOriginal:'Mualliflik izohlarini nashr qiling; mualliflik huquqi bilan himoyalangan kurs materiallarini ko‘chirmang.',
  },
  ru: {
    overview:'Обзор', learner:'Учащийся', role:'Роль', plan:'План', access:'Доступ', active:'Активен', suspended:'Приостановлен', until:'До', you:'Вы', restore:'Восстановить', suspend:'Приостановить', noUsers:'Пока нет пользователей.', loaded:'загружено', lessonCompletions:'Завершённые уроки', examAttempts:'Попытки экзамена', sourceReminder:'Для каждого опубликованного урока сохраняйте ссылку на первоисточник, языковые версии и подтверждение редакционной проверки.',
    requestsCount:'запросов', activated:'Активирован', confirmPayment:'Подтвердить оплату и включить Premium', noRequests:'Запросов Premium пока нет.', markReviewed:'Отметить проверенным', approvePublic:'Одобрить публикацию', archive:'В архив', noFeedback:'Отзывов пока нет.', issuedCertificates:'Выданные сертификаты', records:'записей', score:'Результат', issued:'Выдан', status:'Статус', valid:'Действителен', revoked:'Отозван', revoke:'Отозвать', noCertificates:'Сертификаты ещё не выдавались.',
    manageCourses:'Управление учебными траекториями', course:'Курс', newCourse:'Создать новый курс', chooseCourse:'Выберите курс для редактирования', department:'Направление', courseTitle:'Название курса', courseDescription:'Описание курса', levelName:'Уровень / система', targetLessons:'Количество уроков', saveCourse:'Сохранить курс', courseSaved:'Курс сохранён.', courseRequired:'Заполните названия и описания курса на всех трёх языках.',
    curriculumReview:'Проверка учебной программы и источников', unpublishedOutlines:'опубликованных уроков, ожидающих проверки источников или редакционной проверки · до 100 результатов', searchLessonCourse:'Поиск урока или курса', searchTitle:'Поиск по названию…', noMatchingDrafts:'Подходящие уроки не найдены.', titleLanguages:'Название урока — EN / UZ / RU', summaryLanguages:'Краткое описание — EN / UZ / RU', contentLanguages:'Полный материал урока — EN / UZ / RU', sourceName:'Рекомендуемый учебный ресурс', sourceUrl:'Ссылка на ресурс (HTTPS)', approval:'Я проверил(а) ресурс, условия использования, точность урока и все три языковые версии и подтверждаю редакционный статус.', saving:'Сохранение…', verifyPublish:'Подтвердить проверку ресурса и урока', saveChanges:'Сохранить изменения проверки', saveDraft:'Сохранить черновик', selectOutline:'Выберите урок для проверки', selectOutlineHelp:'Проверьте точность урока, соответствие источника теме и условия использования, а также полноту и качество всех трёх языковых версий.',
    courseCreated:'Курс создан.', createCourse:'Создать курс', lessonTitle:'Название урока', shortSummary:'Краткое описание', fullExplanation:'Полное объяснение урока', addNewCourse:'Новая учебная траектория', keepOriginal:'Публикуйте авторские объяснения; не копируйте материалы курсов, защищённые авторским правом.',
  }
};
const a = (locale: Locale, key: string) => adminText[locale][key] ?? adminText.en[key] ?? key;

export function AdminPage() {
  const { profile, interfaceLanguage } = useAuth();
  const { departments, courses, lessons, refresh } = useLearning();
  const [tab, setTab] = useState<'overview' | 'users' | 'requests' | 'feedback' | 'content' | 'certificates'>('overview');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [requests, setRequests] = useState<PremiumRequest[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [certificates, setCertificates] = useState<AdminCertificate[]>([]);
  const [lessonCount, setLessonCount] = useState(0);
  const [completionCount, setCompletionCount] = useState(0);
  const [examCount, setExamCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const tx = (key: string) => t(interfaceLanguage, key);
  const ax = (key: string) => a(interfaceLanguage, key);

  const loadAdminData = async () => {
    if (!supabase || profile?.role !== 'admin') return;
    setBusy(true); setError('');
    const [userRes, requestRes, feedbackRes, lessonRes, certRes, progressRes, examRes] = await Promise.all([
      supabase.from('profiles').select('id,full_name,role,plan,plan_expires_at,account_suspended,created_at').order('created_at', { ascending: false }).limit(500),
      supabase.from('premium_requests').select('id,user_id,email,plan,message,status,activated_at,created_at').order('created_at', { ascending: false }).limit(250),
      supabase.from('feedback').select('id,rating,category,message,status,created_at').order('created_at', { ascending: false }).limit(250),
      supabase.from('lessons').select('id', { count: 'exact', head: true }),
      supabase.from('certificates').select('id,user_id,learner_name,program_title,score,issued_at,valid').order('issued_at', { ascending: false }).limit(250),
      supabase.from('lesson_progress').select('id', { count: 'exact', head: true }).eq('completed', true),
      supabase.from('exam_attempts').select('id', { count: 'exact', head: true }),
    ]);
    const firstError = userRes.error || requestRes.error || feedbackRes.error || lessonRes.error || certRes.error || progressRes.error || examRes.error;
    if (firstError) setError(firstError.message);
    setUsers((userRes.data ?? []) as AdminUser[]);
    setRequests((requestRes.data ?? []) as PremiumRequest[]);
    setFeedback((feedbackRes.data ?? []) as FeedbackItem[]);
    setLessonCount(lessonRes.count ?? 0);
    setCertificates((certRes.data ?? []) as AdminCertificate[]);
    setCompletionCount(progressRes.count ?? 0);
    setExamCount(examRes.count ?? 0);
    setBusy(false);
  };

  useEffect(() => { void loadAdminData(); }, [profile?.role]);

  const changePlan = async (userId: string, newPlan: 'free' | 'premium') => {
    if (!supabase) return;
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    const { error: rpcError } = await supabase.rpc('admin_set_user_plan', {
      target_user_id: userId, new_plan: newPlan, expires_at: newPlan === 'premium' ? expires.toISOString() : null,
    });
    if (rpcError) setError(rpcError.message);
    else { setNotice(`Plan updated to ${newPlan}.`); await loadAdminData(); }
  };

  const activateRequest = async (requestId: string) => {
    if (!supabase) return;
    setBusy(true); setError('');
    const { error: rpcError } = await supabase.rpc('admin_activate_premium_request', { p_request_id: requestId });
    if (rpcError) setError(rpcError.message);
    else { setNotice('Payment review completed and Premium access activated.'); await loadAdminData(); }
    setBusy(false);
  };

  const rejectRequest = async (requestId: string) => {
    if (!supabase) return;
    const { error: updateError } = await supabase.rpc('admin_reject_premium_request', { p_request_id: requestId });
    if (updateError) setError(updateError.message); else { setNotice('Premium request rejected.'); await loadAdminData(); }
  };

  const setFeedbackStatus = async (feedbackId: string, status: 'reviewed' | 'published' | 'archived') => {
    if (!supabase) return;
    const { error: updateError } = await supabase.rpc('admin_set_feedback_status', { p_feedback_id: feedbackId, p_status: status });
    if (updateError) setError(updateError.message); else { setNotice(`Feedback status changed to ${status}.`); await loadAdminData(); }
  };

  const setCertificateValidity = async (certificateId: string, valid: boolean) => {
    if (!supabase) return;
    const { error: updateError } = await supabase.rpc('admin_set_certificate_validity', { p_certificate_id: certificateId, p_valid: valid });
    if (updateError) setError(updateError.message); else { setNotice(valid ? 'Certificate restored.' : 'Certificate revoked.'); await loadAdminData(); }
  };

  const accountAction = async (userId: string, action: 'suspend' | 'restore') => {
    if (!supabase) return;
    setBusy(true); setError('');
    const { data, error: actionError } = await supabase.functions.invoke('admin-user-action', { body: { userId, action } });
    if (actionError || !data?.success) setError(actionError?.message || data?.error || 'Could not update account access.');
    else { setNotice(action === 'suspend' ? 'Account suspended.' : 'Account restored.'); await loadAdminData(); }
    setBusy(false);
  };

  if (!profile || profile.role !== 'admin') return <div className="container page-container"><div className="admin-denied"><ShieldAlert size={31} /><h1>{tx('noAdmin')}</h1><p>Administrator access is checked on the server. Do not try to grant yourself access from the browser.</p></div></div>;
  if (!supabase) return <div className="container page-container"><div className="admin-denied"><ShieldAlert size={31} /><h1>{tx('notConfigured')}</h1><p>Connect Supabase, apply all migrations, and assign the founder role securely before using administration.</p></div></div>;

  return <div className="container page-container admin-page">
    <div className="dashboard-heading"><div><div className="eyebrow">{tx('privateFounder').toUpperCase()}</div><h1>{tx('adminTitle')}</h1><p>{tx('manageLearners')}</p></div><button className="button button-secondary" onClick={() => { void loadAdminData(); void refresh(); }} disabled={busy}><RefreshCw size={15} /> {busy ? tx('loading') : tx('refreshData')}</button></div>
    {notice && <div className="inline-alert alert-success"><CheckCircle2 size={16} /> {notice}</div>}{error && <div className="inline-alert alert-error"><ShieldAlert size={16} /> {error}</div>}
    <div className="admin-layout"><aside className="admin-tabs">{([{ id: 'overview', label: ax('overview'), icon: Activity }, { id: 'users', label: tx('users'), icon: Users }, { id: 'requests', label: tx('premiumRequests'), icon: CheckCircle2 }, { id: 'feedback', label: tx('reviews'), icon: MessageSquare }, { id: 'content', label: tx('manageContent'), icon: BookOpen }, { id: 'certificates', label: tx('certificates'), icon: Award }] as const).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={tab === id ? 'admin-tab active' : 'admin-tab'}><Icon size={16} /> {label}<ChevronRight size={14} /></button>)}</aside>
      <div className="admin-content">
        {tab === 'overview' && <><div className="admin-stat-grid"><div className="admin-stat"><Users size={18} /><span>{tx('users')}</span><strong>{users.length}</strong></div><div className="admin-stat"><CheckCircle2 size={18} /><span>{tx('premiumLearners')}</span><strong>{users.filter((u) => u.plan === 'premium' && (!u.plan_expires_at || new Date(u.plan_expires_at) > new Date())).length}</strong></div><div className="admin-stat"><FilePlus2 size={18} /><span>{tx('lessonsInLibrary')}</span><strong>{lessonCount}</strong></div><div className="admin-stat"><MessageSquare size={18} /><span>{tx('feedbackEntries')}</span><strong>{feedback.length}</strong></div><div className="admin-stat"><BookOpen size={18} /><span>{ax('lessonCompletions')}</span><strong>{completionCount}</strong></div><div className="admin-stat"><Award size={18} /><span>{ax('examAttempts')}</span><strong>{examCount}</strong></div></div><div className="admin-info-panel"><h2>{tx('publishingChecklist')}</h2><p>{tx('publishingAdvice')}</p><ul><li>{tx('onlyOriginal')}</li><li>{tx('certificateNoAccreditation')}</li><li>{tx('paymentBeforePremium')}</li><li>{ax('sourceReminder')}</li></ul></div></>}
        {tab === 'users' && <div className="admin-table-wrap"><div className="table-heading"><h2>{tx('userManagement')}</h2><span>{users.length} {ax('loaded')}</span></div><table className="admin-table"><thead><tr><th>{ax('learner')}</th><th>{ax('role')}</th><th>{ax('plan')}</th><th>{ax('access')}</th><th>{tx('joined')}</th><th>{tx('action')}</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><strong>{user.full_name || 'Learner'}</strong><small>{user.id.slice(0, 8)}…</small></td><td>{user.role}</td><td><span className={`plan-pill ${user.plan === 'premium' ? 'plan-premium' : ''}`}>{user.plan}</span>{user.plan === 'premium' && user.plan_expires_at && <small>{ax('until')} {new Date(user.plan_expires_at).toLocaleDateString(interfaceLanguage)}</small>}</td><td><span className={`status-label ${user.account_suspended ? 'rejected' : 'approved'}`}>{user.account_suspended ? ax('suspended') : ax('active')}</span></td><td>{new Date(user.created_at).toLocaleDateString()}</td><td className="admin-user-actions">{user.id === profile.id ? <span className="muted">{ax('you')}</span> : <><button className="text-button" onClick={() => void changePlan(user.id, user.plan === 'premium' ? 'free' : 'premium')}>{user.plan === 'premium' ? tx('setFree') : tx('grantPremium')}</button><button className="text-button danger-text" onClick={() => void accountAction(user.id, user.account_suspended ? 'restore' : 'suspend')} disabled={busy}><Ban size={13} /> {user.account_suspended ? ax('restore') : ax('suspend')}</button></>}</td></tr>)}</tbody></table>{users.length === 0 && <p className="muted">{ax('noUsers')}</p>}</div>}
        {tab === 'requests' && <div className="admin-table-wrap"><div className="table-heading"><h2>{tx('premiumRequests')}</h2><span>{requests.length} {ax('requestsCount')}</span></div>{requests.map((request) => <article className="admin-inbox-item" key={request.id}><div className="admin-inbox-head"><div><strong>{request.email}</strong><span className="muted">{request.plan} · {new Date(request.created_at).toLocaleString()}</span></div><span className={`status-label ${request.status}`}>{request.status}</span></div>{request.message && <p>{request.message}</p>}<div className="admin-inbox-actions">{request.activated_at ? <span className="muted">{ax('activated')} {new Date(request.activated_at).toLocaleString()}</span> : request.status !== 'rejected' && <><button className="button button-small button-primary" onClick={() => void activateRequest(request.id)} disabled={busy}><Check size={14} /> {ax('confirmPayment')}</button><button className="button button-small button-secondary" onClick={() => void rejectRequest(request.id)}><XCircle size={14} /> {tx('reject')}</button></>}</div></article>)}{requests.length === 0 && <p className="muted">{ax('noRequests')}</p>}</div>}
        {tab === 'feedback' && <div className="admin-table-wrap"><div className="table-heading"><h2>{tx('reviews')}</h2><span>{feedback.length} {ax('records')}</span></div>{feedback.map((item) => <article className="admin-inbox-item" key={item.id}><div className="admin-inbox-head"><div><strong>{item.category} · {item.rating}/5</strong><span className="muted">{new Date(item.created_at).toLocaleString()}</span></div><span className={`status-label ${item.status}`}>{item.status}</span></div><p>{item.message}</p><div className="admin-inbox-actions"><button className="button button-small button-secondary" onClick={() => void setFeedbackStatus(item.id, 'reviewed')}>{ax('markReviewed')}</button><button className="button button-small button-primary" onClick={() => void setFeedbackStatus(item.id, 'published')}>{ax('approvePublic')}</button><button className="button button-small button-secondary" onClick={() => void setFeedbackStatus(item.id, 'archived')}>{ax('archive')}</button></div></article>)}{feedback.length === 0 && <p className="muted">{ax('noFeedback')}</p>}</div>}
        {tab === 'content' && <div className="admin-content-management"><CourseManagementPanel courses={courses} departments={departments} onSaved={async () => { await loadAdminData(); await refresh(); setNotice(ax('courseSaved')); }} /><AddLessonForm courses={courses} onSaved={async () => { await loadAdminData(); await refresh(); setNotice(ax('courseSaved')); }} /><ContentReviewPanel lessons={lessons} courses={courses} onSaved={async () => { await loadAdminData(); await refresh(); setNotice(ax('courseSaved')); }} /></div>}
        {tab === 'certificates' && <div className="admin-table-wrap"><div className="table-heading"><h2>{ax('issuedCertificates')}</h2><span>{certificates.length} {ax('records')}</span></div><table className="admin-table"><thead><tr><th>{ax('learner')}</th><th>{ax('course')}</th><th>{ax('score')}</th><th>{ax('issued')}</th><th>{ax('status')}</th><th>{tx('action')}</th></tr></thead><tbody>{certificates.map((cert) => <tr key={cert.id}><td>{cert.learner_name}<small>{cert.id}</small></td><td>{cert.program_title}</td><td>{cert.score ?? '—'}%</td><td>{new Date(cert.issued_at).toLocaleDateString()}</td><td><span className={`status-label ${cert.valid ? 'approved' : 'rejected'}`}>{cert.valid ? ax('valid') : ax('revoked')}</span></td><td><button className="text-button" onClick={() => void setCertificateValidity(cert.id, !cert.valid)}>{cert.valid ? ax('revoke') : ax('restore')}</button></td></tr>)}</tbody></table>{certificates.length === 0 && <p className="muted">{ax('noCertificates')}</p>}</div>}
      </div>
    </div>
  </div>;
}


function CourseManagementPanel({ courses, departments, onSaved }: { courses: Course[]; departments: Department[]; onSaved: () => Promise<void> }) {
  const { interfaceLanguage } = useAuth();
  const ax = (key: string) => a(interfaceLanguage, key);
  const [selectedId, setSelectedId] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? '');
  const [title, setTitle] = useState<LocalizedText>({ en:'', uz:'', ru:'' });
  const [description, setDescription] = useState<LocalizedText>({ en:'', uz:'', ru:'' });
  const [level, setLevel] = useState('Level 1');
  const [targetCount, setTargetCount] = useState('12');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selected = courses.find((course) => course.id === selectedId);

  useEffect(() => {
    if (selected) {
      setDepartmentId(selected.department_id);
      setTitle({ ...selected.title });
      setDescription({ ...selected.description });
      setLevel(selected.level);
      setTargetCount(String(selected.target_lesson_count ?? 0));
    } else {
      setDepartmentId(departments[0]?.id ?? '');
      setTitle({ en:'', uz:'', ru:'' });
      setDescription({ en:'', uz:'', ru:'' });
      setLevel('Level 1');
      setTargetCount('12');
    }
    setError(''); setNotice('');
  }, [selectedId, selected, departments]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !departmentId) return;
    if (Object.values(title).some((v) => !v.trim()) || Object.values(description).some((v) => !v.trim())) { setError(ax('courseRequired')); return; }
    setBusy(true); setError(''); setNotice('');
    const payload = { department_id: departmentId, title, description, level: level.trim(), target_lesson_count: Math.max(0, Number(targetCount) || 0) };
    const result = selectedId
      ? await supabase.from('courses').update(payload).eq('id', selectedId)
      : await supabase.from('courses').insert({ ...payload, sort_order: courses.length + 1, published: true });
    if (result.error) setError(result.error.message);
    else { setNotice(selectedId ? ax('courseSaved') : ax('courseCreated')); if (!selectedId) setSelectedId(''); await onSaved(); }
    setBusy(false);
  };

  return <section className="content-editor"><div className="table-heading"><div><h2>{ax('manageCourses')}</h2><p>{courses.length} {ax('records')}</p></div><span className="editor-badge">COURSE MANAGER</span></div>
    <form className="editor-form" onSubmit={save}>
      <label className="field"><span>{ax('chooseCourse')}</span><select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}><option value="">{ax('newCourse')}</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title.en}</option>)}</select></label>
      <div className="form-two-col"><label className="field"><span>{ax('department')}</span><select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)} required>{departments.map((department) => <option key={department.id} value={department.id}>{department.title[interfaceLanguage]}</option>)}</select></label><label className="field"><span>{ax('levelName')}</span><input value={level} onChange={(event) => setLevel(event.target.value)} required /></label></div>
      <div className="editor-language-block"><h3>{ax('courseTitle')} — EN / UZ / RU</h3><div className="form-three-col">{(['en','uz','ru'] as const).map((locale) => <label className="field" key={locale}><span>{locale.toUpperCase()}</span><input value={title[locale]} onChange={(event) => setTitle((v) => ({ ...v, [locale]: event.target.value }))} required /></label>)}</div></div>
      <div className="editor-language-block"><h3>{ax('courseDescription')} — EN / UZ / RU</h3><div className="form-three-col">{(['en','uz','ru'] as const).map((locale) => <label className="field" key={locale}><span>{locale.toUpperCase()}</span><textarea rows={3} value={description[locale]} onChange={(event) => setDescription((v) => ({ ...v, [locale]: event.target.value }))} required /></label>)}</div></div>
      <label className="field"><span>{ax('targetLessons')}</span><input type="number" min="0" max="500" value={targetCount} onChange={(event) => setTargetCount(event.target.value)} /></label>
      {error && <div className="inline-alert alert-error">{error}</div>}{notice && <div className="inline-alert alert-success">{notice}</div>}
      <button className="button button-primary" type="submit" disabled={busy || !departmentId}>{busy ? ax('saving') : ax('saveCourse')} <Check size={15} /></button>
    </form>
  </section>;
}

function AddLessonForm({ courses, onSaved }: { courses: Course[]; onSaved: () => Promise<void> }) {
  const { interfaceLanguage } = useAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const ax = (key: string) => a(interfaceLanguage, key);
  const [courseId, setCourseId] = useState(courses[0]?.id ?? '');
  const [number, setNumber] = useState('1');
  const [minutes, setMinutes] = useState('12');
  const [titleEn, setTitleEn] = useState(''); const [titleUz, setTitleUz] = useState(''); const [titleRu, setTitleRu] = useState('');
  const [summaryEn, setSummaryEn] = useState(''); const [summaryUz, setSummaryUz] = useState(''); const [summaryRu, setSummaryRu] = useState('');
  const [contentEn, setContentEn] = useState(''); const [contentUz, setContentUz] = useState(''); const [contentRu, setContentRu] = useState('');
  const [sourceName, setSourceName] = useState(''); const [sourceUrl, setSourceUrl] = useState(''); const [verified, setVerified] = useState(false); const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useEffect(() => { if (!courseId && courses.length) setCourseId(courses[0].id); }, [courses, courseId]);
  useEffect(() => {
    let active = true;
    if (!supabase || !courseId) return;
    void supabase.from('lessons').select('lesson_number').eq('course_id', courseId).order('lesson_number', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => { if (active) setNumber(String((data?.lesson_number ?? 0) + 1)); });
    return () => { active = false; };
  }, [courseId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError('');
    if (!supabase) return;
    const values = [titleEn,titleUz,titleRu,summaryEn,summaryUz,summaryRu,contentEn,contentUz,contentRu];
    if (values.some((v) => !v.trim())) { setError('Complete all English, Uzbek, and Russian lesson fields before saving.'); return; }
    if (verified && (!sourceName.trim() || !/^https:\/\//i.test(sourceUrl))) { setError('A verified lesson needs a source name and a valid HTTPS source link.'); return; }
    if (publish && !verified) { setError('Verify the source before publishing this lesson.'); return; }
    if (publish && values.slice(6).some((v) => v.trim().length < 600 || /EDITORIAL STATUS|TAHRIR HOLATI|РЕДАКЦИОННЫЙ СТАТУС/i.test(v))) { setError('Each language version needs complete lesson content (at least 600 characters) without editorial placeholder text.'); return; }
    setBusy(true);
    const { error: insertError } = await supabase.from('lessons').insert({
      course_id: courseId, lesson_number: Number(number), estimated_minutes: Number(minutes),
      title: { en: titleEn, uz: titleUz, ru: titleRu }, summary: { en: summaryEn, uz: summaryUz, ru: summaryRu },
      content: { en: contentEn, uz: contentUz, ru: contentRu }, source_name: sourceName.trim(), source_url: sourceUrl.trim(),
      source_status: verified ? 'verified' : 'needs_review', source_verified_at: verified ? new Date().toISOString() : null, published: publish, content_status: publish ? 'approved' : 'draft',
    });
    if (insertError) setError(insertError.message);
    else { setTitleEn(''); setTitleUz(''); setTitleRu(''); setSummaryEn(''); setSummaryUz(''); setSummaryRu(''); setContentEn(''); setContentUz(''); setContentRu(''); setSourceName(''); setSourceUrl(''); setVerified(false); setPublish(false); await onSaved(); }
    setBusy(false);
  };
  return <div className="content-editor"><div className="table-heading"><div><h2>{tx('addMultilingualLesson')}</h2><p>{tx('allThreeRequired')}</p></div><span className="editor-badge">EN · UZ · RU</span></div><form className="editor-form" onSubmit={submit}>
    <div className="form-two-col"><label className="field"><span>Course</span><select value={courseId} onChange={(e) => setCourseId(e.target.value)} required>{courses.map((course) => <option key={course.id} value={course.id}>{course.title.en}</option>)}</select></label><div className="form-two-col"><label className="field"><span>{tx('lessonNumber')}</span><input type="number" min="1" value={number} onChange={(e) => setNumber(e.target.value)} required /></label><label className="field"><span>{tx('minutes')}</span><input type="number" min="1" max="240" value={minutes} onChange={(e) => setMinutes(e.target.value)} required /></label></div></div>
    <div className="editor-language-block"><h3>{ax('lessonTitle')}</h3><div className="form-three-col"><label className="field"><span>English</span><input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} required /></label><label className="field"><span>O‘zbekcha</span><input value={titleUz} onChange={(e) => setTitleUz(e.target.value)} required /></label><label className="field"><span>Русский</span><input value={titleRu} onChange={(e) => setTitleRu(e.target.value)} required /></label></div></div>
    <div className="editor-language-block"><h3>{ax('shortSummary')}</h3><div className="form-three-col"><label className="field"><span>English</span><textarea rows={3} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} required /></label><label className="field"><span>O‘zbekcha</span><textarea rows={3} value={summaryUz} onChange={(e) => setSummaryUz(e.target.value)} required /></label><label className="field"><span>Русский</span><textarea rows={3} value={summaryRu} onChange={(e) => setSummaryRu(e.target.value)} required /></label></div></div>
    <div className="editor-language-block"><h3>{ax('fullExplanation')}</h3><div className="form-three-col"><label className="field"><span>English</span><textarea rows={8} value={contentEn} onChange={(e) => setContentEn(e.target.value)} required /></label><label className="field"><span>O‘zbekcha</span><textarea rows={8} value={contentUz} onChange={(e) => setContentUz(e.target.value)} required /></label><label className="field"><span>Русский</span><textarea rows={8} value={contentRu} onChange={(e) => setContentRu(e.target.value)} required /></label></div></div>
    <div className="editor-language-block"><h3>{tx('sourceVerification')}</h3><div className="form-two-col"><label className="field"><span>{ax('sourceName')}</span><input value={sourceName} onChange={(e) => setSourceName(e.target.value)} /></label><label className="field"><span>HTTPS source URL</span><input type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." /></label></div><label className="check-option"><input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} /> {tx('verifiedSourceCheck')}</label><label className="check-option"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> {tx('publishAfterSaving')}</label></div>
    {error && <div className="inline-alert alert-error">{error}</div>}<button className="button button-primary" disabled={busy || !courseId}>{busy ? tx('loading') : tx('saveLesson')} <Check size={15} /></button>
  </form></div>;
}

function ContentReviewPanel({ lessons, courses, onSaved }: { lessons: Lesson[]; courses: Course[]; onSaved: () => Promise<void> }) {
  const { interfaceLanguage } = useAuth();
  const ax = (key: string) => a(interfaceLanguage, key);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [title, setTitle] = useState<LocalizedText>({ en:'', uz:'', ru:'' });
  const [summary, setSummary] = useState<LocalizedText>({ en:'', uz:'', ru:'' });
  const [content, setContent] = useState<LocalizedText>({ en:'', uz:'', ru:'' });
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const drafts = useMemo(() => lessons.filter((lesson) => !lesson.published || lesson.content_status === 'published_review_needed'), [lessons]);
  const filtered = drafts.filter((lesson) => {
    const q = search.trim().toLowerCase();
    const course = courses.find((item) => item.id === lesson.course_id);
    return !q || lesson.title.en.toLowerCase().includes(q) || lesson.title.uz.toLowerCase().includes(q) || lesson.title.ru.toLowerCase().includes(q) || course?.title.en.toLowerCase().includes(q);
  }).slice(0, 100);
  const selected = drafts.find((lesson) => lesson.id === selectedId);

  useEffect(() => {
    if (!selected) return;
    setTitle({ ...selected.title }); setSummary({ ...selected.summary }); setContent({ ...selected.content });
    setSourceName(selected.source_name); setSourceUrl(selected.source_url); setPublish(false); setNotice(''); setError('');
  }, [selectedId, lessons.length, selected?.content_status, selected?.source_status]);

  const save = async (event: FormEvent) => {
    event.preventDefault(); if (!supabase || !selected) return;
    setError(''); setNotice('');
    if (Object.values(title).some((v) => !v.trim()) || Object.values(summary).some((v) => !v.trim()) || Object.values(content).some((v) => !v.trim())) { setError('All three complete language versions are required.'); return; }
    if (publish) {
      if (!sourceName.trim() || !/^https:\/\//i.test(sourceUrl)) { setError('A reviewed lesson requires a named reference and HTTPS URL.'); return; }
      const markedAsOutline = Object.values(content).some((v) => /EDITORIAL STATUS|TAHRIR HOLATI|РЕДАКЦИОННЫЙ СТАТУС/i.test(v));
      if (markedAsOutline || Object.values(content).some((v) => v.trim().length < 600)) { setError('Replace the outline with full subject-specific lesson content in all three languages before publishing.'); return; }
    }
    setBusy(true);
    const remainsPublished = selected.published || publish;
    const { error: updateError } = await supabase.from('lessons').update({
      title, summary, content, source_name: sourceName.trim(), source_url: sourceUrl.trim(),
      source_status: publish ? 'verified' : 'needs_review', source_verified_at: publish ? new Date().toISOString() : null,
      published: remainsPublished,
      content_status: publish ? 'approved' : remainsPublished ? 'published_review_needed' : 'draft',
    }).eq('id', selected.id);
    if (updateError) setError(updateError.message);
    else { setNotice(publish ? 'Lesson source approved. The lesson remains published in all three languages.' : 'Changes saved. The lesson remains published with its reference-review notice.'); await onSaved(); }
    setBusy(false);
  };

  return <section className="content-editor content-review-panel"><div className="table-heading"><div><h2>{ax('curriculumReview')}</h2><p>{drafts.length.toLocaleString()} {ax('unpublishedOutlines')}</p></div><span className="editor-badge">EDITORIAL QUEUE</span></div>
    <div className="content-review-layout"><aside className="content-review-list"><label className="field"><span>{ax('searchLessonCourse')}</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={ax('searchTitle')} /></label>{filtered.map((lesson) => <button type="button" key={lesson.id} className={`content-review-item ${selectedId === lesson.id ? 'active' : ''}`} onClick={() => setSelectedId(lesson.id)}><strong>{lesson.title.en}</strong><span>{courses.find((course) => course.id === lesson.course_id)?.title.en ?? 'Course'} · #{lesson.lesson_number}</span></button>)}{!filtered.length && <p className="muted">{ax('noMatchingDrafts')}</p>}</aside>
      {selected ? <form className="content-review-form" onSubmit={save}><div className="editor-language-block"><h3>{ax('titleLanguages')}</h3><div className="form-three-col">{(['en','uz','ru'] as const).map((locale) => <label className="field" key={locale}><span>{locale.toUpperCase()}</span><input value={title[locale]} onChange={(e) => setTitle((v) => ({ ...v, [locale]: e.target.value }))} required /></label>)}</div></div>
        <div className="editor-language-block"><h3>{ax('summaryLanguages')}</h3><div className="form-three-col">{(['en','uz','ru'] as const).map((locale) => <label className="field" key={locale}><span>{locale.toUpperCase()}</span><textarea rows={3} value={summary[locale]} onChange={(e) => setSummary((v) => ({ ...v, [locale]: e.target.value }))} required /></label>)}</div></div>
        <div className="editor-language-block"><h3>{ax('contentLanguages')}</h3><div className="form-three-col">{(['en','uz','ru'] as const).map((locale) => <label className="field" key={locale}><span>{locale.toUpperCase()}</span><textarea rows={12} value={content[locale]} onChange={(e) => setContent((v) => ({ ...v, [locale]: e.target.value }))} required /></label>)}</div></div>
        <div className="form-two-col"><label className="field"><span>{ax('sourceName')}</span><input value={sourceName} onChange={(e) => setSourceName(e.target.value)} required={publish} /></label><label className="field"><span>{ax('sourceUrl')}</span><input type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." required={publish} /></label></div>
        <label className="check-option"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> {ax('approval')}</label>
        {notice && <div className="inline-alert alert-success">{notice}</div>}{error && <div className="inline-alert alert-error">{error}</div>}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? ax('saving') : publish ? ax('verifyPublish') : ax('saveChanges')} <Check size={15} /></button>
      </form> : <div className="empty-state"><BookOpen size={24} /><h3>{ax('selectOutline')}</h3><p>{ax('selectOutlineHelp')}</p></div>}
    </div>
  </section>;
}
