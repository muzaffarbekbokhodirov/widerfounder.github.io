import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Locale } from '../lib/i18n';
import type { Profile } from '../lib/types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  isDemo: boolean;
  isLoading: boolean;
  interfaceLanguage: Locale;
  explanationLanguage: Locale;
  setInterfaceLanguage: (locale: Locale) => void;
  setExplanationLanguage: (locale: Locale) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  enterDemo: () => void;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const readLocale = (key: string, fallback: Locale): Locale => {
  const value = localStorage.getItem(key);
  return value === 'en' || value === 'uz' || value === 'ru' ? value : fallback;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isDemo, setIsDemo] = useState(localStorage.getItem('wider-demo') === 'true');
  const [isLoading, setIsLoading] = useState(Boolean(supabase));
  const [interfaceLanguage, setInterfaceLanguageState] = useState<Locale>(() => readLocale('wider-interface-language', 'en'));
  const [explanationLanguage, setExplanationLanguageState] = useState<Locale>(() => readLocale('wider-explanation-language', 'en'));

  const fetchProfile = async (userId: string, email?: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) {
      console.error('Could not load profile:', error.message);
      return;
    }
    if (data) {
      const expired = data.plan === 'premium' && data.plan_expires_at && new Date(data.plan_expires_at).getTime() <= Date.now();
      const next: Profile = { ...data, plan: expired ? 'free' : data.plan, email: email ?? data.email } as Profile;
      setProfile(next);
      setInterfaceLanguageState(next.interface_language ?? 'en');
      setExplanationLanguageState(next.explanation_language ?? 'en');
      localStorage.setItem('wider-interface-language', next.interface_language ?? 'en');
      localStorage.setItem('wider-explanation-language', next.explanation_language ?? 'en');
    }
  };

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      if (isDemo) {
        setProfile({ id: 'demo-user', full_name: 'WIDER Learner', role: 'user', plan: 'free', interface_language: interfaceLanguage, explanation_language: explanationLanguage });
      }
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) await fetchProfile(data.session.user.id, data.session.user.email);
      setIsLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        // Defer the profile query to avoid doing another auth call inside this callback.
        window.setTimeout(() => { if (mounted) void fetchProfile(nextSession.user.id, nextSession.user.email); }, 0);
      } else {
        setProfile(null);
      }
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (isDemo && !session) {
      setProfile({ id: 'demo-user', full_name: 'WIDER Learner', role: 'user', plan: 'free', interface_language: interfaceLanguage, explanation_language: explanationLanguage });
    }
  }, [isDemo, session, interfaceLanguage, explanationLanguage]);

  const setInterfaceLanguage = (locale: Locale) => {
    setInterfaceLanguageState(locale);
    localStorage.setItem('wider-interface-language', locale);
    if (supabase && session?.user) void supabase.from('profiles').update({ interface_language: locale }).eq('id', session.user.id);
  };
  const setExplanationLanguage = (locale: Locale) => {
    setExplanationLanguageState(locale);
    localStorage.setItem('wider-explanation-language', locale);
    if (supabase && session?.user) void supabase.from('profiles').update({ explanation_language: locale }).eq('id', session.user.id);
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) throw new Error('Connect Supabase first.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setIsDemo(false); localStorage.removeItem('wider-demo');
  };
  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error('Connect Supabase first.');
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    if (error) throw error;
  };
  const signInWithGoogle = async () => {
    if (!supabase) throw new Error('Connect Supabase first.');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    if (error) throw error;
  };
  const signOut = async () => {
    if (supabase && session) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    setProfile(null); setSession(null); setIsDemo(false); localStorage.removeItem('wider-demo');
  };
  const enterDemo = () => {
    setIsDemo(true); localStorage.setItem('wider-demo', 'true');
    setProfile({ id: 'demo-user', full_name: 'WIDER Learner', role: 'user', plan: 'free', interface_language: interfaceLanguage, explanation_language: explanationLanguage });
  };
  const refreshProfile = async () => {
    if (session?.user) await fetchProfile(session.user.id, session.user.email);
  };

  const value = useMemo(() => ({ session, profile, isDemo, isLoading, interfaceLanguage, explanationLanguage, setInterfaceLanguage, setExplanationLanguage, signIn, signUp, signInWithGoogle, signOut, enterDemo, refreshProfile }), [session, profile, isDemo, isLoading, interfaceLanguage, explanationLanguage]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
