import Link from 'next/link';
import { TrendeoLogo } from './brand-logo';

export function MarketingNav() {
  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 20, backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--line)' }}>
      <div
        className="page-shell"
        style={{ minHeight: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}
      >
        <Link href="/" aria-label="claire home">
          <TrendeoLogo compact />
        </Link>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link className="btn-secondary" href="/login">
            Log in
          </Link>
          <Link className="btn-primary" href="/signup">
            Start building
          </Link>
        </div>
      </div>
    </div>
  );
}
