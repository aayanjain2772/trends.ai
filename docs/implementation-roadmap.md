# Trendeo AI Build Roadmap

This is the execution order for converting the current repository into a production SaaS.

## Phase 1: Foundation

- Migrate from CRA to Next.js app router
- Add Supabase project and Postgres schema
- Add auth flows: signup, login, password reset
- Add organization and workspace creation
- Add protected dashboard routes
- Add Stripe checkout + webhook handling
- Add plan limits middleware

## Phase 2: Core product backend

- Replace `src/data/mockData.js` with database-backed services
- Add `scans`, `saved_trends`, `reports`, `pipeline_items`, and `alerts` APIs
- Add scan execution job runner
- Add report generation pipeline
- Add source evidence model

## Phase 3: Trend ingestion engine

- Build connector adapters per source type
- Normalize source data into `signal_events`
- Add source credibility scoring
- Add entity tagging and industry tagging
- Add deduplication and clustering

## Phase 4: AI layer

- Add retrieval + prompt pipeline
- Summarize trend clusters with citations
- Generate concepts tied to workspace context
- Add advisor chat with server-side context assembly
- Add analyst reports and email summaries

## Phase 5: Monetization and scale

- Add plan gating
- Add seat management
- Add usage metering
- Add enterprise onboarding path
- Add admin dashboard and support tooling

## Phase 6: GTM and trust

- Analytics
- Sentry
- onboarding flows
- waitlist / demos
- SEO landing pages
- legal pages: privacy, terms, billing

## Recommended build order inside the codebase

1. Create `/app`, `/lib`, `/components`, `/server`, `/supabase`
2. Build auth and org setup
3. Build DB-backed dashboard shell
4. Replace one feature at a time:
   - scans
   - saved trends
   - concepts
   - pipeline
   - reports
5. Add Stripe and plan enforcement
6. Add ingestion jobs
7. Add OpenAI reasoning and citations

## Definition of done for launch

The first paid production launch should require:

- A user can sign up
- A team can pay
- A paid team can run scans
- Scan results persist in DB
- Reports show source-backed evidence
- Concept generation uses workspace context
- Alerts are generated automatically
- Admin can inspect billing and system health
