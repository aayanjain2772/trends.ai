import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserOrNull } from '../../../lib/server/auth';
import { createAdminSupabaseClient } from '../../../lib/supabase/server';
import { getDemoWorkspaceId } from '../../../lib/server/demo-store';
import { rateLimit, sanitizeTextInput } from '../../../lib/server/security';

const schema = z.object({
  organizationName: z.string().min(2),
  workspaceName: z.string().min(2),
  industry: z.string().min(2),
  businessType: z.string().min(2),
  focus: z.string().min(10),
});

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

export async function POST(request) {
  try {
    const limit = rateLimit(request, { key: 'onboarding-create', limit: 12 });
    if (!limit.allowed) return limit.response;
    if (!createAdminSupabaseClient()) {
      return NextResponse.json({ workspace: { id: getDemoWorkspaceId() } });
    }

    const user = await getUserOrNull();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const admin = createAdminSupabaseClient();
    const parsed = schema.parse(await request.json());
    const payload = {
      organizationName: sanitizeTextInput(parsed.organizationName, 120),
      workspaceName: sanitizeTextInput(parsed.workspaceName, 120),
      industry: sanitizeTextInput(parsed.industry, 160),
      businessType: sanitizeTextInput(parsed.businessType, 120),
      focus: sanitizeTextInput(parsed.focus, 1000),
    };

    const { data: organization, error: orgError } = await admin
      .from('organizations')
      .insert({
        name: payload.organizationName,
        slug: `${slugify(payload.organizationName)}-${Date.now().toString().slice(-6)}`,
      })
      .select('*')
      .single();

    if (orgError) throw orgError;

    const { error: memberError } = await admin.from('organization_members').insert({
      organization_id: organization.id,
      user_id: user.id,
      role: 'owner',
    });

    if (memberError) throw memberError;

    const { data: workspace, error: workspaceError } = await admin
      .from('workspaces')
      .insert({
        organization_id: organization.id,
        name: payload.workspaceName,
        industry: payload.industry,
        business_type: payload.businessType,
        focus: payload.focus,
      })
      .select('*')
      .single();

    if (workspaceError) throw workspaceError;

    return NextResponse.json({ organization, workspace });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to create workspace.' }, { status: 400 });
  }
}
