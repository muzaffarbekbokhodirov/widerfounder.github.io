import { Link } from 'react-router-dom';

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to="/" className={`brand ${compact ? 'brand-compact' : ''}`} aria-label="WIDER home">
    <img src="/wider-logo.svg" alt="" className="brand-mark" />
    <span className="brand-name">WIDER<span className="brand-period">.</span></span>
  </Link>;
}
