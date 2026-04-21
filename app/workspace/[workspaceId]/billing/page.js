import { BillingPlans } from '../../../../components/billing-plans';
import { hasStripeEnv } from '../../../../lib/env';
import { requireWorkspaceMembership } from '../../../../lib/server/auth';

export default async function BillingPage({ params }) {
  const { workspaceId } = await params;
  const access = await requireWorkspaceMembership(workspaceId);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <div className="section-label">Billing</div>
        <h1>Monetize with subscriptions</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Stripe checkout and webhook syncing are wired for organization-based subscription management.
        </p>
      </div>
      <BillingPlans organizationId={access.organization.id} demoMode={!hasStripeEnv()} />
    </div>
  );
}
