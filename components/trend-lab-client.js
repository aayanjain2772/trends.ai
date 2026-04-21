'use client';

import { useEffect, useMemo, useState } from 'react';

const industryOptions = [
  'AI, automation & robotics',
  'SaaS / software',
  'Fintech & banking',
  'Healthcare & biotech',
  'Retail & e-commerce',
  'Climate, energy & sustainability',
  'Education',
  'Logistics & supply chain',
  'Manufacturing & industrials',
  'Cybersecurity',
  'Consumer apps',
  'Marketplaces & creator economy',
  'Media & entertainment',
  'Real estate',
  'Legal, compliance & regtech',
  'Agriculture & food systems',
  'Automotive & mobility',
  'Beauty, wellness & personal care',
  'Construction & infrastructure',
  'Defense, aerospace & space',
  'Government & civic technology',
  'Hospitality, travel & tourism',
  'Insurance',
  'Telecom & connectivity',
  'Upcoming: agentic commerce',
  'Upcoming: longevity & preventive health',
  'Upcoming: spatial computing',
  'Upcoming: synthetic media',
  'Upcoming: vertical AI copilots',
  'Other / custom niche',
];

const businessOptions = ['B2B startup', 'B2C brand', 'Enterprise', 'Marketplace', 'Creator business'];
const audienceOptions = ['SMB buyers', 'Enterprise buyers', 'Developers', 'Creators', 'Consumers', 'Operations teams', 'Finance teams', 'HR & people teams'];
const stageOptions = ['Idea stage', 'Validating demand', 'Early revenue', 'Scaling', 'Established business'];
const dimensionOptions = ['Technology', 'Economic', 'Consumer', 'Policy', 'Social', 'Psychology'];
const horizonOptions = ['Now', 'Near', 'Long'];
const sourcePipelineOptions = [
  { value: 'news', label: 'News web', detail: 'Fresh market, company, and policy coverage' },
  { value: 'community', label: 'Communities', detail: 'Reddit and Hacker News demand signals' },
  { value: 'research', label: 'Research', detail: 'arXiv and Crossref papers' },
  { value: 'developer', label: 'Developer signals', detail: 'GitHub and technical adoption' },
  { value: 'reference', label: 'Reference web', detail: 'Wikipedia context and category evidence' },
  { value: 'search-api', label: 'Search API ready', detail: 'Prepared for Exa, Brave, Tavily, or SerpAPI keys' },
];
const aiToolOptions = [
  { value: 'claire-openai', label: 'claire / OpenAI', detail: 'Primary source-backed synthesis' },
  { value: 'claude-perspective', label: 'Claude perspective', detail: 'Risk, nuance, and strategy lens' },
  { value: 'grok-perspective', label: 'Grok perspective', detail: 'Contrarian and real-time culture lens' },
  { value: 'deepseek-perspective', label: 'DeepSeek perspective', detail: 'Cost, ops, and technical feasibility lens' },
  { value: 'chatgpt-perspective', label: 'ChatGPT perspective', detail: 'Product and GTM action lens' },
];
const countryOptions = [
  { name: 'Global', left: 50, top: 46 },
  { name: 'India', left: 68, top: 54 },
  { name: 'United States', left: 21, top: 40 },
  { name: 'United Kingdom', left: 46, top: 34 },
  { name: 'Canada', left: 19, top: 27 },
  { name: 'Europe', left: 50, top: 36 },
  { name: 'Southeast Asia', left: 75, top: 61 },
  { name: 'Middle East', left: 59, top: 49 },
  { name: 'Latin America', left: 32, top: 64 },
  { name: 'Africa', left: 53, top: 62 },
  { name: 'Singapore', left: 74, top: 63 },
  { name: 'United Arab Emirates', left: 61, top: 49 },
  { name: 'Japan', left: 82, top: 43 },
  { name: 'Australia', left: 82, top: 76 },
  { name: 'Brazil', left: 35, top: 69 },
  { name: 'Germany', left: 50, top: 37 },
  { name: 'France', left: 48, top: 39 },
  { name: 'South Korea', left: 79, top: 43 },
  { name: 'China', left: 74, top: 45 },
  { name: 'South Africa', left: 55, top: 78 },
  { name: 'Nigeria', left: 51, top: 58 },
  { name: 'Kenya', left: 57, top: 62 },
  { name: 'Israel', left: 56, top: 45 },
];

const templates = [
  {
    title: 'Indie SaaS founder',
    subtitle: 'B2B - Early stage - Global tech',
    icon: 'lines',
    values: {
      industry: 'SaaS / software',
      businessType: 'B2B startup',
      audience: 'SMB buyers',
      companyStage: 'Early revenue',
      geography: 'Global',
      dimensions: ['Technology', 'Economic', 'Consumer'],
      horizons: ['Now', 'Near'],
      sourcePipelines: ['news', 'community', 'research', 'developer'],
      aiTools: ['claire-openai', 'chatgpt-perspective'],
      query: 'AI agents for product research, customer support, workflow automation, and vertical SaaS growth opportunities',
    },
  },
  {
    title: 'DTC brand builder',
    subtitle: 'B2C - Growth stage - US market',
    icon: 'user',
    values: {
      industry: 'Retail & e-commerce',
      businessType: 'B2C brand',
      audience: 'Consumers',
      companyStage: 'Scaling',
      geography: 'United States',
      dimensions: ['Consumer', 'Economic', 'Social'],
      horizons: ['Now', 'Near'],
      sourcePipelines: ['news', 'community', 'reference'],
      aiTools: ['claire-openai', 'claude-perspective'],
      query: 'Consumer shopping behavior shifts, premium brand positioning, retention loops, and new DTC product opportunities',
    },
  },
  {
    title: 'Enterprise PM',
    subtitle: 'B2B - Scaling - Enterprise buyers',
    icon: 'grid',
    values: {
      industry: 'AI, automation & robotics',
      businessType: 'Enterprise',
      audience: 'Enterprise buyers',
      companyStage: 'Scaling',
      geography: 'United States',
      dimensions: ['Technology', 'Policy', 'Economic'],
      horizons: ['Now', 'Near', 'Long'],
      sourcePipelines: ['news', 'research', 'developer', 'reference'],
      aiTools: ['claire-openai', 'claude-perspective', 'deepseek-perspective'],
      query: 'Agentic AI workflows replacing point solutions for enterprise operations teams with measurable ROI and governance needs',
    },
  },
];

function getSelectedLocation(geography) {
  return countryOptions.find((item) => item.name.toLowerCase() === geography.toLowerCase()) || {
    name: geography || 'Custom market',
    left: 50,
    top: 46,
  };
}

function getSourceMix(results) {
  return results.reduce((coverage, item) => {
    for (const [name, count] of Object.entries(item.trends.metadata?.sourceCoverage || {})) {
      coverage[name] = (coverage[name] || 0) + count;
    }
    return coverage;
  }, {});
}

function getConclusiveRemarks({ report, results, geography, businessType, audience, companyStage }) {
  if (!results.length) {
    return 'Run a scan to generate a clear recommendation, risk context, and next action for the selected market.';
  }

  const topTrend = results[0]?.trends?.title || 'the highest-ranked opportunity';
  const topScore = results[0]?.relevance_score || 0;
  const quality = report?.content?.reportQuality === 'database_fallback' ? 'directional database-backed evidence' : 'fresh public source evidence';

  return `Conclusion: ${topTrend} is the strongest opportunity for ${businessType || 'this model'} targeting ${audience || 'the selected audience'} in ${geography || 'the selected market'}. It scored ${topScore}/100 using ${quality}. For a ${companyStage || 'current-stage'} team, the best next move is not to build immediately: validate willingness to pay, interview 8-12 target users, and check the assumptions before committing product or marketing spend.`;
}

function sourceNamesForTrend(item) {
  return Object.keys(item.trends.metadata?.sourceCoverage || {}).slice(0, 4);
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function IconBox({ type }) {
  return (
    <span className="template-icon" aria-hidden="true">
      {type === 'user' ? 'u' : type === 'grid' ? '::' : '='}
    </span>
  );
}

export function TrendLabClient({ workspace, initialResults }) {
  const [query, setQuery] = useState(workspace.focus || '');
  const [industry, setIndustry] = useState(workspace.industry || '');
  const [businessType, setBusinessType] = useState(workspace.business_type || '');
  const [audience, setAudience] = useState('');
  const [companyStage, setCompanyStage] = useState('');
  const [geography, setGeography] = useState('India');
  const [dimensions, setDimensions] = useState(['Technology', 'Economic', 'Consumer']);
  const [horizons, setHorizons] = useState(['Now', 'Near']);
  const [sourcePipelines, setSourcePipelines] = useState(['news', 'community', 'research', 'developer']);
  const [aiTools, setAiTools] = useState(['claire-openai', 'chatgpt-perspective']);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [message, setMessage] = useState('');
  const [results, setResults] = useState(initialResults?.results || []);
  const [scan, setScan] = useState(initialResults?.scan || null);
  const [report, setReport] = useState(initialResults?.report || null);

  useEffect(() => {
    if (!loading) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const selectedLocation = getSelectedLocation(geography);
  const reportAssumptions = report?.content?.assumptions || [];
  const sourceCount = report?.content?.sourceCount || results.reduce((sum, item) => sum + (item.source_count || 0), 0);
  const sourceMixEntries = useMemo(() => Object.entries(getSourceMix(results)).sort((left, right) => right[1] - left[1]).slice(0, 5), [results]);
  const sourceTypes = sourceMixEntries.length || (sourceCount ? 1 : 0);
  const topScore = results[0]?.relevance_score || 0;
  const highConfidenceCount = results.filter((item) => item.relevance_score >= 80).length;
  const maxSourceCount = Math.max(1, ...sourceMixEntries.map(([, count]) => count));
  const conclusiveRemarks = getConclusiveRemarks({ report, results, geography, businessType, audience, companyStage });
  const progress = loading ? Math.min(92, 18 + elapsed * 9) : results.length ? 100 : 0;

  const pipelineStages = [
    {
      title: 'Signal collection',
      detail: loading ? `Scanning News, HN, Reddit, arXiv for ${industry || 'your market'}` : `${sourceCount || 0} signals from public sources`,
      time: loading && elapsed >= 3 ? `${Math.min(elapsed, 9)}s` : sourceCount ? 'done' : '-',
      state: loading ? (elapsed >= 3 ? 'done' : 'active') : results.length ? 'done' : 'waiting',
    },
    {
      title: 'Deduplication & scoring',
      detail: loading && elapsed < 6 ? 'Reducing repeated stories and normalizing source quality' : `Reduced to ${Math.max(results.length, 0)} ranked opportunities`,
      time: loading && elapsed >= 6 ? `${Math.max(1, elapsed - 4)}s` : results.length ? 'done' : '-',
      state: loading ? (elapsed >= 6 ? 'done' : elapsed >= 3 ? 'active' : 'waiting') : results.length ? 'done' : 'waiting',
    },
    {
      title: 'AI trend clustering',
      detail: loading && elapsed < 10 ? 'Identifying high-signal patterns...' : `${results.length || 0} trend clusters prepared`,
      time: loading && elapsed >= 10 ? `${Math.max(1, elapsed - 7)}s` : results.length ? 'done' : '-',
      state: loading ? (elapsed >= 10 ? 'done' : elapsed >= 6 ? 'active' : 'waiting') : results.length ? 'done' : 'waiting',
    },
    {
      title: 'Report generation',
      detail: loading && elapsed < 14 ? 'Writing personalized analyst report' : report ? 'Report generated with assumptions' : 'Waiting',
      time: loading && elapsed >= 14 ? `${Math.max(1, elapsed - 11)}s` : report ? 'done' : '-',
      state: loading ? (elapsed >= 14 ? 'done' : elapsed >= 10 ? 'active' : 'waiting') : report ? 'done' : 'waiting',
    },
    {
      title: 'Ranking & scoring',
      detail: loading ? 'Weighting relevance, strength, and momentum' : results.length ? `${topScore}/100 top relevance score` : 'Waiting',
      time: loading && elapsed >= 16 ? `${Math.max(1, elapsed - 14)}s` : results.length ? 'done' : '-',
      state: loading ? (elapsed >= 14 ? 'active' : 'waiting') : results.length ? 'done' : 'waiting',
    },
  ];

  function toggle(current, setCurrent, value) {
    setCurrent((items) => (items.includes(value) ? items.filter((item) => item !== value) : [...items, value]));
  }

  function applyTemplate(template) {
    setIndustry(template.values.industry);
    setBusinessType(template.values.businessType);
    setAudience(template.values.audience);
    setCompanyStage(template.values.companyStage);
    setGeography(template.values.geography);
    setDimensions(template.values.dimensions);
    setHorizons(template.values.horizons);
    setSourcePipelines(template.values.sourcePipelines);
    setAiTools(template.values.aiTools);
    setQuery(template.values.query);
    setStep(5);
    setMessage(`${template.title} template loaded. Review and run the scan.`);
  }

  async function createScan() {
    setLoading(true);
    setElapsed(0);
    setMessage('');

    const response = await fetch(`/api/workspaces/${workspace.id}/scans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        dimensions,
        horizons,
        industry,
        businessType,
        focus: query,
        audience,
        companyStage,
        geography,
        sourcePipelines,
        aiTools,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      setLoading(false);
      setMessage(data.error || 'Unable to start scan.');
      return;
    }

    if (data.results || data.report) {
      setScan(data.scan || null);
      setResults(data.results || []);
      setReport(data.report || null);
      setLoading(false);
      setMessage(data.report ? 'Report generated and ready to download.' : 'Scan completed. Results are visible below.');
      return;
    }

    await fetch('/api/jobs/process', { method: 'POST' });
    const refresh = await fetch(`/api/workspaces/${workspace.id}/scans`);
    const refreshed = await refresh.json();
    setScan(refreshed.scan || null);
    setResults(refreshed.results || []);
    setReport(refreshed.report || null);
    setLoading(false);
    setMessage(refreshed.report ? 'Report generated and ready to download.' : 'Scan completed. Report is still processing; refresh in a moment.');
  }

  async function saveTrend(trendId) {
    await fetch(`/api/workspaces/${workspace.id}/saved-trends`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trendId }),
    });
    setMessage('Trend saved to workspace.');
  }

  async function generateConceptsFromTrend(trendId) {
    await saveTrend(trendId);
    window.location.href = `/workspace/${workspace.id}/concept-studio`;
  }

  function buildReportLines() {
    if (!report && !results.length) return;

    const title = report?.title || `${workspace.name} trend results`;
    const assumptions = report?.content?.assumptions || results.flatMap((item) => item.trends.metadata?.assumptions || []).slice(0, 6);
    return [
      title,
      '',
      `Market: ${industry} | ${businessType} | ${audience} | ${geography}`,
      `Source pipelines: ${sourcePipelines.map((item) => sourcePipelineOptions.find((option) => option.value === item)?.label || item).join(', ')}`,
      `AI perspectives: ${aiTools.map((item) => aiToolOptions.find((option) => option.value === item)?.label || item).join(', ')}`,
      `Summary: ${report?.summary || 'Ranked trend results generated from the latest scan.'}`,
      '',
      'Report',
      report?.content?.body || 'A full narrative report was not returned, but the ranked results and assumptions are included below.',
      '',
      'Assumptions',
      ...assumptions.map((item, index) => `${index + 1}. ${item}`),
      '',
      'Conclusive remarks',
      conclusiveRemarks,
      '',
      'Ranked results',
      ...results.map(
        (item, index) =>
          `${index + 1}. ${item.trends.title} (${item.relevance_score}/100)\n${item.explanation}\nAssumptions: ${(item.trends.metadata?.assumptions || []).join(' | ')}`
      ),
    ];
  }

  function downloadTextReport() {
    const lines = buildReportLines();
    if (!lines) return;

    const title = report?.title || `${workspace.name} trend results`;
    const text = lines.join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(title || 'claire-report').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function downloadPdfReport() {
    const lines = buildReportLines();
    if (!lines) return;

    const title = report?.title || `${workspace.name} trend results`;
    const assumptions = report?.content?.assumptions || results.flatMap((item) => item.trends.metadata?.assumptions || []).slice(0, 6);
    const sourceLabels = sourcePipelines.map((item) => sourcePipelineOptions.find((option) => option.value === item)?.label || item);
    const aiLabels = aiTools.map((item) => aiToolOptions.find((option) => option.value === item)?.label || item);
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      setMessage('Your browser blocked the PDF window. Please allow popups, then download again.');
      return;
    }

    const html = `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(title)}</title>
          <style>
            @page { margin: 22mm; }
            body { color: #0b1628; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.55; }
            .brand { color: #185fae; font-size: 12px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; }
            h1 { font-size: 30px; line-height: 1.15; margin: 10px 0 12px; }
            h2 { border-top: 1px solid #d7e2f0; font-size: 16px; margin-top: 28px; padding-top: 18px; }
            .meta, .pill-row { color: #506079; font-size: 12px; }
            .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 22px 0; }
            .metric { background: #eef5ff; border: 1px solid #cfe1f8; border-radius: 14px; padding: 12px; }
            .metric strong { color: #185fae; display: block; font-size: 24px; }
            .trend { border: 1px solid #d7e2f0; border-radius: 16px; margin: 14px 0; padding: 16px; page-break-inside: avoid; }
            .score { color: #185fae; float: right; font-size: 22px; font-weight: 800; }
            .assumption { background: #fff8df; border: 1px solid #e2c567; border-radius: 12px; margin-top: 10px; padding: 10px; }
            ul { padding-left: 18px; }
            @media print { button { display: none; } }
          </style>
        </head>
        <body>
          <div class="brand">claire trend intelligence</div>
          <h1>${escapeHtml(report?.summary || title)}</h1>
          <p class="meta">${escapeHtml(industry || workspace.industry || 'Selected industry')} | ${escapeHtml(businessType || workspace.business_type || 'Selected model')} | ${escapeHtml(audience || 'Selected audience')} | ${escapeHtml(geography || 'Selected geography')}</p>
          <p class="pill-row">Sources: ${escapeHtml(sourceLabels.join(', ') || 'Default public web')}<br />AI perspectives: ${escapeHtml(aiLabels.join(', ') || 'claire / OpenAI')}</p>
          <div class="metrics">
            <div class="metric"><strong>${results.length}</strong><span>Trends found</span></div>
            <div class="metric"><strong>${sourceCount}</strong><span>Signals collected</span></div>
            <div class="metric"><strong>${topScore}</strong><span>Top score</span></div>
            <div class="metric"><strong>${assumptions.length}</strong><span>Assumptions</span></div>
          </div>
          <h2>Personalized Analyst Report</h2>
          <p>${escapeHtml(report?.content?.body || 'Ranked trend results generated from the latest scan.').replace(/\n/g, '<br />')}</p>
          <h2>Ranked Results</h2>
          ${results
            .map(
              (item, index) => `<div class="trend">
                <div class="score">${item.relevance_score}/100</div>
                <h3>#${index + 1} ${escapeHtml(item.trends.title)}</h3>
                <p>${escapeHtml(item.explanation || item.trends.summary || '')}</p>
                <div class="assumption">${escapeHtml((item.trends.metadata?.assumptions || [])[0] || 'Review public-signal assumptions before acting.')}</div>
              </div>`
            )
            .join('')}
          <h2>Assumptions</h2>
          <ul>${assumptions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          <h2>Conclusive Remarks</h2>
          <p>${escapeHtml(conclusiveRemarks)}</p>
        </body>
      </html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
  }

  function chip(value, active, onClick) {
    return (
      <button key={value} className={active ? 'chip chip-active' : 'chip'} onClick={onClick} type="button">
        {value}
      </button>
    );
  }

  const steps = [
    {
      eyebrow: 'Step 1 of 6',
      title: 'Which sector are we scanning?',
      helper: 'Choose the market where you want a smarter analyst watching for movement.',
      body: (
        <>
          <div className="chip-grid">
            {industryOptions.slice(0, 12).map((item) => chip(item, industry === item, () => setIndustry(item)))}
          </div>
          <select value={industry} onChange={(event) => setIndustry(event.target.value)}>
            <option value="">More sectors and upcoming markets</option>
            {industryOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </>
      ),
    },
    {
      eyebrow: 'Step 2 of 6',
      title: 'What business model are you building for?',
      helper: 'This shapes what gets weighted: buyer urgency, monetization, and adoption friction.',
      body: <div className="chip-grid">{businessOptions.map((item) => chip(item, businessType === item, () => setBusinessType(item)))}</div>,
    },
    {
      eyebrow: 'Step 3 of 6',
      title: 'Who is your target audience?',
      helper: 'Select the group whose behavior should matter most in the scan.',
      body: <div className="chip-grid">{audienceOptions.map((item) => chip(item, audience === item, () => setAudience(item)))}</div>,
    },
    {
      eyebrow: 'Step 4 of 6',
      title: 'Where are you in the journey?',
      helper: 'A validation-stage founder and an enterprise PM need different recommendations.',
      body: <div className="chip-grid">{stageOptions.map((item) => chip(item, companyStage === item, () => setCompanyStage(item)))}</div>,
    },
    {
      eyebrow: 'Step 5 of 6',
      title: 'Which geography should the analyst focus on?',
      helper: 'Type a country or region. The market pin updates when you select a known geography.',
      body: (
        <div className="field">
          <input value={geography} onChange={(event) => setGeography(event.target.value)} placeholder="Type a country or region..." list="geography-options" />
          <datalist id="geography-options">
            {countryOptions.map((item) => (
              <option key={item.name} value={item.name} />
            ))}
          </datalist>
          <div className="mini-map" aria-label={`Selected geography: ${selectedLocation.name}`}>
            <div className="map-grid" />
            <div className="map-land land-one" />
            <div className="map-land land-two" />
            <div className="map-land land-three" />
            <div className="map-pin" style={{ left: `${selectedLocation.left}%`, top: `${selectedLocation.top}%` }}>
              <span />
            </div>
            <div className="map-caption">
              Market focus: <strong>{selectedLocation.name}</strong>
            </div>
          </div>
        </div>
      ),
    },
    {
      eyebrow: 'Step 6 of 6',
      title: 'What opportunity should we investigate?',
      helper: 'Be specific. The report gets more personalized when you name the use case, buyer, or product wedge.',
      body: (
        <>
          <textarea rows={5} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Example: AI agents for enterprise operations teams replacing manual exception handling..." />
          <div>
            <div className="section-label">Lenses</div>
            <div className="chip-grid tight">
              {dimensionOptions.map((item) => chip(item, dimensions.includes(item), () => toggle(dimensions, setDimensions, item)))}
            </div>
          </div>
          <div>
            <div className="section-label">Horizon</div>
            <div className="chip-grid tight">
              {horizonOptions.map((item) => chip(item, horizons.includes(item), () => toggle(horizons, setHorizons, item)))}
            </div>
          </div>
          <div>
            <div className="section-label">Data source pipelines</div>
            <div className="option-grid">
              {sourcePipelineOptions.map((item) => (
                <button
                  key={item.value}
                  className={sourcePipelines.includes(item.value) ? 'option-card selected' : 'option-card'}
                  onClick={() => toggle(sourcePipelines, setSourcePipelines, item.value)}
                  type="button"
                >
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="section-label">AI perspectives</div>
            <div className="option-grid">
              {aiToolOptions.map((item) => (
                <button
                  key={item.value}
                  className={aiTools.includes(item.value) ? 'option-card selected' : 'option-card'}
                  onClick={() => toggle(aiTools, setAiTools, item.value)}
                  type="button"
                >
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </button>
              ))}
            </div>
            <p className="micro-note">Live Claude, Grok, and DeepSeek responses can be enabled by adding their API keys. Until then, claire uses these as explicit analysis lenses in the OpenAI-backed report.</p>
          </div>
        </>
      ),
    },
  ];

  const activeStep = steps[step];

  return (
    <div className="intel-layout">
      <aside className="surface questionnaire-panel">
        <div className="stepper">
          {steps.map((item, index) => (
            <span key={item.eyebrow} className={index === step ? 'step-dot active' : index < step ? 'step-dot done' : 'step-dot'} />
          ))}
          <strong>{activeStep.eyebrow}</strong>
        </div>

        <div className="context-pill">
          <span />
          {[businessType, companyStage, geography].filter(Boolean).join(' - ') || 'Build your scan context'}
        </div>

        <div className="question-block">
          <h2>{activeStep.title}</h2>
          <p className="muted">{activeStep.helper}</p>
          <div className="question-body">{activeStep.body}</div>
        </div>

        <div className="question-actions">
          <button className="btn-secondary" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))} type="button">
            Back
          </button>
          {step < steps.length - 1 ? (
            <button className="btn-primary" onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))} type="button">
              Continue
            </button>
          ) : (
            <button className="btn-primary" onClick={createScan} disabled={loading || !industry || !businessType || !query} type="button">
              {loading ? 'Scanning market...' : 'Generate analyst report'}
            </button>
          )}
        </div>
        {message ? <p className="muted">{message}</p> : null}
      </aside>

      <main className="results-stack">
        {!results.length && !loading ? (
          <section className="surface smart-empty">
            <div>
              <div className="section-label">Start with a template</div>
              <h2>Run your first trend scan</h2>
              <p className="muted">Answer 6 quick questions or load a proven template. We will surface what is actually moving, backed by public signals.</p>
            </div>
            <div className="template-grid">
              {templates.map((template) => (
                <button key={template.title} className="template-card" onClick={() => applyTemplate(template)} type="button">
                  <IconBox type={template.icon} />
                  <strong>{template.title}</strong>
                  <span>{template.subtitle}</span>
                </button>
              ))}
            </div>
            <div className="empty-actions">
              <button className="btn-secondary" onClick={() => setStep(0)} type="button">
                Start from scratch
              </button>
              <span className="muted">or pick a template above to pre-fill the questionnaire</span>
            </div>
          </section>
        ) : null}

        {(loading || results.length) ? (
          <section className="surface pipeline-card">
            <div className="pipeline-head">
              <div>
                <h2>{loading ? 'Scanning your market' : 'Latest scan pipeline'}</h2>
                <p className="muted">{industry || 'Market'} - {businessType || 'Business model'} - {geography || 'Geography'}</p>
              </div>
              <span className="status-pill">{loading ? 'in progress' : scan?.status || 'complete'}</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="pipeline-meta">
              <strong>{Math.round(progress)}% complete</strong>
              <span>{loading ? `~${Math.max(4, 28 - elapsed)}s remaining` : 'ready'}</span>
            </div>
            <div className="pipeline-steps">
              {pipelineStages.map((stage) => (
                <div key={stage.title} className={`pipeline-step ${stage.state}`}>
                  <span className="stage-icon" />
                  <div>
                    <strong>{stage.title}</strong>
                    <p>{stage.detail}</p>
                  </div>
                  <em>{stage.time}</em>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {results.length ? (
          <>
            <section className="surface report-hero">
              <div className="report-kicker">Trend report - {industry || workspace.industry} - {geography}</div>
              <h1>{report?.summary || `${results[0]?.trends.title} is the strongest signal in this scan.`}</h1>
              <div className="report-meta">
                <span>Generated {new Date(report?.created_at || Date.now()).toLocaleDateString()}</span>
                <span>Fresh sources</span>
                <strong>{report?.content?.reportQuality === 'database_fallback' ? 'Directional quality' : 'High quality'}</strong>
              </div>
              <div className="metric-strip">
                <div>
                  <strong>{results.length}</strong>
                  <span>Trends found</span>
                  <em>{highConfidenceCount} high confidence</em>
                </div>
                <div>
                  <strong>{sourceCount}</strong>
                  <span>Signals collected</span>
                  <em>{sourceTypes} source types</em>
                </div>
                <div>
                  <strong>{topScore}</strong>
                  <span>Top trend score</span>
                  <em>Above avg for sector</em>
                </div>
                <div>
                  <strong>{reportAssumptions.length || results.flatMap((item) => item.trends.metadata?.assumptions || []).length}</strong>
                  <span>Assumptions flagged</span>
                  <em>Review before acting</em>
                </div>
              </div>
              <div className="report-actions">
                <button className="btn-primary" onClick={downloadPdfReport} type="button">Download PDF</button>
                <button className="btn-secondary" onClick={downloadTextReport} type="button">Download text</button>
                <button className="btn-secondary" onClick={createScan} disabled={loading} type="button">Re-scan with new params</button>
              </div>
            </section>

            <section className="analytics-grid">
              <div className="surface insight-panel">
                <div className="section-label">Opportunity score graph</div>
                {results.slice(0, 5).map((item) => (
                  <div key={`score-${item.id}`} className="chart-row">
                    <span>{item.trends.title}</span>
                    <div className="chart-track">
                      <div className="chart-fill" style={{ width: `${Math.max(8, item.relevance_score)}%` }} />
                    </div>
                    <strong>{item.relevance_score}</strong>
                  </div>
                ))}
              </div>
              <div className="surface insight-panel">
                <div className="section-label">Source mix</div>
                {sourceMixEntries.length ? sourceMixEntries.map(([name, count]) => (
                  <div key={name} className="chart-row compact">
                    <span>{name}</span>
                    <div className="chart-track">
                      <div className="chart-fill secondary" style={{ width: `${Math.max(12, (count / maxSourceCount) * 100)}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </div>
                )) : <p className="muted">Source mix appears after clustered evidence is available.</p>}
              </div>
            </section>

            <section className="trend-list">
              {results.map((item, index) => {
                const assumptions = item.trends.metadata?.assumptions || [];
                const strength = Math.min(100, Math.max(12, item.relevance_score));
                const momentum = Math.min(100, Math.max(18, 45 + (item.source_count || 0) * 8));
                const sources = sourceNamesForTrend(item);
                return (
                  <article key={item.id} className="surface rich-trend-card">
                    <div className="trend-card-head">
                      <span className="rank-badge">#{index + 1}</span>
                      <div>
                        <h3>{item.trends.title}</h3>
                        <p>{[item.trends.category, dimensions.slice(0, 2).join(' - ')].filter(Boolean).join(' - ')}</p>
                      </div>
                      <div className="score-block">
                        <strong>{item.relevance_score}</strong>
                        <span>relevance</span>
                      </div>
                    </div>
                    <p className="trend-summary">{item.explanation}</p>
                    <div className="signal-bars">
                      <div>
                        <div className="bar-label"><span>Signal strength</span><strong>{item.source_count || sourceCount} sources</strong></div>
                        <div className="chart-track"><div className="chart-fill" style={{ width: `${strength}%` }} /></div>
                      </div>
                      <div>
                        <div className="bar-label"><span>Momentum</span><strong>+{Math.round(momentum / 2)}%</strong></div>
                        <div className="chart-track"><div className="chart-fill secondary" style={{ width: `${momentum}%` }} /></div>
                      </div>
                    </div>
                    <div className="source-chip-row">
                      <span>Sources:</span>
                      {sources.length ? sources.map((source) => <em key={source}>{source}</em>) : <em>Database evidence</em>}
                    </div>
                    <div className="assumption-callout">
                      {assumptions[0] || 'Assumes public source momentum is a directional proxy for market attention, not guaranteed revenue.'}
                    </div>
                    <div className="trend-actions">
                      <button className="btn-primary" onClick={() => generateConceptsFromTrend(item.trends.id)} type="button">Generate concepts</button>
                      <button className="btn-secondary" onClick={() => saveTrend(item.trends.id)} type="button">Save trend</button>
                      <button className="btn-secondary" type="button">View sources</button>
                    </div>
                  </article>
                );
              })}
            </section>

            <section className="surface report-body-card">
              <div className="section-label">Personalized analyst report</div>
              <div className="report-copy">{report?.content?.body || 'Report body is still being prepared.'}</div>
              <div className="assumption-list">
                <div className="section-label">Report assumptions</div>
                {(reportAssumptions.length ? reportAssumptions : results.flatMap((item) => item.trends.metadata?.assumptions || []).slice(0, 6)).map((assumption, index) => (
                  <p key={index}>{index + 1}. {assumption}</p>
                ))}
              </div>
              <div className="conclusion-card">
                <div className="section-label">Conclusive remarks</div>
                <p>{conclusiveRemarks}</p>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
