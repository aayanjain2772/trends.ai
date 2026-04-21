# Trendeo AI

Trendeo AI currently contains a polished front-end prototype plus a concrete production SaaS blueprint inside the repository.

## Current state

- Front-end product experience built in React
- Connected prototype flows for scans, saved trends, concepts, and dashboard management
- Production planning assets for auth, billing, database design, deployment, and monetization

## Run the current front end

```bash
npm install
npm start
```

Build:

```bash
npm run build
```

## Production SaaS assets now included

- Environment contract: `.env.example`
- Architecture blueprint: `docs/architecture.md`
- Execution roadmap: `docs/implementation-roadmap.md`
- Deployment plan: `docs/deployment.md`
- Monetization model: `docs/monetization.md`
- Initial Supabase/Postgres schema: `supabase/schema.sql`

## Recommended production stack

- Next.js
- Supabase Auth + Postgres
- Stripe Billing
- OpenAI for reasoning and report generation
- Background jobs for ingestion and async processing
- Vercel deployment

## Important note

This repository is not yet a complete production SaaS. It now has:

- a working UI prototype
- a defined scalable architecture
- a concrete schema and deployment direction

The next real implementation step is migrating this app from CRA into a Next.js full-stack codebase and wiring the schema, auth, billing, and APIs.
