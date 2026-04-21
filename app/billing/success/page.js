import Link from 'next/link';

export default function BillingSuccessPage() {
  return (
    <div className="page-shell" style={{ padding: '48px 0' }}>
      <div className="surface" style={{ padding: 28, maxWidth: 720 }}>
        <div className="section-label">Billing</div>
        <h1>Checkout complete</h1>
        <p className="muted" style={{ marginTop: 10 }}>
          Stripe has redirected back successfully. Once the webhook sync completes, your organization subscription will update in the database.
        </p>
        <Link className="btn-primary" href="/onboarding" style={{ display: 'inline-flex', marginTop: 18 }}>
          Continue
        </Link>
      </div>
    </div>
  );
}
