import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createAdminSupabaseClient, createServerSupabaseClient } from '../supabase/server';
import { hasSupabaseAdminEnv, hasSupabaseEnv } from '../env';
import { getDemoAccess, getDemoWorkspaceId, isDemoWorkspace } from './demo-store';

const LIVE_DEMO_WORKSPACE_ID = '8ecd356c-66eb-42ae-abc6-cfa3b079387d';

async function hasDemoSession() {
  const cookieStore = await cookies();
  return cookieStore.get('trendeo_demo')?.value === '1';
}

export function getLiveDemoWorkspaceId() {
  return process.env.NEXT_PUBLIC_DEMO_WORKSPACE_ID || LIVE_DEMO_WORKSPACE_ID;
}

export async function getCurrentUser() {
  if (await hasDemoSession()) return getDemoAccess().user;
  if (!hasSupabaseEnv()) return getDemoAccess().user;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  return data.user || null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function getUserOrNull() {
  return getCurrentUser();
}

export async function getMemberships(userId) {
  if (!hasSupabaseAdminEnv()) {
    const demo = getDemoAccess();
    return [
      {
        organization_id: demo.organization.id,
        role: 'owner',
        organizations: { name: demo.organization.name, slug: demo.organization.slug },
        workspaces: [{ id: demo.workspace.id, name: demo.workspace.name }],
      },
    ];
  }
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from('organization_members')
    .select('organization_id, role, organizations(name, slug), workspaces(id, name)')
    .eq('user_id', userId);

  if (error) return [];
  return data || [];
}

export async function getFirstWorkspaceForUser(userId) {
  if (await hasDemoSession()) return { id: getLiveDemoWorkspaceId(), name: 'Demo Trend Lab' };
  if (!hasSupabaseAdminEnv()) return { id: getDemoWorkspaceId(), name: getDemoAccess().workspace.name };
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle();

  if (!data?.organization_id) return null;

  const { data: workspace } = await admin
    .from('workspaces')
    .select('id, name')
    .eq('organization_id', data.organization_id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  return workspace || null;
}

export async function getWorkspaceAccess(workspaceId) {
  if (await hasDemoSession() && workspaceId === getLiveDemoWorkspaceId()) {
    const admin = createAdminSupabaseClient();
    if (admin) {
      const { data: workspace } = await admin
        .from('workspaces')
        .select('id, name, industry, business_type, focus, organization_id')
        .eq('id', workspaceId)
        .maybeSingle();

      if (workspace) {
        const { data: organization } = await admin
          .from('organizations')
          .select('id, name, slug')
          .eq('id', workspace.organization_id)
          .maybeSingle();

        return {
          user: getDemoAccess().user,
          workspace,
          organization: organization || getDemoAccess().organization,
          membership: { id: 'demo-membership', role: 'owner' },
        };
      }
    }
  }

  const user = await getCurrentUser();
  if (!user) return null;

  if (!hasSupabaseAdminEnv()) {
    if (isDemoWorkspace(workspaceId)) return getDemoAccess();
    return null;
  }

  const admin = createAdminSupabaseClient();
  const { data: workspace } = await admin
    .from('workspaces')
    .select('id, name, industry, business_type, focus, organization_id')
    .eq('id', workspaceId)
    .maybeSingle();

  if (!workspace) return null;

  const { data: membership } = await admin
    .from('organization_members')
    .select('id, role')
    .eq('organization_id', workspace.organization_id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (!membership) return null;

  const { data: organization } = await admin
    .from('organizations')
    .select('id, name, slug')
    .eq('id', workspace.organization_id)
    .maybeSingle();

  return { user, workspace, organization, membership };
}

export async function requireWorkspaceMembership(workspaceId) {
  const access = await getWorkspaceAccess(workspaceId);
  if (!access?.user) redirect('/login');
  if (!access?.workspace || !access?.membership) redirect('/onboarding');
  return access;
}
