import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getWorkspaceAccess } from '../../../../../lib/server/auth';
import { assertScanAllowed, createScan, listWorkspaceResults, runScanPipeline } from '../../../../../lib/server/scans';
import { createAdminSupabaseClient } from '../../../../../lib/supabase/server';
import { createTraceId, rateLimit, sanitizeScanPayload } from '../../../../../lib/server/security';

export const maxDuration = 60;

const schema = z.object({
  query: z.string().min(3),
  dimensions: z.array(z.string()).default([]),
  horizons: z.array(z.string()).default([]),
  industry: z.string().min(2).optional(),
  businessType: z.string().min(2).optional(),
  focus: z.string().min(3).optional(),
  audience: z.string().min(2).optional(),
  companyStage: z.string().min(2).optional(),
  geography: z.string().min(2).optional(),
  sourcePipelines: z.array(z.string()).default([]),
  aiTools: z.array(z.string()).default([]),
});

export async function GET(request, { params }) {
  try {
    const limit = rateLimit(request, { key: 'scan-results', limit: 60 });
    if (!limit.allowed) return limit.response;
    const { workspaceId } = await params;
    const access = await getWorkspaceAccess(workspaceId);
    if (!access) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const results = await listWorkspaceResults(workspaceId);
    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to fetch results.' }, { status: 400 });
  }
}

export async function POST(request, { params }) {
  const traceId = createTraceId('scan');
  try {
    const limit = rateLimit(request, { key: 'scan-create', limit: 8 });
    if (!limit.allowed) return limit.response;
    const { workspaceId } = await params;
    const access = await getWorkspaceAccess(workspaceId);
    if (!access) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const payload = sanitizeScanPayload(schema.parse(await request.json()));

    if (access.workspace && access.workspace.id && (payload.industry || payload.businessType || payload.focus || payload.audience || payload.companyStage || payload.geography)) {
      const admin = createAdminSupabaseClient();
      if (admin) {
        await admin
          .from('workspaces')
          .update({
            industry: payload.industry || access.workspace.industry,
            business_type: payload.businessType || access.workspace.business_type,
            focus: [
              payload.focus,
              payload.audience,
              payload.companyStage,
              payload.geography,
              payload.sourcePipelines?.length ? `Sources: ${payload.sourcePipelines.join(', ')}` : '',
              payload.aiTools?.length ? `AI lenses: ${payload.aiTools.join(', ')}` : '',
            ].filter(Boolean).join(' | '),
          })
          .eq('id', workspaceId);
      }
    }

    const allowance = await assertScanAllowed({ organizationId: access.organization.id });

    if (!allowance.allowed) {
      return NextResponse.json({ error: allowance.reason }, { status: 403 });
    }

    const scan = await createScan({
      workspace: access.workspace,
      userId: access.user.id,
      query: payload.query,
      dimensions: payload.dimensions,
      horizons: payload.horizons,
      sourcePipelines: payload.sourcePipelines,
      aiTools: payload.aiTools,
      traceId,
    });

    const admin = createAdminSupabaseClient();
    if (admin) {
      await runScanPipeline(scan.id);
    }

    const latest = await listWorkspaceResults(workspaceId);
    return NextResponse.json(
      { traceId, scan: latest.scan || scan, results: latest.results || [], report: latest.report || null },
      { headers: { 'x-trace-id': traceId } }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to create scan.', traceId }, { status: 400, headers: { 'x-trace-id': traceId } });
  }
}
