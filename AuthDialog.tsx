import { useState, type FormEvent } from 'react';
import { X, Mail, LockKeyhole, UserRound, Chrome } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';

export function AuthDialog({ onClose }: { onClose: () => void }) {
  const { interfaceLanguage, signIn, signUp, signInWithGoogle, enterDemo } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const tx = (key: string) => t(interfaceLanguage, key);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'signup') {
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.');
        await signUp(email, password, name.trim());
        setNotice('Account request created. Check your email if email confirmation is enabled, then sign in.');
        setMode('signin');
      } else {
        await signIn(email, password); onClose();
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Authentication failed.'); }
    finally { setBusy(false); }
  };

  const google = async () => {
    setBusy(true); setError('');
    try { await signInWithGoogle(); } catch (err) { setError(err instanceof Error ? err.message : 'Google sign-in failed.'); }
    finally { setBusy(false); }
  };

  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
      <div className="auth-logo"><img src="/wider-logo.svg" alt="WIDER" /></div>
      <div className="eyebrow">WIDER LEARNING</div>
      <h2 id="auth-title">{mode === 'signup' ? tx('signUpTitle') : tx('signInTitle')}</h2>
      <p className="muted auth-description">{tx('authHint')}</p>
      <button className="button button-secondary button-full" onClick={google} disabled={busy}><Chrome size={17} /> {tx('continueGoogle')}</button>
      <div className="separator"><span>{tx('or')}</span></div>
      <form onSubmit={handleSubmit} className="stack-form">
        {mode === 'signup' && <label className="field"><span>{tx('fullName')}</span><div className="input-wrap"><UserRound size={16} /><input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" placeholder="Your name" /></div></label>}
        <label className="field"><span>{tx('email')}</span><div className="input-wrap"><Mail size={16} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" /></div></label>
        <label className="field"><span>{tx('password')}</span><div className="input-wrap"><LockKeyhole size={16} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 8 characters" /></div></label>
        {error && <div className="inline-alert alert-error">{error}</div>}
        {notice && <div className="inline-alert alert-success">{notice}</div>}
        <button className="button button-primary button-full" type="submit" disabled={busy}>{busy ? tx('loading') : mode === 'signup' ? tx('signUp') : tx('signIn')}</button>
      </form>
      <div className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to WIDER?'} <button className="text-button" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); setNotice(''); }}>{mode === 'signup' ? tx('signIn') : tx('signUp')}</button></div>
      <div className="demo-divider"><span>Preview the platform</span></div>
      <button className="button button-quiet button-full" onClick={() => { enterDemo(); onClose(); }}>{tx('demoMode')} <span aria-hidden="true">↗</span></button>
      <p className="tiny-note">Demo progress is stored only in this browser. Real account features require Supabase setup.</p>
    </section>
  </div>;
}
