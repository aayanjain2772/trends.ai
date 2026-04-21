export const PLANS = {
  free_trial: {
    code: 'free_trial',
    name: 'B2C Free Trial',
    priceLabel: 'Free for 14 days',
    scanLimit: 40,
    seats: 1,
    exports: false,
    alerts: true,
  },
  starter: {
    code: 'starter',
    name: 'Starter',
    priceLabel: '$49 / month',
    scanLimit: 25,
    seats: 1,
    exports: false,
    alerts: true,
  },
  growth: {
    code: 'growth',
    name: 'Growth',
    priceLabel: '$99 / month',
    scanLimit: 500,
    seats: 5,
    exports: true,
    alerts: true,
  },
  enterprise: {
    code: 'enterprise',
    name: 'Enterprise',
    priceLabel: 'Custom',
    scanLimit: 5000,
    seats: 100,
    exports: true,
    alerts: true,
  },
};

export function getPlan(code) {
  return PLANS[code] || PLANS.starter;
}

export function inferPlanCode({ workspace, subscription, organizationCreatedAt }) {
  if (subscription?.plan_code) return subscription.plan_code;

  const businessType = (workspace?.business_type || '').toLowerCase();
  if (businessType.includes('b2c')) {
    const createdAt = organizationCreatedAt ? new Date(organizationCreatedAt) : new Date();
    const ageInDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return ageInDays <= 14 ? 'free_trial' : 'starter';
  }

  return 'starter';
}

export function getPlanPriceId(code) {
  if (code === 'starter') return process.env.STRIPE_PRICE_STARTER_MONTHLY;
  if (code === 'growth') return process.env.STRIPE_PRICE_GROWTH_MONTHLY;
  return null;
}
