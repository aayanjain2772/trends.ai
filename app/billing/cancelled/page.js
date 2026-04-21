import Link from 'next/link';

export default function BillingCancelledPage() {
  return (
    <div className="page-shell" style={{ padding: '48px 0' }}>
      <div className="surface" style={{ padding: 28, maxWidth: 720 }}>
        <div className="section-label">Billing</div>
        <h1>Checkout cancelled</h1>
        <p className="muted" style={{ marginTop: 10 }}>
          No changes were made to your subscription. You can return to billing and try again whenever you are ready.
        </p>
        <Link className="btn-secondary" href="/" style={{ display: 'inline-flex', marginTop: 18 }}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
