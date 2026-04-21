import { XMLParser } from 'fast-xml-parser';
import { getOpenAIClient } from '../openai';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseTagValue: true,
  trimValues: true,
});

const DEFAULT_PIPELINES = ['news', 'community', 'research', 'developer', 'reference'];

function normalizeWhitespace(value = '') {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function truncate(value = '', length = 320) {
  return value.length > length ? `${value.slice(0, length - 1)}…` : value;
}

function slugify(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

function uniqueBy(items, selector) {
  const seen = new Set();
  return items.filter((item) => {
    const key = selector(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function buildQueries(workspace, query) {
  const values = [query, workspace.industry, workspace.focus]
    .filter(Boolean)
    .map((item) => item.trim())
    .filter(Boolean);

  return uniqueBy(values, (item) => item.toLowerCase()).slice(0, 3);
}

async function fetchGoogleNewsSignals(term) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(term)}&hl=en-IN&gl=IN&ceid=IN:en`;
  const response = await fetch(url, { next: { revalidate: 0 } });
  if (!response.ok) return [];
  const xml = await response.text();
  const parsed = parser.parse(xml);
  const items = parsed?.rss?.channel?.item || [];
  const list = Array.isArray(items) ? items : [items];

  return list.slice(0, 8).map((item) => ({
    source_name: 'Google News',
    source_type: 'news',
    source_url: item.link,
    title: truncate(normalizeWhitespace(item.title || '')),
    content_excerpt: truncate(normalizeWhitespace(item.description || '')),
    credibility_score: 78,
    momentum_score: 70,
    published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
    source_query: term,
  }));
}

async function fetchHackerNewsSignals(term) {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(term)}&tags=story&hitsPerPage=8`;
  const response = await fetch(url, { next: { revalidate: 0 } });
  if (!response.ok) return [];
  const json = await response.json();

  return (json.hits || []).slice(0, 8).map((item) => ({
    source_name: 'Hacker News',
    source_type: 'community',
    source_url: item.url || item.story_url || `https://news.ycombinator.com/item?id=${item.objectID}`,
    title: truncate(normalizeWhitespace(item.title || item.story_title || '')),
    content_excerpt: truncate(normalizeWhitespace(item.story_text || item.comment_text || item._highlightResult?.title?.value || '')),
    credibility_score: 72,
    momentum_score: 76,
    published_at: item.created_at || new Date().toISOString(),
    source_query: term,
  }));
}

async function fetchArxivSignals(term) {
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(term)}&start=0&max_results=5`;
  const response = await fetch(url, { next: { revalidate: 0 } });
  if (!response.ok) return [];
  const xml = await response.text();
  const parsed = parser.parse(xml);
  const entries = parsed?.feed?.entry || [];
  const list = Array.isArray(entries) ? entries : [entries];

  return list
    .filter(Boolean)
    .map((item) => ({
      source_name: 'arXiv',
      source_type: 'research',
      source_url: typeof item.id === 'string' ? item.id : item.id?.['#text'],
      title: truncate(normalizeWhitespace(item.title || '')),
      content_excerpt: truncate(normalizeWhitespace(item.summary || '')),
      credibility_score: 86,
      momentum_score: 60,
      published_at: item.published ? new Date(item.published).toISOString() : new Date().toISOString(),
      source_query: term,
    }));
}

async function fetchRedditSignals(term) {
  const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(term)}&sort=relevance&t=month&limit=8`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'claire-ai/1.0',
    },
    next: { revalidate: 0 },
  });
  if (!response.ok) return [];
  const json = await response.json();

  return (((json.data || {}).children || []).map((item) => item.data) || []).slice(0, 8).map((item) => ({
    source_name: 'Reddit',
    source_type: 'community',
    source_url: `https://www.reddit.com${item.permalink}`,
    title: truncate(normalizeWhitespace(item.title || '')),
    content_excerpt: truncate(normalizeWhitespace(item.selftext || '')),
    credibility_score: 60,
    momentum_score: Math.min(90, (item.ups || 0) / 20 + 45),
    published_at: item.created_utc ? new Date(item.created_utc * 1000).toISOString() : new Date().toISOString(),
    source_query: term,
  }));
}

async function fetchCrossrefSignals(term) {
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(term)}&rows=5&sort=published&order=desc`;
  const response = await fetch(url, { next: { revalidate: 0 } });
  if (!response.ok) return [];
  const json = await response.json();

  return (json.message?.items || []).slice(0, 5).map((item) => ({
    source_name: 'Crossref',
    source_type: 'research',
    source_url: item.URL,
    title: truncate(normalizeWhitespace((item.title || [])[0] || '')),
    content_excerpt: truncate(normalizeWhitespace((item.subtitle || [])[0] || item['container-title']?.[0] || 'Published research signal')),
    credibility_score: 82,
    momentum_score: 52,
    published_at: item.created?.['date-time'] || new Date().toISOString(),
    source_query: term,
  }));
}

async function fetchGithubSignals(term) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(term)}&sort=updated&order=desc&per_page=5`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'claire-ai/1.0',
    },
    next: { revalidate: 0 },
  });
  if (!response.ok) return [];
  const json = await response.json();

  return (json.items || []).slice(0, 5).map((item) => ({
    source_name: 'GitHub',
    source_type: 'developer',
    source_url: item.html_url,
    title: truncate(normalizeWhitespace(item.full_name || item.name || '')),
    content_excerpt: truncate(normalizeWhitespace(item.description || 'Repository activity signal')),
    credibility_score: 68,
    momentum_score: Math.min(92, 42 + Math.log10((item.stargazers_count || 0) + 1) * 15),
    published_at: item.updated_at || new Date().toISOString(),
    source_query: term,
  }));
}

async function fetchWikipediaSignals(term) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&format=json&origin=*&srlimit=5`;
  const response = await fetch(url, { next: { revalidate: 0 } });
  if (!response.ok) return [];
  const json = await response.json();

  return (json.query?.search || []).slice(0, 5).map((item) => ({
    source_name: 'Wikipedia',
    source_type: 'reference',
    source_url: `https://en.wikipedia.org/?curid=${item.pageid}`,
    title: truncate(normalizeWhitespace(item.title || '')),
    content_excerpt: truncate(normalizeWhitespace(item.snippet || 'Reference context signal')),
    credibility_score: 64,
    momentum_score: 38,
    published_at: new Date().toISOString(),
    source_query: term,
  }));
}

function normalizePipelines(sourcePipelines = []) {
  const selected = sourcePipelines.length ? sourcePipelines : DEFAULT_PIPELINES;
  const livePipelines = selected.filter((item) => item !== 'search-api');
  return new Set(livePipelines.length ? livePipelines : DEFAULT_PIPELINES);
}

export async function collectSignals({ workspace, query, sourcePipelines = [] }) {
  const queries = buildQueries(workspace, query);
  const collectors = [];
  const pipelines = normalizePipelines(sourcePipelines);
  const techContext = /ai|technology|software|automation|agent|developer|code|cloud|data/i.test(`${query || ''} ${workspace.industry || ''} ${workspace.focus || ''}`);

  for (const term of queries) {
    if (pipelines.has('news')) {
      collectors.push(fetchGoogleNewsSignals(term));
    }
    if (pipelines.has('community')) {
      collectors.push(fetchHackerNewsSignals(term));
      collectors.push(fetchRedditSignals(term));
    }
    if (pipelines.has('research')) {
      collectors.push(fetchArxivSignals(term));
      collectors.push(fetchCrossrefSignals(term));
    }
    if (pipelines.has('developer') && techContext) {
      collectors.push(fetchGithubSignals(term));
    }
    if (pipelines.has('reference')) {
      collectors.push(fetchWikipediaSignals(term));
    }
  }

  const settled = await Promise.allSettled(collectors);
  const signals = settled
    .filter((result) => result.status === 'fulfilled')
    .flatMap((result) => result.value)
    .filter((item) => item.title);

  return uniqueBy(signals, (item) => `${item.source_name}:${item.title.toLowerCase()}`).slice(0, 45);
}

function fallbackClusters(signals, query, workspace) {
  const topSignals = signals.slice(0, 12);
  if (!topSignals.length) return [];

  const groups = [
    {
      title: `${query || workspace.industry} demand shift`,
      category: 'Market',
      summary: 'Demand signals suggest a rising need for better products, workflows, or services in this space.',
      assumptions: [
        'Public discussion volume is treated as a proxy for market attention, not guaranteed revenue.',
        'Recent signals are weighted more heavily than older ones.',
      ],
      matched_signal_indices: topSignals.map((_, index) => index).slice(0, 5),
      confidence_score: 76,
    },
    {
      title: `Operational automation in ${workspace.industry}`,
      category: 'Technology',
      summary: 'Automation and AI workflow themes are appearing across product, hiring, and operator signals.',
      assumptions: [
        'Signals from technical communities may overrepresent early adopters.',
        'Research and discussion do not always mean immediate budget availability.',
      ],
      matched_signal_indices: topSignals.map((_, index) => index).slice(3, 8),
      confidence_score: 72,
    },
    {
      title: `Trust, compliance, and adoption barriers`,
      category: 'Policy',
      summary: 'Adoption is shaped not only by product capability but also by trust, governance, and operational fit.',
      assumptions: [
        'Regulatory and trust signals are treated as adoption constraints rather than pure negative signals.',
        'The scan assumes the workspace is targeting professional buyers or high-stakes use cases.',
      ],
      matched_signal_indices: topSignals.map((_, index) => index).slice(6, 10),
      confidence_score: 68,
    },
  ];

  return groups.filter((item) => item.matched_signal_indices.length > 0);
}

function extractJsonArray(text = '') {
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch (error) {
    return null;
  }
}

export async function clusterSignalsIntoTrends({ workspace, query, signals }) {
  const client = getOpenAIClient();
  if (!client || !signals.length) {
    return fallbackClusters(signals, query, workspace);
  }

  const prompt = `You are clustering scraped trend signals for a professional SaaS trend intelligence product.

Return ONLY a JSON array. Each object must contain:
- title
- category
- summary
- confidence_score
- assumptions (array of 2-4 strings)
- matched_signal_indices (array of integers that refer to the signals below)

Rules:
- Create 3 to 5 high-signal trends only.
- Use only evidence from the supplied signals.
- Assumptions must be explicit, business-relevant, and honest.
- Prefer categories like Market, Technology, Consumer, Economic, Policy, Operations.

Workspace:
- Industry: ${workspace.industry || 'Unknown'}
- Business type: ${workspace.business_type || 'Unknown'}
- Focus: ${workspace.focus || 'Unknown'}
- Query: ${query || 'Unknown'}

Signals:
${signals
  .map(
    (item, index) =>
      `${index}. [${item.source_name} | ${item.source_type}] ${item.title} -- ${item.content_excerpt || 'No excerpt'}`
  )
  .join('\n')}`;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.4',
      reasoning: { effort: 'medium' },
      instructions: 'Return only valid JSON. No markdown fences.',
      input: prompt,
    });

    const parsed = extractJsonArray(response.output_text || '');
    return Array.isArray(parsed) && parsed.length ? parsed : fallbackClusters(signals, query, workspace);
  } catch (error) {
    return fallbackClusters(signals, query, workspace);
  }
}

export function buildSourceCoverage(signals) {
  const coverage = {};
  for (const item of signals) {
    coverage[item.source_name] = (coverage[item.source_name] || 0) + 1;
  }
  return coverage;
}

export function buildDefaultAssumptions({ workspace, query, signals }) {
  const sourceNames = uniqueBy(signals, (item) => item.source_name)
    .map((item) => item.source_name)
    .slice(0, 4);

  return [
    `The scan assumes "${query || workspace.focus || workspace.industry}" reflects the primary opportunity being evaluated.`,
    `Signals were gathered from ${sourceNames.join(', ') || 'public sources'}, which may not represent the full market.`,
    'Public web signals are treated as directional evidence, not proof of immediate buying intent.',
  ];
}

export function buildTrendRecord(cluster, workspace, signals) {
  const matchedSignals = (cluster.matched_signal_indices || [])
    .map((index) => signals[index])
    .filter(Boolean);

  return {
    slug: slugify(`${workspace.industry || 'market'}-${cluster.title}`),
    title: cluster.title,
    category: cluster.category || 'Market',
    summary: cluster.summary,
    confidence_score: cluster.confidence_score || 70,
    monetization_score: Math.min(95, 60 + matchedSignals.length * 5),
    novelty_score: 68,
    metadata: {
      assumptions: cluster.assumptions || [],
      sourceCoverage: buildSourceCoverage(matchedSignals),
      businessTypes: [workspace.business_type].filter(Boolean),
      industryTags: [workspace.industry].filter(Boolean),
      dimensionTags: [],
      matchedSignalTitles: matchedSignals.map((item) => item.title),
    },
    matchedSignals,
  };
}
