import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Menu, X, LayoutDashboard, BookOpen, Bot, CreditCard, UserRound, MessageSquare, Award, LogOut, Globe2, ChevronDown } from 'lucide-react';
import { Brand } from './Brand';
import { AuthDialog } from './AuthDialog';
import { useAuth } from '../context/AuthContext';
import { t, type Locale } from '../lib/i18n';

const navKeys = [
  { to: '/', key: 'home', icon: BookOpen },
  { to: '/departments', key: 'departments', icon: LayoutDashboard },
  { to: '/ai-tutor', key: 'aiTutor', icon: Bot },
  { to: '/pricing', key: 'pricing', icon: CreditCard },
  { to: '/about', key: 'about', icon: UserRound },
];

export type SiteOutletContext = { openAuth: () => void };

export function SiteLayout() {
  const { profile, interfaceLanguage, setInterfaceLanguage, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const tx = (key: string) => t(interfaceLanguage, key);
  const langNames: Record<Locale, string> = { en: 'EN', uz: 'UZ', ru: 'RU' };

  const handleSignOut = async () => {
    await signOut(); navigate('/'); setMobileOpen(false);
  };

  return <div className="app-shell">
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className={`main-nav ${mobileOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          {navKeys.map(({ to, key, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={15} /><span>{tx(key)}</span></NavLink>)}
          {profile && <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><LayoutDashboard size={15} /><span>{tx('dashboard')}</span></NavLink>}
          <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><MessageSquare size={15} /><span>{tx('contact')}</span></NavLink>
          {profile?.role === 'admin' && <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>{tx('admin')}</NavLink>}
        </nav>
        <div className="header-actions">
          <div className="language-menu-wrap">
            <button className="language-trigger" onClick={() => setLanguageOpen((v) => !v)} aria-expanded={languageOpen}><Globe2 size={15} /> {langNames[interfaceLanguage]} <ChevronDown size={13} /></button>
            {languageOpen && <div className="language-dropdown">{(['en', 'uz', 'ru'] as Locale[]).map((locale) => <button key={locale} className={interfaceLanguage === locale ? 'selected' : ''} onClick={() => { setInterfaceLanguage(locale); setLanguageOpen(false); }}>{locale === 'en' ? 'English' : locale === 'uz' ? 'O‘zbekcha' : 'Русский'}</button>)}</div>}
          </div>
          {profile ? <div className="profile-actions"><button className="profile-chip" onClick={() => navigate('/dashboard')}><span className="avatar">{(profile.full_name || 'W').slice(0, 1).toUpperCase()}</span><span className="profile-name">{profile.full_name || 'Learner'}</span></button><button className="icon-button signout-button" onClick={handleSignOut} title={tx('signOut')} aria-label={tx('signOut')}><LogOut size={16} /></button></div> : <button className="button button-primary header-cta" onClick={() => setAuthOpen(true)}>{tx('signIn')}</button>}
          <button className="icon-button mobile-menu-button" aria-label="Toggle menu" onClick={() => setMobileOpen((v) => !v)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {mobileOpen && <div className="mobile-nav-panel">{navKeys.map(({ to, key }) => <Link to={to} key={to} onClick={() => setMobileOpen(false)}>{tx(key)}</Link>)}{profile && <Link to="/dashboard" onClick={() => setMobileOpen(false)}>{tx('dashboard')}</Link>}<Link to="/feedback" onClick={() => setMobileOpen(false)}>{tx('feedback')}</Link></div>}
    </header>

    <main className="page-main" key={location.pathname}><Outlet context={{ openAuth: () => setAuthOpen(true) }} /></main>

    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block"><Brand /><p>{tx('footerLine')}</p><span className="footer-motto">{tx('motto')}</span></div>
        <div className="footer-links"><span className="footer-heading">Explore</span><Link to="/departments">{tx('departments')}</Link><Link to="/pricing">{tx('pricing')}</Link><Link to="/about">{tx('about')}</Link></div>
        <div className="footer-links"><span className="footer-heading">Learning</span><Link to="/dashboard">{tx('dashboard')}</Link><Link to="/ai-tutor">{tx('aiTutor')}</Link><Link to="/certificates">{tx('certificates')}</Link></div>
        <div className="footer-links"><span className="footer-heading">Community</span><Link to="/feedback">{tx('feedback')}</Link><Link to="/contact">{tx('contact')}</Link><a href="https://t.me/Widerfounder" target="_blank" rel="noreferrer">Telegram ↗</a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} WIDER. {tx('allRights')}</span><span>{tx('officialOnly')}</span></div>
    </footer>
    {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} />}
  </div>;
}

export function useOpenAuth() {
  return useOutletContext<SiteOutletContext>().openAuth;
}
