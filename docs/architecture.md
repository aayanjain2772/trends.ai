# Trendeo AI Production Architecture

This repository currently contains a polished front-end prototype. To become a complete scalable monetizable SaaS, the product should move to a full-stack architecture with clear separation between:

1. Web application
2. Authentication and organizations
3. Billing and plan enforcement
4. Trend ingestion and normalization
5. AI reasoning and report generation
6. Notifications, analytics, and observability

## Recommended stack

- Frontend + server rendering: Next.js
- Database: Postgres
- Auth and storage: Supabase
- Billing: Stripe
- AI reasoning and summarization: OpenAI
- Background jobs: Inngest, Trigger.dev, or Supabase scheduled jobs
- Caching + queues later: Upstash Redis or managed Redis
- Hosting: Vercel for app, Supabase for DB/auth/storage

## High-level system

```text
User Browser
  -> Next.js App
      -> Supabase Auth
      -> Postgres
      -> Stripe
      -> Background job runner
            -> Source ingestion pipelines
            -> Trend scoring engine
            -> AI summarization / concept generation
            -> Alerts / report generation
```

## Core product modules

### 1. Identity and teams

- Users can sign up and authenticate
- Users belong to organizations
- Organizations have workspaces
- Workspaces own scans, saved trends, reports, alerts, and pipeline ideas
- Roles should support at least `owner`, `admin`, and `member`

### 2. Billing

- One Stripe customer per organization
- Subscription plans:
  - Starter
  - Growth
  - Enterprise
- Enforce monthly scan quotas, seat counts, export permissions, and data connector access by plan

### 3. Trend ingestion

Ingestion should not run in the request cycle. It should run through scheduled jobs and connector workers:

- News and research sources
- Reddit / communities
- Product launch sources
- Job postings
- Earnings calls and transcripts
- G2 / review signals
- Social and search trend sources

Each source item should be normalized into a common `signals` model with metadata for:

- source type
- credibility
- timestamp
- entity tags
- vector summary or embeddings later
- engagement / momentum

### 4. Trend scoring

Trend scoring should blend:

- signal freshness
- signal volume
- source credibility
- industry relevance
- business model relevance
- novelty
- monetization potential

The result should produce:

- ranked trends
- confidence score
- explanation of why the trend matters
- source evidence summary

### 5. AI reasoning layer

Use LLM calls only after deterministic filtering:

- summarize clusters of related signals
- explain relevance to a workspace
- generate innovation concepts
- draft analyst-style reports
- answer advisor questions with workspace context

Important rule:

- Do not let the model rank raw internet noise directly without retrieval and metadata filtering first

### 6. Reporting and alerts

- Trigger reports after scans complete
- Generate alerts when signal velocity spikes or confidence changes materially
- Support email and in-app notifications
- Add export later for PDF / CSV / slide summaries

## Scaling decisions

### Early stage

- Monolith Next.js app with API routes
- Supabase Postgres
- Supabase Auth
- Stripe subscriptions
- Scheduled jobs for ingestion

### Growth stage

- Move ingestion workers into dedicated services
- Add Redis cache and job queue
- Add read-optimized reporting tables / materialized views
- Add rate limiting and per-tenant quotas

### Enterprise stage

- Private customer connectors
- audit logs
- SSO
- row-level governance
- region-specific data handling if needed

## Security essentials

- Row-level security on all tenant-owned tables
- Stripe webhooks must verify signatures
- Admin-only service role usage on the server only
- Encrypt sensitive connector credentials
- Add audit log table before enterprise launch

## What “complete SaaS” means for this product

The product is not complete until it has:

- real auth
- real billing
- tenant data model
- real source ingestion
- real AI-backed reports
- job processing
- plan enforcement
- deployable infrastructure
- analytics and error monitoring

This file is the architecture contract for building that system.
