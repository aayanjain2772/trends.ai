# Deployment and Scaling Plan

## Recommended production setup

### Application

- Deploy the web app on Vercel
- Use preview deployments for branches
- Keep environment variables in Vercel project settings

### Database and auth

- Use Supabase Postgres
- Enable row-level security
- Use Supabase Auth for email/password and magic links first

### Billing

- Use Stripe Checkout and Stripe Billing
- Host webhook endpoint in Next.js server routes

### Jobs

- Use Trigger.dev or Inngest for:
  - scheduled ingestion
  - async scan execution
  - alert generation
  - report generation

### Monitoring

- Sentry for errors
- PostHog for product analytics
- Uptime monitor for critical endpoints

## Environments

Create at least:

- local
- staging
- production

Do not share Stripe or Supabase projects between staging and production.

## Minimum operational checklist

- SSL enabled
- domain configured
- backups configured
- webhook retry visibility
- secrets rotation process
- admin email alerts

## Early scaling bottlenecks to expect

- ingestion jobs taking too long
- duplicate signal processing
- expensive LLM usage
- report generation latency
- tenant isolation mistakes

## Cost discipline

Start with:

- Vercel Pro
- Supabase Pro
- Stripe standard setup
- one background job system

Delay:

- Kubernetes
- microservices
- custom queue infrastructure

Keep the architecture boring until real customer usage demands more.
