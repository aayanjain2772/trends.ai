create extension if not exists "pgcrypto";

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  industry text,
  business_type text,
  focus text,
  created_at timestamptz not null default now()
);

create table if not exists public.billing_customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  stripe_subscription_id text not null unique,
  plan_code text not null check (plan_code in ('starter', 'growth', 'enterprise')),
  status text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  status text not null check (status in ('queued', 'running', 'completed', 'failed')),
  query text,
  dimensions jsonb not null default '[]'::jsonb,
  horizons jsonb not null default '[]'::jsonb,
  created_by uuid,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.trends (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text,
  summary text,
  confidence_score integer,
  monetization_score integer,
  novelty_score integer,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.scan_results (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  trend_id uuid not null references public.trends(id) on delete cascade,
  rank integer not null,
  relevance_score integer not null,
  explanation text,
  source_count integer not null default 0,
  created_at timestamptz not null default now(),
  unique (scan_id, trend_id)
);

create table if not exists public.signal_events (
  id uuid primary key default gen_random_uuid(),
  trend_id uuid references public.trends(id) on delete set null,
  source_name text not null,
  source_type text not null,
  source_url text,
  title text,
  content_excerpt text,
  credibility_score integer,
  momentum_score integer,
  published_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_trends (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  trend_id uuid not null references public.trends(id) on delete cascade,
  saved_by uuid,
  created_at timestamptz not null default now(),
  unique (workspace_id, trend_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  scan_id uuid references public.scans(id) on delete set null,
  title text not null,
  summary text,
  status text not null default 'ready' check (status in ('queued', 'ready', 'failed')),
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.pipeline_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  trend_id uuid references public.trends(id) on delete set null,
  title text not null,
  description text,
  stage text not null check (stage in ('idea', 'research', 'validation', 'pilot', 'launched')),
  owner_user_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  trend_id uuid references public.trends(id) on delete set null,
  level text not null check (level in ('info', 'medium', 'high')),
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_user_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.job_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces(id) on delete cascade,
  scan_id uuid references public.scans(id) on delete cascade,
  job_type text not null check (job_type in ('scan_pipeline', 'scheduled_ingestion', 'report_refresh')),
  status text not null check (status in ('queued', 'running', 'completed', 'failed')),
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

create or replace view public.organization_plan_status as
select
  o.id as organization_id,
  o.name,
  s.plan_code,
  s.status,
  s.current_period_end
from public.organizations o
left join public.subscriptions s on s.organization_id = o.id;

-- Row-level security should be enabled and backed by membership helper functions
-- once Supabase auth integration is wired into the application layer.
