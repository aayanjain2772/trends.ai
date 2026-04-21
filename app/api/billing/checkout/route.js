import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserOrNull } from '../../../../lib/server/auth';
import { createAdminSupabaseClient } from '../../../../lib/supabase/server';
import { createCheckoutSession } from '../../../../lib/server/billing';

const schema = z.object({
  organizationId: z.string().uuid(),
  planCode: z.enum(['starter', 'growth']),
});

export async function POST(request) {
  try {
    if (!createAdminSupabaseClient()) {
      return NextResponse.json({ url: `/billing/success?demo=1` });
    }

    const user = await getUserOrNull();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const payload = schema.parse(await request.json());
    const admin = createAdminSupabaseClient();

    const { data: membership } = await admin
      .from('organization_members')
      .select('role, organization_id, organizations(name)')
      .eq('organization_id', payload.organizationId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!membership) {
      return NextResponse.json({ error: 'You do not belong to this organization.' }, { status: 403 });
    }

    const session = await createCheckoutSession({
      organizationId: payload.organizationId,
      organizationName: membership.organizations.name,
      planCode: payload.planCode,
      customerEmail: user.email,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to start checkout.' }, { status: 400 });
  }
}
