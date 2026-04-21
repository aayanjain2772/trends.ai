import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '../../../../lib/supabase/server';
import { runScanPipeline } from '../../../../lib/server/scans';

export async function POST() {
  try {
    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ processed: 1, demo: true });
    }

    const { data: jobs } = await admin
      .from('job_runs')
      .select('*')
      .eq('status', 'queued')
      .order('created_at', { ascending: true })
      .limit(5);

    for (const job of jobs || []) {
      await admin.from('job_runs').update({ status: 'running', started_at: new Date().toISOString() }).eq('id', job.id);

      if (job.job_type === 'scan_pipeline' && job.scan_id) {
        await runScanPipeline(job.scan_id);
      }
    }

    return NextResponse.json({ processed: (jobs || []).length });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unable to process jobs.' }, { status: 400 });
  }
}
