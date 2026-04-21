import { createAdminSupabaseClient } from '../supabase/server';
import { getPlan, inferPlanCode } from '../plans';
import { generateConceptsWithEvidence, generateReportWithEvidence } from './ai';
import {
  addDemoPipelineItem,
  createDemoScan,
  generateDemoConcepts,
  getDemoWorkspaceResults,
  isDemoWorkspace,
  saveDemoTrend,
} from './demo-store';
import {
  buildDefaultAssumptions,
  buildTrendRecord,
  clusterSignalsIntoTrends,
  collectSignals,
} from './source-ingestion';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function average(values) {
  const numeric = values.filter((item) => Number.isFinite(item));
  if (!numeric.length) return 0;
  return numeric.reduce((sum, item) => sum + item, 0) / numeric.length;
}

function tokenize(value = '') {
  return String(value)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((item) => item.length > 3);
}

function scoreTrend(trend, workspace, signalEvents = []) {
  const metadata = trend.metadata || {};
  const sourceTypes = new Set(signalEvents.map((item) => item.source_type).filter(Boolean));
  const sourceNames = new Set(signalEvents.map((item) => item.source_name).filter(Boolean));
  const signalCount = signalEvents.length;
  const credibility = average(signalEvents.map((item) => Number(item.credibility_score)));
  const momentum = average(signalEvents.map((item) => Number(item.momentum_score)));
  const now = Date.now();
  const recentSignals = signalEvents.filter((item) => {
    const publishedAt = item.published_at ? new Date(item.published_at).getTime() : now;
    return Number.isFinite(publishedAt) && now - publishedAt <= 1000 * 60 * 60 * 24 * 45;
  }).length;

  const workspaceTokens = tokenize([
    workspace.industry,
    workspace.business_type,
    workspace.focus,
    ...(workspace.dimensions || []),
  ].filter(Boolean).join(' '));
  const trendTokens = tokenize([
    trend.title,
    trend.summary,
    trend.category,
    JSON.stringify(metadata),
  ].filter(Boolean).join(' '));
  const tokenOverlap = workspaceTokens.filter((token) => trendTokens.includes(token)).length;

  let score = 22;
  score += clamp(Math.log2(signalCount + 1) * 6, 0, 20);
  score += clamp(sourceTypes.size * 4 + sourceNames.size * 1.5, 0, 18);
  score += clamp((credibility || 55) / 100 * 16, 6, 16);
  score += clamp((momentum || 45) / 100 * 14, 4, 14);
  score += clamp(tokenOverlap * 3, 0, 18);
  score += clamp((trend.confidence_score || 65) / 100 * 10, 4, 10);
  score += clamp((trend.monetization_score || 60) / 100 * 7, 2, 7);
  score += clamp((trend.novelty_score || 60) / 100 * 5, 1, 5);
  score += clamp(recentSignals * 1.2, 0, 6);

  if ((metadata.industryTags || []).includes(workspace.industry)) score += 12;
  if ((metadata.businessTypes || []).includes(workspace.business_type)) score += 8;
  if ((metadata.dimensionTags || []).some((item) => (workspace.dimensions || []).includes(item))) score += 6;
  if (!signalCount) score -= 14;
  if (sourceTypes.size <= 1) score -= 5;

  return Math.round(clamp(score, signalCount ? 36 : 24, signalCount >= 8 && sourceTypes.size >= 3 ? 94 : 88));
}

async function buildDatabaseFallbackRankings({ admin, workspace, scan, defaultAssumptions }) {
  const { data: trends } = await admin
    .from('trends')
    .select('*')
    .order('confidence_score', { ascending: false })
    .limit(5);

  const rankings = [];

  for (const trend of trends || []) {
    const { data: signalEvents } = await admin
      .from('signal_events')
      .select('*')
      .eq('trend_id', trend.id)
      .order('published_at', { ascending: false })
      .limit(8);

    const assumptions = [
      ...(trend.metadata?.assumptions || []),
      ...defaultAssumptions,
      'Fresh scraping returned limited usable evidence, so the report includes relevant database-backed trend evidence as a fallback.',
    ].slice(0, 5);

    rankings.push({
      trend: {
        ...trend,
        metadata: {
          ...(trend.metadata || {}),
          assumptions,
        },
      },
      signalEvents: signalEvents || [],
      relevanceScore: scoreTrend(
        trend,
        { ...workspace, dimensions: scan.dimensions || [], horizons: scan.horizons || [] },
        signalEvents || []
      ),
      assumptions,
    });
  }

  rankings.sort((left, right) => right.relevanceScore - left.relevanceScore);
  return rankings;
}

async function createEmptyEvidenceReport({ admin, workspace, scan, defaultAssumptions, traceId }) {
  const assumptions = [
    ...defaultAssumptions,
    'No usable source evidence was available at generation time, so this report is intentionally conservative.',
    'Run the scan again later or broaden the questionnaire inputs to gather more public signals.',
  ].slice(0, 5);

  const summary = `No reliable public trend evidence was found yet for ${scan.query || workspace.focus || workspace.industry}.`;

  await admin.from('reports').insert({
    workspace_id: workspace.id,
    scan_id: scan.id,
    title: `${workspace.name} opportunity report`,
    summary,
    content: {
      body:
        'The scan completed, but the connected sources did not return enough credible evidence to rank opportunities confidently. Try a broader industry, geography, or problem statement and rerun the scan.',
      topTrendIds: [],
      assumptions,
      sourceCount: 0,
      query: scan.query,
      reportQuality: 'insufficient_evidence',
      traceId,
    },
  });
}

export async function assertScanAllowed({ organizationId }) {
  const admin = createAdminSupabaseClient();
  if (!admin) return { allowed: true, plan: getPlan('growth') };

  const { data: organization } = await admin.from('organizations').select('created_at').eq('id', organizationId).maybeSingle();
  const { data: firstWorkspace } = await admin
    .from('workspaces')
    .select('business_type')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: subscription } = await admin
    .from('subscriptions')
    .select('plan_code, status, current_period_start')
    .eq('organization_id', organizationId)
    .in('status', ['active', 'trialing'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const plan = getPlan(
    inferPlanCode({
      workspace: firstWorkspace,
      subscription,
      organizationCreatedAt: organization?.created_at,
    })
  );
  const periodStart = subscription?.current_period_start || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  const { data: workspaces } = await admin.from('workspaces').select('id').eq('organization_id', organizationId);
  const workspaceIds = (workspaces || []).map((item) => item.id);

  const { count } = await admin
    .from('scans')
    .select('id', { count: 'exact', head: true })
    .in('workspace_id', workspaceIds.length ? workspaceIds : ['00000000-0000-0000-0000-000000000000'])
    .gte('created_at', periodStart);

  if ((count || 0) >= plan.scanLimit) {
    return { allowed: false, reason: `Plan limit reached for ${plan.name}.` };
  }

  return { allowed: true, plan };
}

export async function createScan({ workspace, userId, query, dimensions, horizons, sourcePipelines = [], aiTools = [], traceId }) {
  const admin = createAdminSupabaseClient();
  if (!admin && isDemoWorkspace(workspace.id)) {
    return createDemoScan({ query, dimensions, horizons });
  }
  const { data: scan, error } = await admin
    .from('scans')
    .insert({
      workspace_id: workspace.id,
      status: 'queued',
      query,
      dimensions,
      horizons,
      created_by: userId,
    })
    .select('*')
    .single();

  if (error) throw error;

  await admin.from('job_runs').insert({
    workspace_id: workspace.id,
    scan_id: scan.id,
    job_type: 'scan_pipeline',
    status: 'queued',
    payload: { scanId: scan.id, traceId, sourcePipelines, aiTools },
  });

  return scan;
}

export async function runScanPipeline(scanId) {
  const admin = createAdminSupabaseClient();
  if (!admin) throw new Error('Supabase admin client not configured.');

  const { data: scan } = await admin.from('scans').select('*').eq('id', scanId).single();
  const { data: workspace } = await admin.from('workspaces').select('*').eq('id', scan.workspace_id).single();
  const { data: jobRun } = await admin
    .from('job_runs')
    .select('payload')
    .eq('scan_id', scanId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const traceId = jobRun?.payload?.traceId;
  const sourcePipelines = jobRun?.payload?.sourcePipelines || [];
  const aiTools = jobRun?.payload?.aiTools || [];

  await admin.from('scans').update({ status: 'running' }).eq('id', scanId);

  let scrapedSignals = [];

  try {
    scrapedSignals = await collectSignals({
      workspace,
      query: scan.query || workspace.focus || workspace.industry,
      sourcePipelines,
    });
  } catch (error) {
    scrapedSignals = [];
  }

  const clustered = await clusterSignalsIntoTrends({
    workspace,
    query: scan.query || workspace.focus || workspace.industry,
    signals: scrapedSignals,
  });

  const defaultAssumptions = buildDefaultAssumptions({
    workspace,
    query: scan.query,
    signals: scrapedSignals,
  });

  const trendRecords = clustered.map((cluster) =>
    buildTrendRecord(
      {
        ...cluster,
        assumptions: [...(cluster.assumptions || []), ...defaultAssumptions].slice(0, 5),
      },
      workspace,
      scrapedSignals
    )
  );

  const ranked = [];

  for (const record of trendRecords) {
    const { data: persistedTrend, error: trendError } = await admin
      .from('trends')
      .upsert({
        slug: record.slug,
        title: record.title,
        category: record.category,
        summary: record.summary,
        confidence_score: record.confidence_score,
        monetization_score: record.monetization_score,
        novelty_score: record.novelty_score,
        metadata: record.metadata,
      }, { onConflict: 'slug' })
      .select('*')
      .single();

    if (trendError) throw trendError;

    const preparedSignals = record.matchedSignals.map((signal) => ({
      trend_id: persistedTrend.id,
      source_name: signal.source_name,
      source_type: signal.source_type,
      source_url: signal.source_url,
      title: signal.title,
      content_excerpt: signal.content_excerpt,
      credibility_score: signal.credibility_score,
      momentum_score: signal.momentum_score,
      published_at: signal.published_at,
      metadata: {
        query: scan.query,
        workspaceId: workspace.id,
      },
    }));

    if (preparedSignals.length) {
      await admin.from('signal_events').insert(preparedSignals);
    }

    const relevanceScore = scoreTrend(
      persistedTrend,
      { ...workspace, dimensions: scan.dimensions || [], horizons: scan.horizons || [] },
      preparedSignals
    );

    ranked.push({
      trend: persistedTrend,
      signalEvents: preparedSignals,
      relevanceScore,
      assumptions: persistedTrend.metadata?.assumptions || [],
    });
  }

  ranked.sort((left, right) => right.relevanceScore - left.relevanceScore);
  let topRanked = ranked.slice(0, 5);

  if (!topRanked.length) {
    topRanked = await buildDatabaseFallbackRankings({
      admin,
      workspace,
      scan,
      defaultAssumptions,
      traceId,
    });
  }

  await admin.from('scan_results').delete().eq('scan_id', scanId);

  if (topRanked.length) {
    await admin.from('scan_results').insert(
      topRanked.map((item, index) => ({
        scan_id: scanId,
        trend_id: item.trend.id,
        rank: index + 1,
        relevance_score: item.relevanceScore,
        explanation: `${item.trend.summary || 'Strong match for workspace settings.'} Assumptions: ${item.assumptions.slice(0, 2).join(' ')}`,
        source_count: item.signalEvents.length,
      }))
    );
  } else {
    await createEmptyEvidenceReport({
      admin,
      workspace,
      scan,
      defaultAssumptions,
      traceId,
    });
  }

  let alertSummary = '';

  if (topRanked.length) {
    const evidence = topRanked.flatMap((item) => item.signalEvents).slice(0, 12);
    const report = await generateReportWithEvidence({
      workspace,
      trends: topRanked.map((item) => item.trend),
      evidence,
      aiTools,
    });
    alertSummary = report.summary;

    await admin.from('reports').insert({
      workspace_id: workspace.id,
      scan_id: scanId,
      title: `${workspace.name} opportunity report`,
      summary: report.summary,
      content: {
        body: report.report,
        topTrendIds: topRanked.map((item) => item.trend.id),
        assumptions: report.assumptions?.length ? report.assumptions : topRanked[0]?.assumptions || defaultAssumptions,
        sourceCount: scrapedSignals.length || evidence.length,
        query: scan.query,
        sourcePipelines,
        aiTools,
        reportQuality: scrapedSignals.length ? 'fresh_sources' : 'database_fallback',
        traceId,
      },
    });
  }

  if (topRanked[0]) {
    await admin.from('alerts').insert({
      workspace_id: workspace.id,
      trend_id: topRanked[0].trend.id,
      level: topRanked[0].relevanceScore > 85 ? 'high' : 'medium',
      title: `Fresh signal: ${topRanked[0].trend.title}`,
      body: alertSummary,
    });
  }

  await admin
    .from('scans')
    .update({ status: 'completed', completed_at: new Date().toISOString() })
    .eq('id', scanId);

  await admin.from('job_runs').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('scan_id', scanId);

  return topRanked;
}

export async function listWorkspaceResults(workspaceId) {
  const admin = createAdminSupabaseClient();
  if (!admin && isDemoWorkspace(workspaceId)) return getDemoWorkspaceResults();
  if (!admin) return [];

  const { data: scan } = await admin
    .from('scans')
    .select('id, status, created_at')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!scan) return [];

  const { data: results } = await admin
    .from('scan_results')
    .select('id, rank, relevance_score, explanation, source_count, trends(id, title, category, summary, confidence_score, metadata)')
    .eq('scan_id', scan.id)
    .order('rank', { ascending: true });

  const { data: report } = await admin
    .from('reports')
    .select('id, title, summary, content, created_at')
    .eq('scan_id', scan.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return { scan, results: results || [], report };
}

export async function saveTrendToWorkspace({ workspaceId, trendId, userId }) {
  const admin = createAdminSupabaseClient();
  if (!admin && isDemoWorkspace(workspaceId)) {
    return saveDemoTrend(trendId);
  }
  const { data, error } = await admin
    .from('saved_trends')
    .upsert({
      workspace_id: workspaceId,
      trend_id: trendId,
      saved_by: userId,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function addPipelineItem({ workspaceId, trendId, title, description, ownerUserId }) {
  const admin = createAdminSupabaseClient();
  if (!admin && isDemoWorkspace(workspaceId)) {
    return addDemoPipelineItem({ trendId, title, description });
  }
  const { data, error } = await admin
    .from('pipeline_items')
    .insert({
      workspace_id: workspaceId,
      trend_id: trendId,
      title,
      description,
      stage: 'idea',
      owner_user_id: ownerUserId,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function generateConceptsForTrend({ workspaceId, trendId }) {
  const admin = createAdminSupabaseClient();
  if (!admin && isDemoWorkspace(workspaceId)) {
    return generateDemoConcepts(trendId);
  }
  const { data: workspace } = await admin.from('workspaces').select('*').eq('id', workspaceId).single();
  const { data: trend } = await admin.from('trends').select('*').eq('id', trendId).single();
  const { data: evidence } = await admin
    .from('signal_events')
    .select('*')
    .eq('trend_id', trendId)
    .order('published_at', { ascending: false })
    .limit(6);

  return generateConceptsWithEvidence({
    workspace,
    trend,
    evidence: evidence || [],
  });
}
