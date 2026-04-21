import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { getStripeClient } from '../../../../lib/stripe';
import { syncCheckoutCustomer, syncSubscriptionFromStripe } from '../../../../lib/server/billing';

export async function POST(request) {
  const stripe = getStripeClient();
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Stripe webhook is not configured.' }, { status: 503 });
  }

  const signature = (await headers()).get('stripe-signature');
  const body = await request.text();

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    await syncCheckoutCustomer(event.data.object);
  }

  if (
    event.type === 'customer.subscription.created' ||
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted'
  ) {
    await syncSubscriptionFromStripe(event.data.object);
  }

  return NextResponse.json({ received: true });
}
