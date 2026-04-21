import { createAdminSupabaseClient } from '../supabase/server';
import { getPlan, inferPlanCode } from '../plans';
import { getDemoWorkspaceDashboard, isDemoWorkspace } from './demo-store';

export async function getWorkspaceDashboard(workspaceId) {
  if (!createAdminSupabaseClient() && isDemoWorkspace(workspaceId)) {
    return getDemoWorkspaceDashboard();
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return {
      savedTrends: [],
      pipeline: [],
      reports: [],
      alerts: [],
      scans: [],
      plan: getPlan('starter'),
    };
  }

  const [{ data: savedTrends }, { data: pipeline }, { data: reports }, { data: alerts }, { data: scans }, orgResult] =
    await Promise.all([
      admin
        .from('saved_trends')
        .select('id, created_at, trends(id, title, category, confidence_score, summary)')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(8),
      admin
        .from('pipeline_items')
        .select('id, title, description, stage, metadata, created_at')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(8),
      admin
        .from('reports')
        .select('id, title, summary, status, created_at, content')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(8),
      admin
        .from('alerts')
        .select('id, title, body, level, created_at')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(8),
      admin
        .from('scans')
        .select('id, status, query, created_at, completed_at')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(12),
      admin.from('workspaces').select('organization_id').eq('id', workspaceId).maybeSingle(),
    ]);

  let planCode = inferPlanCode({
    workspace: null,
    subscription: null,
    organizationCreatedAt: null,
  });
  if (orgResult?.data?.organization_id) {
    const { data: organization } = await admin
      .from('organizations')
      .select('created_at')
      .eq('id', orgResult.data.organization_id)
      .maybeSingle();

    const { data: workspaceMeta } = await admin
      .from('workspaces')
      .select('business_type')
      .eq('id', workspaceId)
      .maybeSingle();

    const { data: subscription } = await admin
      .from('subscriptions')
      .select('plan_code, status')
      .eq('organization_id', orgResult.data.organization_id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    planCode = inferPlanCode({
      workspace: workspaceMeta,
      subscription,
      organizationCreatedAt: organization?.created_at,
    });
  }

  return {
    savedTrends: savedTrends || [],
    pipeline: pipeline || [],
    reports: reports || [],
    alerts: alerts || [],
    scans: scans || [],
    plan: getPlan(planCode),
  };
}
