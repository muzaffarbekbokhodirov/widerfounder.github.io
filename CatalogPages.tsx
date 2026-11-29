import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Clock3, FileText, Layers, LockKeyhole, PlayCircle, Sparkles } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { t } from '../lib/i18n';
import { useState } from 'react';

export function DepartmentsPage() {
  const { interfaceLanguage } = useAuth();
  const { departments } = useLearning();
  const tx = (key: string) => t(interfaceLanguage, key);
  return <div className="container page-container">
    <div className="page-heading"><div className="eyebrow">{tx('departments').toUpperCase()}</div><h1>{tx('departmentsTitle')}</h1><p>{tx('departmentsText')}</p></div>
    <div className="catalog-grid">{departments.map((dept, i) => <Link className="catalog-card" to={`/departments/${dept.slug}`} key={dept.id}><span className="catalog-number">0{i + 1}</span><div className="catalog-card-content"><h2>{dept.title[interfaceLanguage]}</h2><p>{dept.description[interfaceLanguage]}</p><span className="inline-link">{tx('learnMore')} <ArrowUpRight size={15} /></span></div></Link>)}</div>
  </div>;
}

export function DepartmentPage() {
  const { slug } = useParams();
  const { interfaceLanguage } = useAuth();
  const { departments, courses, lessons } = useLearning();
  const tx = (key: string) => t(interfaceLanguage, key);
  const department = departments.find((d) => d.slug === slug);
  if (!department) return <div className="container page-container"><h1>Department not found</h1><Link to="/departments" className="inline-link">{tx('back')}</Link></div>;
  const relatedCourses = courses.filter((course) => course.department_id === department.id || course.department_slug === department.slug);
  return <div className="container page-container">
    <Link to="/departments" className="back-link"><ArrowLeft size={15} /> {tx('departments')}</Link>
    <div className="department-hero"><div><div className="eyebrow">{tx('departments').toUpperCase()}</div><h1>{department.title[interfaceLanguage]}</h1><p>{department.description[interfaceLanguage]}</p></div><div className="department-hero-symbol"><span>{department.slug === 'languages' ? 'A↔Я' : department.slug === 'ai-no-code' ? 'AI' : department.slug === 'sales' ? '↗' : department.slug === 'leadership' ? '01' : department.slug === 'entrepreneurship' ? '→' : '∴'}</span></div></div>
    {department.slug === 'languages' && <div className="language-track"><div className="eyebrow">{tx('sevenLanguagePathways').toUpperCase()}</div><div className="language-pills">{['English', 'Français', 'Español', '中文', 'Русский', '한국어', 'Deutsch'].map((item) => <span key={item}>{item}</span>)}</div><p className="muted small-text">{tx('languageFrameworks')}: {tx('frameworkInfo')}</p></div>}
    <div className="section-heading compact-heading"><div><div className="eyebrow">{tx('learningPathways').toUpperCase()}</div><h2>{tx('coursePrograms')}</h2></div><span className="muted">{relatedCourses.length} {tx('courses').toLowerCase()}</span></div>
    {relatedCourses.length ? <div className="course-grid">{relatedCourses.map((course) => { const count = lessons.filter((lesson) => lesson.course_id === course.id).length; return <Link to={`/courses/${course.id}`} className="course-card" key={course.id}><div className="course-card-meta"><span className="level-tag">{course.level}</span><span className="course-icon"><BookOpen size={18} /></span></div><h3>{course.title[interfaceLanguage]}</h3><p>{course.description[interfaceLanguage]}</p><div className="course-card-footer"><span>{count > 0 ? `${count} ${tx('starterLessons')}` : `${course.target_lesson_count || 0} ${tx('plannedLessons')}`}</span><ArrowUpRight size={17} /></div></Link>; })}</div> : <div className="empty-state"><BookOpen size={23} /><h3>{tx('noCourses')}</h3></div>}
  </div>;
}

export function CoursePage() {
  const { id } = useParams();
  const { interfaceLanguage } = useAuth();
  const { courses, lessons, departments, completedLessonIds } = useLearning();
  const tx = (key: string) => t(interfaceLanguage, key);
  const course = courses.find((c) => c.id === id);
  if (!course) return <div className="container page-container"><h1>Course not found</h1><Link to="/departments" className="inline-link">{tx('back')}</Link></div>;
  const department = departments.find((d) => d.id === course.department_id || d.slug === course.department_slug);
  const courseLessons = lessons.filter((lesson) => lesson.course_id === course.id);
  const countComplete = courseLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  return <div className="container page-container">
    <Link to={`/departments/${department?.slug ?? ''}`} className="back-link"><ArrowLeft size={15} /> {department?.title[interfaceLanguage] ?? tx('departments')}</Link>
    <div className="course-hero"><div className="eyebrow">{department?.title[interfaceLanguage] ?? 'WIDER'} / {tx('courses').toUpperCase()}</div><span className="level-tag">{course.level}</span><h1>{course.title[interfaceLanguage]}</h1><p>{course.description[interfaceLanguage]}</p><div className="course-progress"><div className="progress-copy"><span>{tx('progress')}</span><strong>{countComplete} / {courseLessons.length}</strong></div><div className="progress-track"><span style={{ width: `${courseLessons.length ? countComplete / courseLessons.length * 100 : 0}%` }} /></div></div></div>
    <div className="section-heading compact-heading"><div><div className="eyebrow">{tx('courseContent').toUpperCase()}</div><h2>{tx('startFoundations')}</h2></div></div>
    {department?.slug === 'sales' && <div className="exam-callout"><div><div className="eyebrow">FINAL ASSESSMENT</div><h3>40-question Professional Sales Examination</h3><p>Score at least 30/40 to earn a WIDER completion certificate.</p></div><Link className="button button-primary" to="/exams/sales">Take examination <ArrowUpRight size={15} /></Link></div>}
    {courseLessons.length ? <div className="lesson-list">{courseLessons.map((lesson, i) => <Link to={`/lessons/${lesson.id}`} className="lesson-row" key={lesson.id}><span className="lesson-row-number">{String(lesson.lesson_number || i + 1).padStart(2, '0')}</span><div className="lesson-row-main"><h3>{lesson.title[interfaceLanguage]}</h3><p>{lesson.summary[interfaceLanguage]}</p><div className="lesson-row-meta"><span><Clock3 size={13} /> {lesson.estimated_minutes} {tx('lessonMinutes')}</span>{lesson.content_status === 'published_review_needed' && <span className="draft-label"><LockKeyhole size={12} /> {tx('previewSourceReview')}</span>}</div></div><span className={`lesson-status ${completedLessonIds.includes(lesson.id) ? 'status-done' : ''}`}>{completedLessonIds.includes(lesson.id) ? <CheckCircle2 size={18} /> : <PlayCircle size={19} />}</span></Link>)}</div> : <div className="empty-state"><FileText size={22} /><h3>{tx('noLessons')}</h3><p>{tx('sourceDisclaimer')}</p></div>}
    <div className="course-note"><Sparkles size={17} /><span>{tx('officialOnly')}</span></div>
  </div>;
}

export function LessonPage() {
  const { id } = useParams();
  const { interfaceLanguage, explanationLanguage, setExplanationLanguage, profile } = useAuth();
  const { lessons, courses, completedLessonIds, setLessonComplete } = useLearning();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const tx = (key: string) => t(interfaceLanguage, key);
  const lesson = lessons.find((item) => item.id === id);
  if (!lesson) return <div className="container page-container"><h1>Lesson not found</h1><Link to="/departments" className="inline-link">{tx('back')}</Link></div>;
  const course = courses.find((item) => item.id === lesson.course_id);
  const complete = completedLessonIds.includes(lesson.id);
  const markComplete = async () => {
    if (!profile) { setNotice(tx('authRequired')); return; }
    setBusy(true); setNotice('');
    try { await setLessonComplete(lesson.id, !complete); setNotice(!complete ? t(interfaceLanguage, 'saved') : t(interfaceLanguage, 'updated')); }
    catch (err) { setNotice(err instanceof Error ? err.message : t(interfaceLanguage, 'saveError')); }
    finally { setBusy(false); }
  };
  return <div className="container page-container lesson-page">
    <Link to={`/courses/${lesson.course_id}`} className="back-link"><ArrowLeft size={15} /> {course?.title[interfaceLanguage] ?? tx('courses')}</Link>
    <div className="lesson-layout">
      <article className="lesson-content-panel">
        <div className="lesson-overline"><span>{tx('lesson')} {String(lesson.lesson_number).padStart(2, '0')}</span><span><Clock3 size={13} /> {lesson.estimated_minutes} {tx('lessonMinutes').toUpperCase()}</span></div>
        <div className="eyebrow">{course?.title[interfaceLanguage] ?? 'WIDER LEARNING'}</div>
        <h1>{lesson.title[explanationLanguage]}</h1>
        <p className="lesson-lead">{lesson.summary[explanationLanguage]}</p>
        <div className="lesson-toolbar"><label className="language-select-label">{tx('explanationLanguage')}<select value={explanationLanguage} onChange={(e) => setExplanationLanguage(e.target.value as 'en' | 'uz' | 'ru')}><option value="en">English</option><option value="uz">O‘zbekcha</option><option value="ru">Русский</option></select></label><span className="preview-chip">{lesson.content_status === 'published_review_needed' ? tx('previewSourceReview').toUpperCase() : lesson.published ? tx('previewContent').toUpperCase() : tx('previewSourceReview').toUpperCase()}</span></div>
        <div className="lesson-body">{lesson.content[explanationLanguage].split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
        <div className="source-panel"><div className="source-panel-icon"><BookOpen size={17} /></div><div><strong>{tx('source')}</strong><span>{lesson.source_name}</span>{lesson.source_url ? <a href={lesson.source_url} target="_blank" rel="noreferrer">{tx('openResource')} <ArrowUpRight size={13} /></a> : <span className="muted">{tx('noSourceLink')}</span>}</div><span className="source-review-tag">{tx('sourcePending')}</span></div>
        <p className="tiny-note source-disclaimer">{tx('sourceDisclaimer')}</p>
        <div className="lesson-complete-row"><button className={`button ${complete ? 'button-secondary' : 'button-primary'}`} onClick={markComplete} disabled={busy}>{complete ? <CheckCircle2 size={16} /> : <BookOpen size={16} />}{busy ? tx('loading') : complete ? tx('completed') : tx('markComplete')}</button>{notice && <span className="muted small-text">{notice}</span>}</div>
      </article>
      <aside className="lesson-sidebar"><div className="sidebar-card"><div className="eyebrow">{tx('learningTip').toUpperCase()}</div><Sparkles size={20} className="sidebar-sparkle" /><h3>{tx('makeIdeaYours')}</h3><p>{tx('reflectTip')}</p></div><div className="sidebar-card sidebar-outline"><div className="eyebrow">{tx('inThisLesson').toUpperCase()}</div><div className="outline-item active"><span>01</span><span>{lesson.title[interfaceLanguage]}</span></div><div className="outline-item"><span>02</span><span>{tx('reviewSource')}</span></div><div className="outline-item"><span>03</span><span>{tx('reflectPractise')}</span></div></div></aside>
    </div>
  </div>;
}
