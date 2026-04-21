import { getWorkspaceDashboard } from '../../../../lib/server/workspaces';
import { requireWorkspaceMembership } from '../../../../lib/server/auth';

export default async function WorkspaceDashboardPage({ params }) {
  const { workspaceId } = await params;
  const access = await requireWorkspaceMembership(workspaceId);
  const dashboard = await getWorkspaceDashboard(workspaceId);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <div className="section-label">Dashboard</div>
        <h1>{access.workspace.name}</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          {access.workspace.industry} · {access.workspace.business_type}
        </p>
      </div>

      <div className="grid-3">
        <div className="surface" style={{ padding: 20 }}>
          <div className="section-label">Plan</div>
          <strong>{dashboard.plan.name}</strong>
          <p className="muted">{dashboard.plan.priceLabel}</p>
        </div>
        <div className="surface" style={{ padding: 20 }}>
          <div className="section-label">Scans</div>
          <strong>{dashboard.scans.length}</strong>
          <p className="muted">Recent scan records</p>
        </div>
        <div className="surface" style={{ padding: 20 }}>
          <div className="section-label">Alerts</div>
          <strong>{dashboard.alerts.length}</strong>
          <p className="muted">Active opportunity alerts</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="surface" style={{ padding: 24, display: 'grid', gap: 14 }}>
          <div className="section-label">Saved trends</div>
          {!dashboard.savedTrends.length ? (
            <div className="empty-block">Run a scan and save a trend to start building your watchlist.</div>
          ) : (
            dashboard.savedTrends.map((item) => (
              <div key={item.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
                <strong>{item.trends.title}</strong>
                <p className="muted" style={{ marginTop: 8 }}>
                  {item.trends.summary}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="surface" style={{ padding: 24, display: 'grid', gap: 14 }}>
          <div className="section-label">Reports and alerts</div>
          {!dashboard.reports.length ? <div className="empty-block">Reports appear after scans complete.</div> : null}
          {dashboard.reports.map((item) => (
            <div key={item.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <strong>{item.title}</strong>
              <p className="muted" style={{ marginTop: 8 }}>
                {item.summary}
              </p>
              {item.content?.assumptions?.length ? (
                <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
                  {item.content.assumptions.slice(0, 2).map((assumption, index) => (
                    <div key={`${item.id}-${index}`} className="muted" style={{ fontSize: '0.92rem' }}>
                      {assumption}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          {dashboard.alerts.map((item) => (
            <div key={item.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
              <strong>{item.title}</strong>
              <p className="muted" style={{ marginTop: 8 }}>
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
