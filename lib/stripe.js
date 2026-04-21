import Stripe from 'stripe';
import { hasStripeEnv } from './env';

let stripeClient = null;

export function getStripeClient() {
  if (!hasStripeEnv()) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  return stripeClient;
}
