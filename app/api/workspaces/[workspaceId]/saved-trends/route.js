import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getWorkspaceAccess } from '../../../../../lib/server/auth';
import { saveTrendToWorkspace } from '../../../../../lib/server/scans';
import { rateLimit } from '../../../../../lib/server/security';

const schema = z.object({
  trendId: z.string().uuid(),
});

export async function POST(request, { params }) {
  try {
    const limit = rateLimit(request, { key: 'saved-trends-create', limit: 40 });
    if (!limit.allowed) return limit.response;
    const { workspaceId } = await params;
    const access = await getWorkspaceAccess(workspaceId);
    if (!access) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const payload = schema.parse(await request.json());
    const saved = await saveTrendToWorkspace({
      workspaceId,
      trendId: payload.trendId,
      userId: access.user.id,
    });

    return NextResponse.json({ saved });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to save trend.' }, { status: 400 });
  }
}
