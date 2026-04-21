const DEMO_WORKSPACE_ID = '00000000-0000-0000-0000-000000000001';
const DEMO_ORG_ID = '00000000-0000-0000-0000-000000000002';
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000003';

function getInitialState() {
  return {
    organization: {
      id: DEMO_ORG_ID,
      name: 'Northstar Mobility',
      slug: 'northstar-mobility',
    },
    workspace: {
      id: DEMO_WORKSPACE_ID,
      organization_id: DEMO_ORG_ID,
      name: 'Northstar Mobility',
      industry: 'Logistics & supply chain',
      business_type: 'B2B startup',
      focus: 'AI tools for fleet operators reducing delays, missed SLAs, and dispatch workload.',
    },
    user: {
      id: DEMO_USER_ID,
      email: 'demo@trendeo.ai',
    },
    subscription: {
      plan_code: 'growth',
      status: 'active',
    },
    trends: [
      {
        id: '10000000-0000-0000-0000-000000000001',
        slug: 'autonomous-exception-handling',
        title: 'Autonomous exception-handling agents',
        category: 'Technology',
        summary: 'AI agents are closing logistics exceptions before human operators step in.',
        confidence_score: 91,
        metadata: {
          industryTags: ['Logistics & supply chain', 'Manufacturing', 'Retail & e-commerce'],
          businessTypes: ['B2B startup', 'Enterprise'],
          dimensionTags: ['Technology', 'Economic', 'Consumer'],
        },
      },
      {
        id: '10000000-0000-0000-0000-000000000002',
        slug: 'embedded-treasury',
        title: 'Embedded treasury products',
        category: 'Economic',
        summary: 'Operational software is increasingly bundling treasury and cash-management workflows.',
        confidence_score: 87,
        metadata: {
          industryTags: ['Fintech & banking', 'Real estate', 'Logistics & supply chain'],
          businessTypes: ['B2B startup', 'Enterprise'],
          dimensionTags: ['Economic', 'Technology', 'Political'],
        },
      },
      {
        id: '10000000-0000-0000-0000-000000000003',
        slug: 'trustworthy-patient-ai',
        title: 'Trustworthy patient AI copilots',
        category: 'Consumer',
        summary: 'Healthcare AI adoption grows when trust, privacy, and explainability are part of the product.',
        confidence_score: 84,
        metadata: {
          industryTags: ['Healthcare & biotech', 'Legal & compliance'],
          businessTypes: ['Enterprise', 'B2C brand'],
          dimensionTags: ['Consumer', 'Regulatory', 'Psychological'],
        },
      },
    ],
    signalEvents: [
      {
        id: '20000000-0000-0000-0000-000000000001',
        trend_id: '10000000-0000-0000-0000-000000000001',
        source_name: 'Logistics earnings calls',
        source_type: 'earnings',
        title: 'Operators are prioritizing autonomous exception resolution',
        content_excerpt: 'Large operators cite AI exception handling as a direct lever for SLA performance.',
      },
      {
        id: '20000000-0000-0000-0000-000000000002',
        trend_id: '10000000-0000-0000-0000-000000000001',
        source_name: 'Fleet operator communities',
        source_type: 'community',
        title: 'Dispatch teams report faster recovery with AI intervention',
        content_excerpt: 'Community discussions show strong operational pull for closed-loop automation.',
      },
      {
        id: '20000000-0000-0000-0000-000000000003',
        trend_id: '10000000-0000-0000-0000-000000000002',
        source_name: 'Founder interviews',
        source_type: 'primary',
        title: 'Embedded treasury seen as a margin expansion layer',
        content_excerpt: 'Vertical SaaS founders are treating treasury as monetization infrastructure.',
      },
      {
        id: '20000000-0000-0000-0000-000000000004',
        trend_id: '10000000-0000-0000-0000-000000000003',
        source_name: 'Clinical pilots',
        source_type: 'case-study',
        title: 'Explainable healthcare AI outperforms black-box tools',
        content_excerpt: 'Clinical environments are rewarding products with explainable, trusted workflows.',
      },
    ],
    scans: [],
    scanResults: [],
    reports: [],
    alerts: [
      {
        id: '30000000-0000-0000-0000-000000000001',
        workspace_id: DEMO_WORKSPACE_ID,
        title: 'Demo alert: operations AI demand is rising',
        body: 'Logistics and operations evidence clusters are accelerating around autonomous workflows.',
        level: 'high',
        created_at: new Date().toISOString(),
      },
    ],
    savedTrends: [
      {
        id: '40000000-0000-0000-0000-000000000001',
        workspace_id: DEMO_WORKSPACE_ID,
        trend_id: '10000000-0000-0000-0000-000000000001',
        created_at: new Date().toISOString(),
      },
    ],
    pipeline: [
      {
        id: '50000000-0000-0000-0000-000000000001',
        workspace_id: DEMO_WORKSPACE_ID,
        trend_id: '10000000-0000-0000-0000-000000000001',
        title: 'Autonomous SLA recovery pilot',
        description: 'Pilot an AI workflow that resolves late-delivery exceptions before dispatch escalation.',
        stage: 'validation',
        metadata: {},
        created_at: new Date().toISOString(),
      },
    ],
  };
}

function getStore() {
  if (!globalThis.__TRENDEO_DEMO_STORE__) {
    globalThis.__TRENDEO_DEMO_STORE__ = getInitialState();
  }
  return globalThis.__TRENDEO_DEMO_STORE__;
}

export function isDemoWorkspace(workspaceId) {
  return workspaceId === DEMO_WORKSPACE_ID;
}

export function getDemoAccess() {
  const store = getStore();
  return {
    user: store.user,
    workspace: store.workspace,
    organization: store.organization,
    membership: { role: 'owner' },
  };
}

export function getDemoWorkspaceDashboard() {
  const store = getStore();
  return {
    savedTrends: store.savedTrends.map((item) => ({
      ...item,
      trends: store.trends.find((trend) => trend.id === item.trend_id),
    })),
    pipeline: store.pipeline,
    reports: store.reports,
    alerts: store.alerts,
    scans: store.scans,
    plan: {
      name: 'Growth',
      priceLabel: '$199 / month',
      scanLimit: 500,
    },
  };
}

export function getDemoWorkspaceResults() {
  const store = getStore();
  const latestScan = store.scans[0] || null;
  const results = store.scanResults
    .filter((item) => !latestScan || item.scan_id === latestScan.id)
    .map((item) => ({
      ...item,
      trends: store.trends.find((trend) => trend.id === item.trend_id),
    }));

  return {
    scan: latestScan,
    results,
    report: store.reports[0]
      ? {
          ...store.reports[0],
          content: {
            ...store.reports[0].content,
            assumptions: [
              'Demo mode uses curated sample signals instead of live source ingestion.',
              'Scores represent a realistic product demo, not a customer-specific forecast.',
            ],
          },
        }
      : null,
  };
}

export function createDemoScan({ query, dimensions = [], horizons = [] }) {
  const store = getStore();
  const scan = {
    id: crypto.randomUUID(),
    workspace_id: DEMO_WORKSPACE_ID,
    status: 'completed',
    query,
    dimensions,
    horizons,
    created_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
  };

  const scored = store.trends
    .map((trend, index) => ({
      id: crypto.randomUUID(),
      scan_id: scan.id,
      trend_id: trend.id,
      rank: index + 1,
      relevance_score: Math.max(72, (trend.confidence_score || 70) - index * 5),
      explanation: trend.summary,
      source_count: store.signalEvents.filter((item) => item.trend_id === trend.id).length,
    }))
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  store.scans.unshift(scan);
  store.scanResults = scored;
  store.reports.unshift({
    id: crypto.randomUUID(),
    workspace_id: DEMO_WORKSPACE_ID,
    scan_id: scan.id,
    title: `${store.workspace.name} opportunity report`,
    summary: `Top opportunity: ${store.trends[0].title}. Strong source-backed momentum in your core market.`,
    status: 'ready',
    content: {
      body: 'This is a built-in demo report generated without external services. Connect OpenAI and Supabase to replace this with live reports.',
      assumptions: [
        'Demo mode uses curated sample signals instead of live web ingestion.',
        'The ranked opportunities are generated for demonstration and may not match real-time market conditions.',
      ],
    },
    created_at: new Date().toISOString(),
  });

  return scan;
}

export function saveDemoTrend(trendId) {
  const store = getStore();
  const existing = store.savedTrends.find((item) => item.trend_id === trendId);
  if (existing) return existing;

  const record = {
    id: crypto.randomUUID(),
    workspace_id: DEMO_WORKSPACE_ID,
    trend_id: trendId,
    created_at: new Date().toISOString(),
  };
  store.savedTrends.unshift(record);
  return record;
}

export function generateDemoConcepts(trendId) {
  const store = getStore();
  const trend = store.trends.find((item) => item.id === trendId);
  if (!trend) return [];

  return [
    {
      title: `${trend.title} pilot`,
      description: `Launch a 30-day paid pilot around ${trend.title} for ${store.workspace.business_type} buyers in ${store.workspace.industry}.`,
    },
    {
      title: `${trend.title} premium workflow`,
      description: `Package ${trend.title} as a premium workflow module with measurable ROI reporting.`,
    },
    {
      title: `${trend.title} partner channel`,
      description: `Validate distribution through channel partners already serving your ideal buyers.`,
    },
  ];
}

export function addDemoPipelineItem({ trendId, title, description }) {
  const store = getStore();
  const item = {
    id: crypto.randomUUID(),
    workspace_id: DEMO_WORKSPACE_ID,
    trend_id: trendId,
    title,
    description,
    stage: 'idea',
    metadata: {},
    created_at: new Date().toISOString(),
  };
  store.pipeline.unshift(item);
  return item;
}

export function getDemoSavedTrends() {
  const store = getStore();
  return store.savedTrends.map((item) => ({
    ...item,
    trends: store.trends.find((trend) => trend.id === item.trend_id),
  }));
}

export function getDemoWorkspaceId() {
  return DEMO_WORKSPACE_ID;
}
