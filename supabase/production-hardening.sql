-- Production hardening pass for Trendeo.
-- Run after schema.sql and seed.sql. These statements are safe to re-run.

create index if not exists idx_organization_members_user_id
  on public.organization_members(user_id);

create index if not exists idx_organization_members_organization_id
  on public.organization_members(organization_id);

create index if not exists idx_workspaces_organization_id
  on public.workspaces(organization_id);

create index if not exists idx_scans_workspace_created
  on public.scans(workspace_id, created_at desc);

create index if not exists idx_scan_results_scan_rank
  on public.scan_results(scan_id, rank);

create index if not exists idx_signal_events_trend_published
  on public.signal_events(trend_id, published_at desc);

create index if not exists idx_saved_trends_workspace_created
  on public.saved_trends(workspace_id, created_at desc);

create index if not exists idx_reports_workspace_created
  on public.reports(workspace_id, created_at desc);

create index if not exists idx_reports_scan_created
  on public.reports(scan_id, created_at desc);

create index if not exists idx_pipeline_items_workspace_created
  on public.pipeline_items(workspace_id, created_at desc);

create index if not exists idx_alerts_workspace_created
  on public.alerts(workspace_id, created_at desc);

create index if not exists idx_job_runs_status_created
  on public.job_runs(status, created_at);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.workspaces enable row level security;
alter table public.billing_customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.scans enable row level security;
alter table public.trends enable row level security;
alter table public.scan_results enable row level security;
alter table public.signal_events enable row level security;
alter table public.saved_trends enable row level security;
alter table public.reports enable row level security;
alter table public.pipeline_items enable row level security;
alter table public.alerts enable row level security;
alter table public.audit_logs enable row level security;
alter table public.job_runs enable row level security;

create or replace function public.is_org_member(target_organization_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = target_organization_id
      and om.user_id = auth.uid()
  );
$$;

create or replace function public.can_access_workspace(target_workspace_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.workspaces w
    join public.organization_members om on om.organization_id = w.organization_id
    where w.id = target_workspace_id
      and om.user_id = auth.uid()
  );
$$;

drop policy if exists "members can read organizations" on public.organizations;
create policy "members can read organizations"
  on public.organizations for select
  using (public.is_org_member(id));

drop policy if exists "members can read organization memberships" on public.organization_members;
create policy "members can read organization memberships"
  on public.organization_members for select
  using (public.is_org_member(organization_id));

drop policy if exists "members can read workspaces" on public.workspaces;
create policy "members can read workspaces"
  on public.workspaces for select
  using (public.is_org_member(organization_id));

drop policy if exists "members can read billing customers" on public.billing_customers;
create policy "members can read billing customers"
  on public.billing_customers for select
  using (public.is_org_member(organization_id));

drop policy if exists "members can read subscriptions" on public.subscriptions;
create policy "members can read subscriptions"
  on public.subscriptions for select
  using (public.is_org_member(organization_id));

drop policy if exists "authenticated users can read trend catalog" on public.trends;
create policy "authenticated users can read trend catalog"
  on public.trends for select
  to authenticated
  using (true);

drop policy if exists "members can read scans" on public.scans;
create policy "members can read scans"
  on public.scans for select
  using (public.can_access_workspace(workspace_id));

drop policy if exists "members can read scan results" on public.scan_results;
create policy "members can read scan results"
  on public.scan_results for select
  using (
    exists (
      select 1
      from public.scans s
      where s.id = scan_id
        and public.can_access_workspace(s.workspace_id)
    )
  );

drop policy if exists "authenticated users can read signal events" on public.signal_events;
create policy "authenticated users can read signal events"
  on public.signal_events for select
  to authenticated
  using (true);

drop policy if exists "members can read saved trends" on public.saved_trends;
create policy "members can read saved trends"
  on public.saved_trends for select
  using (public.can_access_workspace(workspace_id));

drop policy if exists "members can read reports" on public.reports;
create policy "members can read reports"
  on public.reports for select
  using (public.can_access_workspace(workspace_id));

drop policy if exists "members can read pipeline items" on public.pipeline_items;
create policy "members can read pipeline items"
  on public.pipeline_items for select
  using (public.can_access_workspace(workspace_id));

drop policy if exists "members can read alerts" on public.alerts;
create policy "members can read alerts"
  on public.alerts for select
  using (public.can_access_workspace(workspace_id));
