'use client';

import { useState } from 'react';

const plans = [
  { code: 'free_trial', name: 'B2C Free Trial', price: 'Free for 14 days', copy: 'For B2C users validating demand before paying.' },
  { code: 'starter', name: 'Starter', price: '$49 / month', copy: 'B2B starter plan for teams beginning structured trend scanning.' },
  { code: 'growth', name: 'Growth', price: '$99 / month', copy: 'Best for teams running scans, alerts, and reports regularly.' },
  { code: 'enterprise', name: 'Enterprise', price: 'Custom', copy: 'Contact sales for SSO, private connectors, and governance.' },
];

export function BillingPlans({ organizationId, demoMode = false }) {
  const [message, setMessage] = useState('');
  const [loadingPlan, setLoadingPlan] = useState('');

  async function startCheckout(planCode) {
    if (demoMode) {
      setMessage(`Demo mode: ${planCode} checkout is wired, but Stripe is not configured yet.`);
      return;
    }

    setLoadingPlan(planCode);
    setMessage('');

    const response = await fetch('/api/billing/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organizationId, planCode }),
    });
    const data = await response.json();
    setLoadingPlan('');

    if (!response.ok) {
      setMessage(data.error || 'Unable to start checkout.');
      return;
    }

    window.location.href = data.url;
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {plans.map((plan) => (
        <div key={plan.code} className="surface" style={{ padding: 24, display: 'grid', gap: 12 }}>
          <div className="section-label">{plan.name}</div>
          <div style={{ fontSize: '1.7rem', fontWeight: 800 }}>{plan.price}</div>
          <p className="muted">{plan.copy}</p>
          <button
            className="btn-primary"
            disabled={plan.code === 'enterprise' || loadingPlan === plan.code}
            onClick={() => startCheckout(plan.code)}
            type="button"
          >
            {loadingPlan === plan.code
              ? 'Redirecting...'
              : plan.code === 'enterprise'
                ? 'Contact sales'
                : plan.code === 'free_trial'
                  ? 'Start free trial'
                  : `Choose ${plan.name}`}
          </button>
        </div>
      ))}
      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
}
