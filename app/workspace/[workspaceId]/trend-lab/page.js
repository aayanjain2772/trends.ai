import { TrendLabClient } from '../../../../components/trend-lab-client';
import { requireWorkspaceMembership } from '../../../../lib/server/auth';
import { listWorkspaceResults } from '../../../../lib/server/scans';

export default async function TrendLabPage({ params }) {
  const { workspaceId } = await params;
  const access = await requireWorkspaceMembership(workspaceId);
  const initialResults = await listWorkspaceResults(workspaceId);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <div className="section-label">Trend Lab</div>
        <h1>Run source-backed scans</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          Scrape multiple public sources, cluster the signals into trends, and show the assumptions used in the ranking.
        </p>
      </div>
      <TrendLabClient workspace={access.workspace} initialResults={initialResults} />
    </div>
  );
}
