import { ArrowRight, ArrowUpRight, BookOpenCheck, Globe2, Layers3, Sparkles, Target, GraduationCap, Bot, Handshake, BrainCircuit, Users, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { useOpenAuth } from '../components/SiteLayout';
import { t } from '../lib/i18n';

const iconMap: Record<string, typeof GraduationCap> = { Languages: Globe2, Bot, Handshake, BrainCircuit, Users, Rocket };

export function HomePage() {
  const { interfaceLanguage } = useAuth();
  const { departments, courses } = useLearning();
  const openAuth = useOpenAuth();
  const tx = (key: string) => t(interfaceLanguage, key);
  const features = [
    { icon: BookOpenCheck, title: tx('officialSources'), text: tx('officialSourcesText') },
    { icon: Globe2, title: tx('multilingual'), text: tx('multilingualText') },
    { icon: Target, title: tx('practical'), text: tx('practicalText') },
    { icon: Sparkles, title: tx('aiSupport'), text: tx('aiSupportText') },
  ];

  return <>
    <section className="hero-section container">
      <div className="hero-copy">
        <div className="hero-kicker"><span className="pulse-dot" /> {tx('newWay').toUpperCase()}</div>
        <h1>{tx('heroTitle')}</h1>
        <p className="hero-description">{tx('heroText')}</p>
        <div className="hero-actions"><button className="button button-primary button-large" onClick={openAuth}>{tx('getStarted')} <ArrowRight size={17} /></button><Link className="button button-secondary button-large" to="/departments">{tx('explore')} <ArrowUpRight size={16} /></Link></div>
        <div className="hero-motto">{tx('motto')}</div>
      </div>
      <div className="hero-art" aria-label="WIDER learning pathways illustration">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
        <div className="hero-core"><img src="/wider-logo.svg" alt="WIDER logo mark" /><span>WIDER</span><small>LEARNING PLATFORM</small></div>
        <div className="orbit-node node-one"><Globe2 size={19} /><span>{tx('languages').toUpperCase()}</span></div>
        <div className="orbit-node node-two"><Bot size={19} /><span>{tx('ai').toUpperCase()}</span></div>
        <div className="orbit-node node-three"><Rocket size={19} /><span>{tx('entrepreneurship').toUpperCase()}</span></div>
        <div className="orbit-node node-four"><BrainCircuit size={19} /><span>{tx('firstPrinciples').toUpperCase()}</span></div>
        <div className="hero-glow" />
      </div>
      <div className="hero-bottom-note"><span>01 / {tx('learn').toUpperCase()}</span><span>02 / {tx('practise').toUpperCase()}</span><span>03 / {tx('apply').toUpperCase()}</span></div>
    </section>

    <section className="trust-strip"><div className="container trust-inner"><div><strong>6</strong><span>{tx('learningDepartments')}</span></div><div><strong>7</strong><span>{tx('foreignLanguages')}</span></div><div><strong>3</strong><span>{tx('platformLanguages')}</span></div><div><strong>1</strong><span>{tx('onePlace')}</span></div></div></section>

    <section className="section container" id="departments">
      <div className="section-heading"><div><div className="eyebrow">{tx('learningMap').toUpperCase()}</div><h2>{tx('departmentsTitle')}</h2><p>{tx('departmentsText')}</p></div><Link to="/departments" className="inline-link">{tx('viewAllPrograms')} <ArrowUpRight size={16} /></Link></div>
      <div className="department-grid">
        {departments.map((department, index) => {
          const Icon = iconMap[department.icon] ?? GraduationCap;
          const courseCount = courses.filter((course) => course.department_id === department.id).length;
          return <Link to={`/departments/${department.slug}`} className={`department-card department-card-${index + 1}`} key={department.id}>
            <div className="department-card-top"><span className="department-index">0{index + 1}</span><span className="department-icon"><Icon size={21} /></span></div>
            <div><h3>{department.title[interfaceLanguage]}</h3><p>{department.description[interfaceLanguage]}</p></div>
            <div className="department-card-bottom"><span>{courseCount} {tx('courses').toLowerCase()}</span><ArrowUpRight size={18} /></div>
          </Link>;
        })}
      </div>
    </section>

    <section className="section section-dark-band"><div className="container"><div className="section-heading"><div><div className="eyebrow">{tx('widerApproach').toUpperCase()}</div><h2>{tx('featuresTitle')}</h2></div><div className="section-side-note">{tx('officialOnly')}</div></div><div className="feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="feature-card" key={title}><span className="feature-index">0{index + 1}</span><div className="feature-icon"><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

    <section className="cta-section container"><div className="cta-card"><div className="cta-orb" /><div className="eyebrow">{tx('yourJourney').toUpperCase()}</div><h2>{tx('makeNextStep')}</h2><p>{tx('ctaText')}</p><button className="button button-primary button-large" onClick={openAuth}>{tx('getStarted')} <ArrowRight size={17} /></button><span className="cta-watermark">W</span></div></section>
  </>;
}
