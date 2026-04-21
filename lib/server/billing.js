import { getAppUrl } from '../env';
import { getPlanPriceId } from '../plans';
import { getStripeClient } from '../stripe';
import { createAdminSupabaseClient } from '../supabase/server';

export async function createCheckoutSession({ organizationId, organizationName, planCode, customerEmail }) {
  const stripe = getStripeClient();
  if (!stripe) throw new Error('Stripe is not configured.');

  const priceId = getPlanPriceId(planCode);
  if (!priceId) throw new Error('This plan is not self-serve.');

  const admin = createAdminSupabaseClient();
  const { data: existingCustomer } = await admin
    .from('billing_customers')
    .select('stripe_customer_id')
    .eq('organization_id', organizationId)
    .maybeSingle();

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: existingCustomer?.stripe_customer_id || undefined,
    customer_email: existingCustomer?.stripe_customer_id ? undefined : customerEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: {
      organizationId,
      planCode,
      organizationName,
    },
    success_url: `${getAppUrl()}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getAppUrl()}/billing/cancelled`,
  });

  return session;
}

export async function syncSubscriptionFromStripe(subscription) {
  const admin = createAdminSupabaseClient();
  const organizationId = subscription.metadata?.organizationId;
  if (!organizationId) return;

  await admin.from('subscriptions').upsert({
    organization_id: organizationId,
    stripe_subscription_id: subscription.id,
    plan_code: subscription.metadata?.planCode || 'starter',
    status: subscription.status,
    current_period_start: subscription.items.data[0]?.current_period_start
      ? new Date(subscription.items.data[0].current_period_start * 1000).toISOString()
      : null,
    current_period_end: subscription.items.data[0]?.current_period_end
      ? new Date(subscription.items.data[0].current_period_end * 1000).toISOString()
      : null,
    cancel_at_period_end: subscription.cancel_at_period_end || false,
  });
}

export async function syncCheckoutCustomer(session) {
  const admin = createAdminSupabaseClient();
  const organizationId = session.metadata?.organizationId;
  if (!organizationId || !session.customer) return;

  await admin.from('billing_customers').upsert({
    organization_id: organizationId,
    stripe_customer_id: String(session.customer),
  });
}
