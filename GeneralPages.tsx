import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Award, Bot, BookOpen, CheckCircle2, Clock3, ExternalLink, Globe2, MessageCircle, MessageSquare, Send, ShieldCheck, Sparkles, Star, Target, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { t } from '../lib/i18n';
import { askAiTutor, createFeedback, createPremiumRequest } from '../lib/services';
import { supabase } from '../lib/supabase';
import { useOpenAuth } from '../components/SiteLayout';

type ChatMessage = { role: 'user' | 'assistant'; text: string };

export function DashboardPage() {
  const { profile, interfaceLanguage, explanationLanguage, setInterfaceLanguage, setExplanationLanguage, isDemo } = useAuth();
  const { courses, lessons, completedLessonIds, departments } = useLearning();
  const openAuth = useOpenAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const latestLesson = lessons.find((lesson) => !completedLessonIds.includes(lesson.id)) ?? lessons[0];
  const completedCourses = useMemo(() => courses.filter((course) => lessons.filter((lesson) => lesson.course_id === course.id).every((lesson) => completedLessonIds.includes(lesson.id)) && lessons.some((lesson) => lesson.course_id === course.id)).length, [courses, lessons, completedLessonIds]);
  if (!profile) return <div className="container page-container"><div className="empty-state"><UserRound size={25} /><h2>{tx('authRequired')}</h2><button className="button button-primary" onClick={openAuth}>{tx('signIn')}</button></div></div>;
  return <div className="container page-container">
    <div className="dashboard-heading"><div><div className="eyebrow">{tx('yourWiderSpace').toUpperCase()}</div><h1>{tx('welcome')}, {profile.full_name.split(' ')[0]}.</h1><p>{tx('smallSteps')}</p></div><span className={`plan-pill ${profile.plan === 'premium' ? 'plan-premium' : ''}`}>{profile.plan === 'premium' ? tx('planPremium') : tx('planFree')} PLAN</span></div>
    {isDemo && <div className="inline-alert alert-info"><ShieldCheck size={16} /> {tx('demoNotice')}</div>}
    <div className="dashboard-stats"><div className="stat-card"><span>{tx('completedLessons')}</span><strong>{completedLessonIds.length}</strong><small>Lessons completed</small></div><div className="stat-card"><span>{tx('courses')}</span><strong>{courses.length}</strong><small>Learning pathways</small></div><div className="stat-card"><span>{tx('departments')}</span><strong>{departments.length}</strong><small>Areas to explore</small></div><div className="stat-card"><span>{tx('progress')}</span><strong>{lessons.length ? Math.round(completedLessonIds.length / lessons.length * 100) : 0}%</strong><small>Across available lessons</small></div></div>
    <div className="dashboard-grid">
      <section className="dashboard-main-card"><div className="section-heading compact-heading"><div><div className="eyebrow">{tx('pickUp').toUpperCase()}</div><h2>{tx('continueLearning')}</h2></div></div>{latestLesson ? <div className="continue-card"><div className="continue-icon"><BookOpen size={24} /></div><div className="continue-content"><span className="eyebrow">{courses.find((c) => c.id === latestLesson.course_id)?.title[interfaceLanguage]}</span><h3>{latestLesson.title[interfaceLanguage]}</h3><p>{latestLesson.summary[interfaceLanguage]}</p><Link className="button button-primary" to={`/lessons/${latestLesson.id}`}>{tx('startLesson')} <ArrowRight size={15} /></Link></div></div> : <p className="muted">{tx('noLessons')}</p>}</section>
      <section className="dashboard-main-card preference-card"><div className="eyebrow">{tx('personalSettings').toUpperCase()}</div><h2>{tx('makeLearningYours')}</h2><p className="muted">{tx('languageIndependent')}</p><label className="field"><span>{tx('chooseLanguage')}</span><select value={interfaceLanguage} onChange={(e) => setInterfaceLanguage(e.target.value as 'en' | 'uz' | 'ru')}><option value="en">English</option><option value="uz">O‘zbekcha</option><option value="ru">Русский</option></select></label><label className="field"><span>{tx('explanationLanguage')}</span><select value={explanationLanguage} onChange={(e) => setExplanationLanguage(e.target.value as 'en' | 'uz' | 'ru')}><option value="en">English</option><option value="uz">O‘zbekcha</option><option value="ru">Русский</option></select></label><div className="preference-footnote"><Globe2 size={15} /> {tx('progressDoesNotReset')}</div></section>
    </div>
    <section className="dashboard-pathways"><div className="section-heading compact-heading"><div><div className="eyebrow">{tx('yourLibrary').toUpperCase()}</div><h2>{tx('myLearning')}</h2></div><Link to="/departments" className="inline-link">{tx('exploreAll')} <ArrowUpRight size={15} /></Link></div><div className="mini-course-grid">{courses.map((course) => { const itemLessons = lessons.filter((lesson) => lesson.course_id === course.id); const done = itemLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length; return <Link key={course.id} to={`/courses/${course.id}`} className="mini-course-card"><div><span className="level-tag">{course.level}</span><span className="mini-course-count">{done}/{itemLessons.length}</span></div><h3>{course.title[interfaceLanguage]}</h3><div className="progress-track"><span style={{ width: `${itemLessons.length ? done / itemLessons.length * 100 : 0}%` }} /></div></Link>; })}</div></section>
  </div>;
}

export function AiTutorPage() {
  const { interfaceLanguage, explanationLanguage, profile, isDemo } = useAuth();
  const { lessons } = useLearning();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const tx = (key: string) => t(interfaceLanguage, key);
  const suggestions = [tx('explainIdea'), tx('giveExample'), tx('createQuiz')];
  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    const prompt = question.trim();
    if (!prompt || busy) return;
    if (!profile) { setError(tx('authRequired')); return; }
    setQuestion(''); setError(''); setMessages((current) => [...current, { role: 'user', text: prompt }]); setBusy(true);
    try {
      const answer = await askAiTutor(prompt, explanationLanguage, `WIDER learner is studying. Available starter topics: ${lessons.map((lesson) => lesson.title[explanationLanguage]).join('; ')}. Answer in ${explanationLanguage}.`);
      setMessages((current) => [...current, { role: 'assistant', text: answer }]);
    } catch (err) { setError(err instanceof Error ? err.message : 'AI tutor request failed.'); }
    finally { setBusy(false); }
  };
  return <div className="container page-container ai-page">
    <div className="ai-page-heading"><div><div className="eyebrow">{tx('aiLearning').toUpperCase()}</div><h1>{tx('aiTitle')}</h1><p>{tx('askFollowup')}</p></div><div className="ai-status"><span className="status-dot" /> {tx('educationalSupport').toUpperCase()}</div></div>
    <div className="ai-workspace"><aside className="ai-side-panel"><div className="ai-side-icon"><Bot size={22} /></div><h3>{tx('learnWithContext')}</h3><p>{tx('tutorContext')}</p><div className="ai-language-line"><Globe2 size={15} /><span>Response language: <strong>{explanationLanguage.toUpperCase()}</strong></span></div><div className="ai-side-note"><ShieldCheck size={15} /><span>{tx('verifyClaims')}</span></div></aside>
      <section className="chat-panel"><div className="chat-header"><div><span className="chat-avatar"><Sparkles size={16} /></span><div><strong>WIDER Learning Assistant</strong><small>Educational assistant</small></div></div><span className="chat-language">{explanationLanguage.toUpperCase()}</span></div>
        <div className="chat-messages">{messages.length === 0 ? <div className="chat-welcome"><div className="chat-welcome-icon"><Sparkles size={25} /></div><h2>{tx('whatLearning')}</h2><p>{tx('askPrompt')}</p><div className="suggestion-list">{suggestions.map((item) => <button key={item} onClick={() => setQuestion(item)}>{item}<ArrowUpRight size={14} /></button>)}</div></div> : messages.map((message, index) => <div key={index} className={`chat-message ${message.role === 'user' ? 'chat-user' : 'chat-assistant'}`}><span className="chat-message-role">{message.role === 'user' ? tx('you').toUpperCase() : tx('widerAI').toUpperCase()}</span><p>{message.text}</p></div>)}{busy && <div className="chat-message chat-assistant"><span className="typing-dots"><i /><i /><i /></span></div>}</div>
        {error && <div className="inline-alert alert-error chat-error">{error}</div>}
        {isDemo && <div className="inline-alert alert-info chat-error">{tx('aiSetup')}</div>}
        <form className="chat-input-row" onSubmit={send}><input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={tx('aiPlaceholder')} /><button className="button button-primary" type="submit" disabled={busy || !question.trim()} aria-label={tx('send')}><Send size={16} /></button></form>
      </section>
    </div>
  </div>;
}

export function PricingPage() {
  const { interfaceLanguage, profile, session } = useAuth();
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const openAuth = useOpenAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setNotice('');
    if (!profile || !session?.user.email) { setError(tx('authRequired')); return; }
    setBusy(true);
    try { await createPremiumRequest(profile.id, session.user.email, plan, message); setNotice(tx('requestSent')); setMessage(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not submit request.'); }
    finally { setBusy(false); }
  };
  return <div className="container page-container pricing-page"><div className="page-heading"><div className="eyebrow">SIMPLE AND TRANSPARENT</div><h1>{tx('pricingTitle')}</h1><p>{tx('pricingText')}</p></div>
    <div className="pricing-grid"><article className="price-card"><div className="price-card-top"><span className="price-plan-label">{tx('startHere').toUpperCase()}</span><span className="price-symbol">01</span></div><h2>{tx('freeForever')}</h2><div className="price-amount">$0 <small>forever</small></div><p>{tx('freeIncludes')}</p><ul className="check-list"><li><CheckCircle2 size={15} /> Every published lesson</li><li><CheckCircle2 size={15} /> Exercises and references</li><li><CheckCircle2 size={15} /> Progress tracking</li><li><CheckCircle2 size={15} /> 15 AI tutor questions / day</li></ul><button className="button button-secondary button-full" onClick={openAuth}>{tx('getStarted')}</button></article>
      <article className="price-card price-card-featured"><div className="price-card-top"><span className="price-plan-label">{tx('moreSupport').toUpperCase()}</span><span className="premium-mark"><Sparkles size={14} /> PREMIUM</span></div><h2>{tx('premium')}</h2><div className="price-amount">$8.90 <small>{tx('perMonth')}</small></div><p>{tx('premiumIncludes')}</p><div className="yearly-price"><strong>$89 / year</strong><span>{tx('saveMonthly')}</span></div><ul className="check-list"><li><CheckCircle2 size={15} /> {tx('everythingFree')}</li><li><CheckCircle2 size={15} /> Unlimited AI tutor questions</li><li><CheckCircle2 size={15} /> {tx('advancedAnalytics')}</li><li><CheckCircle2 size={15} /> {tx('founderReview')}</li><li><CheckCircle2 size={15} /> {tx('earlyAccess')}</li></ul><a href="#premium-request" className="button button-primary button-full">{tx('requestPremium')} <ArrowRight size={15} /></a></article></div>
    <section className="premium-request-section" id="premium-request"><div className="premium-request-copy"><div className="eyebrow">{tx('premiumActivation').toUpperCase()}</div><h2>{tx('premiumRequestTitle')}</h2><p>{tx('manualActivation')}</p><a className="inline-link" href="https://t.me/Widerfounder" target="_blank" rel="noreferrer">{tx('contactTelegram')} <ArrowUpRight size={15} /></a></div><form className="request-form" onSubmit={submit}><label className="field"><span>{tx('plan')}</span><select value={plan} onChange={(e) => setPlan(e.target.value as 'monthly' | 'yearly')}><option value="monthly">Monthly — $8.90</option><option value="yearly">Yearly — $89</option></select></label><label className="field"><span>{tx('message')}</span><textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Anything the WIDER team should know?" /></label>{notice && <div className="inline-alert alert-success">{notice}</div>}{error && <div className="inline-alert alert-error">{error}</div>}<button className="button button-primary button-full" disabled={busy}>{busy ? tx('loading') : tx('submitRequest')}</button><p className="tiny-note">{tx('requestNoCharge')}</p></form></section>
  </div>;
}

export function AboutPage() {
  const { interfaceLanguage } = useAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  return <div className="container page-container about-page"><div className="about-hero"><div className="eyebrow">{tx('ourPurpose').toUpperCase()}</div><h1>{tx('aboutTitle')}</h1><p className="about-lead">{tx('aboutLead')}</p><div className="about-quote">“{tx('motto')}”</div></div><div className="about-story-grid"><div className="founder-card"><div className="founder-avatar-large"><img src="/wider-logo.svg" alt="WIDER" /></div><div className="eyebrow">{tx('founder')}</div><h2>Muzaffarbek Bokhodirov</h2><p>{tx('founderTitle')}</p><div className="founder-socials"><a href="https://www.instagram.com/m_sfounder/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a><a href="https://x.com/MBokhodirovv/" target="_blank" rel="noreferrer">X <ArrowUpRight size={13} /></a></div></div><div className="about-story"><div className="eyebrow">{tx('whyWider').toUpperCase()}</div><h2>Learn more. Think better. Go further.</h2><p>{tx('founderIntro')}</p><p>{tx('founderVision')}</p><blockquote>{tx('welcomeMessage')}</blockquote></div></div><div className="about-pillars"><div><span>01</span><h3>Learn</h3><p>{tx('learnPillar')}</p></div><div><span>02</span><h3>Think</h3><p>{tx('thinkPillar')}</p></div><div><span>03</span><h3>Apply</h3><p>{tx('applyPillar')}</p></div></div></div>;
}

export function ContactPage() {
  const { interfaceLanguage } = useAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const contacts = [
    { label: tx('telegram'), handle: '@Widerfounder', href: 'https://t.me/Widerfounder', mark: 'TG' },
    { label: tx('instagram'), handle: '@m_sfounder', href: 'https://www.instagram.com/m_sfounder/', mark: 'IG' },
    { label: tx('xProfile'), handle: '@MBokhodirovv', href: 'https://x.com/MBokhodirovv/', mark: 'X' },
  ];
  return <div className="container page-container contact-page"><div className="page-heading"><div className="eyebrow">{tx('letsConnect').toUpperCase()}</div><h1>{tx('contactTitle')}</h1><p>{tx('contactLead')}</p></div><div className="contact-grid">{contacts.map((contact) => <a className="contact-card" href={contact.href} target="_blank" rel="noreferrer" key={contact.label}><span className="contact-mark">{contact.mark}</span><div><span className="muted small-text">{contact.label}</span><h3>{contact.handle}</h3></div><ArrowUpRight size={17} /></a>)}</div><div className="contact-note"><ShieldCheck size={18} /><p>{tx('founderProfiles')}</p></div></div>;
}

export function FeedbackPage() {
  const { interfaceLanguage, profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('platform');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const openAuth = useOpenAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setNotice('');
    if (!profile) { setError(tx('authRequired')); return; }
    if (message.trim().length < 8) { setError('Please write at least 8 characters so we can understand your feedback.'); return; }
    setBusy(true);
    try { await createFeedback(profile.id, rating, category, message.trim()); setNotice(tx('feedbackSent')); setMessage(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not submit feedback.'); }
    finally { setBusy(false); }
  };
  return <div className="container page-container feedback-page"><div className="page-heading"><div className="eyebrow">{tx('yourVoice').toUpperCase()}</div><h1>{tx('feedbackTitle')}</h1><p>{tx('feedbackLead')}</p></div><form className="feedback-form" onSubmit={submit}><label className="field"><span>{tx('rating')}</span><div className="rating-control">{[1,2,3,4,5].map((n) => <button type="button" key={n} aria-label={`${n} stars`} onClick={() => setRating(n)} className={n <= rating ? 'rating-active' : ''}><Star size={25} fill={n <= rating ? 'currentColor' : 'none'} /></button>)}<strong>{rating}/5</strong></div></label><label className="field"><span>{tx('category')}</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="platform">Platform experience</option><option value="course">Course or lesson</option><option value="translation">Language or translation</option><option value="technical">Technical issue</option><option value="suggestion">Suggestion</option></select></label><label className="field"><span>{tx('review')}</span><textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Share your thoughts…" required /></label>{notice && <div className="inline-alert alert-success">{notice}</div>}{error && <div className="inline-alert alert-error">{error}</div>}<button className="button button-primary button-full" disabled={busy}>{busy ? tx('loading') : tx('submitFeedback')} <ArrowRight size={15} /></button>{!profile && <p className="tiny-note">Sign in to send feedback. <button className="text-button" type="button" onClick={openAuth}>Sign in</button></p>}</form></div>;
}

export function CertificatesPage() {
  const { interfaceLanguage, profile } = useAuth();
  const [certificateId, setCertificateId] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [myCertificates, setMyCertificates] = useState<Array<{ id: string; program_title: string; issued_at: string; score: number | null; valid: boolean }>>([]);
  const [listError, setListError] = useState('');
  const tx = (key: string) => t(interfaceLanguage, key);
  useEffect(() => {
    let active = true;
    if (!supabase || !profile) { setMyCertificates([]); return () => { active = false; }; }
    supabase.from('certificates').select('id,program_title,issued_at,score,valid').eq('user_id', profile.id).order('issued_at', { ascending: false })
      .then(({ data, error }) => { if (!active) return; if (error) setListError(error.message); else setMyCertificates((data ?? []) as typeof myCertificates); });
    return () => { active = false; };
  }, [profile?.id]);
  const verify = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setStatus('');
    if (!supabase) { setStatus('Certificate verification is available after Supabase is connected.'); setBusy(false); return; }
    const { data, error } = await supabase.rpc('verify_certificate', { p_certificate_id: certificateId.trim() });
    const certificate = Array.isArray(data) ? data[0] : null;
    if (error) setStatus(error.message);
    else if (!certificate) setStatus(tx('certificateNotFound'));
    else setStatus(`${tx('certificateValid')} ${certificate.learner_name} — ${certificate.program_title} (${new Date(certificate.issued_at).toLocaleDateString()}).`);
    setBusy(false);
  };
  return <div className="container page-container certificates-page"><div className="page-heading"><div className="eyebrow">{tx('learningMilestones').toUpperCase()}</div><h1>{tx('certificates')}</h1><p>{tx('certificateLead')}</p></div><div className="certificate-info-card"><div className="certificate-emblem"><Award size={36} /></div><div><div className="eyebrow">WIDER COMPLETION</div><h2>{tx('earnRecognition')}</h2><p>{tx('certificateDetails')}</p><Link to="/exams/sales" className="button button-primary">Professional Sales Examination <ArrowRight size={15} /></Link></div></div>
  {profile && <section className="my-certificates"><div className="section-heading compact-heading"><div><div className="eyebrow">MY ACHIEVEMENTS</div><h2>Earned certificates</h2></div></div>{listError && <div className="inline-alert alert-error">{listError}</div>}{myCertificates.length ? <div className="my-certificate-list">{myCertificates.map((item) => <article className="my-certificate-item" key={item.id}><Award size={22} /><div><strong>{item.program_title}</strong><span>{new Date(item.issued_at).toLocaleDateString()} · {item.score ?? '—'}%</span><small>{item.id}</small></div><Link className="button button-small button-secondary" to={`/certificate/${item.id}`}>View certificate</Link></article>)}</div> : <p className="muted">Your earned certificates will appear here after you pass an eligible WIDER assessment.</p>}</section>}
  <form className="verify-form" onSubmit={verify}><div className="eyebrow">{tx('publicVerification').toUpperCase()}</div><h2>{tx('certificateVerify')}</h2><div className="verify-input-row"><input value={certificateId} onChange={(e) => setCertificateId(e.target.value)} placeholder={tx('certificateId')} required /><button className="button button-primary" disabled={busy}>{busy ? tx('loading') : tx('verify')}</button></div>{status && <div className={`inline-alert ${status.includes('valid') || status.includes('haqiqiy') || status.includes('действителен') ? 'alert-success' : 'alert-info'}`}>{status}</div>}</form></div>;
}

export function VerifyCertificatePage() {
  const { id } = useParams();
  const { interfaceLanguage } = useAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const [status, setStatus] = useState('Checking certificate…');
  useEffect(() => {
    let active = true;
    if (!supabase || !id) { setStatus('Certificate verification is not configured yet.'); return () => { active = false; }; }
    supabase.rpc('verify_certificate', { p_certificate_id: id }).then(({ data, error }) => {
      if (!active) return;
      const certificate = Array.isArray(data) ? data[0] : null;
      if (error) setStatus(error.message);
      else if (!certificate) setStatus('Certificate not found or no longer valid.');
      else setStatus(`Valid WIDER certificate — ${certificate.learner_name}, ${certificate.program_title}, issued ${new Date(certificate.issued_at).toLocaleDateString()}.`);
    });
    return () => { active = false; };
  }, [id]);
  return <div className="container page-container"><div className="verify-result-card"><Award size={36} /><div className="eyebrow">WIDER CERTIFICATE CHECK</div><h1>{status}</h1><p>{tx('verifyExplainer')}</p><Link to="/certificates" className="inline-link">Back to certificates <ArrowRight size={14} /></Link></div></div>;
}
