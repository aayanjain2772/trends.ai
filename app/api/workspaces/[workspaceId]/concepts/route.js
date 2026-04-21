import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getWorkspaceAccess } from '../../../../../lib/server/auth';
import { generateConceptsForTrend } from '../../../../../lib/server/scans';
import { rateLimit } from '../../../../../lib/server/security';

const schema = z.object({
  trendId: z.string().uuid(),
});

export async function POST(request, { params }) {
  try {
    const limit = rateLimit(request, { key: 'concepts-create', limit: 12 });
    if (!limit.allowed) return limit.response;
    const { workspaceId } = await params;
    const access = await getWorkspaceAccess(workspaceId);
    if (!access) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const payload = schema.parse(await request.json());
    const concepts = await generateConceptsForTrend({
      workspaceId,
      trendId: payload.trendId,
    });
    return NextResponse.json({ concepts });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to generate concepts.' }, { status: 400 });
  }
}
