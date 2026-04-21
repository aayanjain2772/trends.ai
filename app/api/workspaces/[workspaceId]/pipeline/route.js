import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getWorkspaceAccess } from '../../../../../lib/server/auth';
import { addPipelineItem } from '../../../../../lib/server/scans';
import { rateLimit, sanitizeTextInput } from '../../../../../lib/server/security';

const schema = z.object({
  trendId: z.string().uuid(),
  title: z.string().min(3),
  description: z.string().min(8),
});

export async function POST(request, { params }) {
  try {
    const limit = rateLimit(request, { key: 'pipeline-create', limit: 30 });
    if (!limit.allowed) return limit.response;
    const { workspaceId } = await params;
    const access = await getWorkspaceAccess(workspaceId);
    if (!access) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const payload = schema.parse(await request.json());
    const item = await addPipelineItem({
      workspaceId,
      trendId: payload.trendId,
      title: sanitizeTextInput(payload.title, 160),
      description: sanitizeTextInput(payload.description, 1200),
      ownerUserId: access.user.id,
    });
    return NextResponse.json({ item });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to add pipeline item.' }, { status: 400 });
  }
}
