import Link from 'next/link';
import { AuthForm } from '../../components/auth-form';
import { MarketingNav } from '../../components/marketing-nav';
import { hasSupabaseEnv } from '../../lib/env';
import { getDemoWorkspaceId } from '../../lib/server/demo-store';

export default function SignupPage() {
  return (
    <div>
      <MarketingNav />
      <div className="page-shell" style={{ padding: '40px 0 56px', display: 'grid', gap: 20, maxWidth: 620 }}>
        <div>
          <div className="section-label">Sign up</div>
          <h1>Create your SaaS account</h1>
          <p className="muted" style={{ marginTop: 8 }}>
            Start with auth, onboarding, and workspace setup, then connect billing and data sources.
          </p>
        </div>
        {hasSupabaseEnv() ? (
          <AuthForm mode="signup" />
        ) : (
          <div className="surface" style={{ padding: 28, display: 'grid', gap: 16 }}>
            <div className="section-label">Demo mode</div>
            <h3>Try the product immediately</h3>
            <p className="muted">You can use a built-in workspace demo right now, then connect real auth later.</p>
            <Link className="btn-primary" href={`/workspace/${getDemoWorkspaceId()}/dashboard`}>
              Open demo
            </Link>
          </div>
        )}
        <p className="muted">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
