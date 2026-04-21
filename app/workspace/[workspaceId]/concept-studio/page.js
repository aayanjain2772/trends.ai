import { ConceptStudioClient } from '../../../../components/concept-studio-client';
import { createAdminSupabaseClient } from '../../../../lib/supabase/server';
import { requireWorkspaceMembership } from '../../../../lib/server/auth';
import { getDemoSavedTrends } from '../../../../lib/server/demo-store';

export default async function ConceptStudioPage({ params }) {
  const { workspaceId } = await params;
  const access = await requireWorkspaceMembership(workspaceId);
  const admin = createAdminSupabaseClient();
  const savedTrends = admin
    ? (
        await admin
          .from('saved_trends')
          .select('id, trends(id, title, summary, metadata)')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false })
      ).data || []
    : getDemoSavedTrends();

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <div className="section-label">Concept Studio</div>
        <h1>Generate report-aware product concepts</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Concepts are generated from saved trends and recent signal evidence.
        </p>
      </div>
      <ConceptStudioClient workspace={access.workspace} savedTrends={savedTrends || []} />
    </div>
  );
}
