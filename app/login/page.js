import Link from 'next/link';
import { AuthForm } from '../../components/auth-form';
import { MarketingNav } from '../../components/marketing-nav';
import { hasSupabaseEnv } from '../../lib/env';
import { getDemoWorkspaceId } from '../../lib/server/demo-store';

export default function LoginPage() {
  return (
    <div>
      <MarketingNav />
      <div className="page-shell" style={{ padding: '40px 0 56px', display: 'grid', gap: 20, maxWidth: 620 }}>
        <div>
          <div className="section-label">Login</div>
          <h1>Access your claire workspace</h1>
          <p className="muted" style={{ marginTop: 8 }}>
            Log in to manage scans, concepts, billing, and source-backed reports.
          </p>
        </div>
        {hasSupabaseEnv() ? (
          <div style={{ display: 'grid', gap: 14 }}>
            <AuthForm mode="login" />
            <Link className="btn-primary" href="/demo" style={{ textAlign: 'center' }}>
              Enter demo workspace
            </Link>
            <p className="muted" style={{ margin: 0 }}>
              Use this for demos if email/password auth is being fussy.
            </p>
          </div>
        ) : (
          <div className="surface" style={{ padding: 28, display: 'grid', gap: 16 }}>
            <div className="section-label">Demo mode</div>
            <h3>Use the full product without setup</h3>
            <p className="muted">Supabase is not connected yet, so the app is running in built-in demo mode with a sample workspace.</p>
            <Link className="btn-primary" href={`/workspace/${getDemoWorkspaceId()}/dashboard`}>
              Enter demo workspace
            </Link>
          </div>
        )}
        <p className="muted">
          Need an account? <Link href="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
