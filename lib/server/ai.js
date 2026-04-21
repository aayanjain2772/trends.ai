import { getOpenAIClient } from '../openai';

function fallbackReport(topTrend, workspace, evidence, aiTools = []) {
  const context = `${workspace.industry || 'the selected industry'} / ${workspace.business_type || 'the selected model'} / ${workspace.focus || 'the selected focus'}`;
  const lenses = aiTools.length ? aiTools.join(', ') : 'claire-openai';
  return {
    summary: `For ${workspace.name}, the strongest opportunity is ${topTrend.title} because it matches ${context} and shows the highest source-backed relevance.`,
    report: `Personalized readout for ${workspace.name}\n\nMarket context:\n${context}\n\nSelected AI perspectives:\n${lenses}\n\nRecommended opportunity:\n${topTrend.title}\n\nWhy it matters for this workspace:\n${topTrend.summary || 'The trend has strong momentum across trusted source clusters.'}\n\nSuggested next action:\nValidate the buyer pain with 8-12 target users before building. Prioritize evidence from sources that match your geography, buyer type, and business model.\n\nSource evidence:\n${evidence
      .slice(0, 5)
      .map((item) => `- ${item.source_name}: ${item.title || item.content_excerpt || 'Signal detected'}`)
      .join('\n')}`,
    assumptions: topTrend.metadata?.assumptions || [],
  };
}

export async function generateReportWithEvidence({ workspace, trends, evidence, aiTools = [] }) {
  const client = getOpenAIClient();
  const topTrend = trends[0];

  if (!topTrend) {
    return {
      summary: 'No trend evidence was available for this scan.',
      report: 'Add more signal events through ingestion jobs, then rerun the scan.',
      assumptions: [],
    };
  }

  if (!client) {
    return fallbackReport(topTrend, workspace, evidence, aiTools);
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.4',
      reasoning: { effort: 'medium' },
      instructions:
        'You are a senior market intelligence analyst inside claire. Use only supplied evidence. Personalize every section to the workspace industry, business type, focus, audience/stage/geography if present in Focus. Do not write generic trend commentary. Do not invent facts. If AI perspective labels are provided, use them as analysis lenses only unless explicit provider outputs are supplied.',
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `Workspace: ${workspace.name}\nIndustry: ${workspace.industry || 'Unknown'}\nBusiness type: ${workspace.business_type || 'Unknown'}\nFocus/audience/stage/geography context: ${workspace.focus || 'Unknown'}\nRequested AI perspectives: ${aiTools.length ? aiTools.join(', ') : 'claire-openai'}\n\nTop trends:\n${trends
                .map((trend, index) => `${index + 1}. ${trend.title} | ${trend.summary || ''}`)
                .join('\n')}\n\nEvidence:\n${evidence
                .slice(0, 8)
                .map(
                  (item) =>
                    `- ${item.source_name} (${item.source_type}) | ${item.title || ''} | ${item.content_excerpt || ''}`
                )
                .join('\n')}\n\nReturn this exact structure:\n1. First line: a specific one-sentence executive summary for this workspace.\n2. Personalized market read: explain why this trend matters for the selected industry, business model, audience, stage, and geography.\n3. Why now: cite evidence source names and explain what changed.\n4. Opportunity wedge: what product, workflow, or offer the user could test first.\n5. Perspective check: one short paragraph comparing the selected AI analysis lenses and what each would likely question.\n6. Risks and assumptions: list what must be true for the recommendation to hold.\n7. Next 7 days: 3 concrete validation actions.\nKeep it concise, direct, and source-aware.`,
            },
          ],
        },
      ],
    });

    const text = response.output_text || '';
    const [summaryLine, ...rest] = text.split('\n').filter(Boolean);
    const fallback = fallbackReport(topTrend, workspace, evidence, aiTools);

    return {
      summary: summaryLine || fallback.summary,
      report: rest.join('\n') || text || fallback.report,
      assumptions: topTrend.metadata?.assumptions || [],
    };
  } catch (error) {
    return fallbackReport(topTrend, workspace, evidence, aiTools);
  }
}

export async function generateConceptsWithEvidence({ workspace, trend, evidence }) {
  const client = getOpenAIClient();
  const evidenceSummary = evidence
    .slice(0, 5)
    .map((item) => `${item.source_name}: ${item.title || item.content_excerpt || 'Signal detected'}`)
    .join('\n');

  if (!client) {
    return [
      {
        title: `Launch pilot around ${trend.title}`,
        description: `Run a paid pilot for ${workspace.business_type || 'your buyers'} focused on ${workspace.focus || workspace.industry}.`,
      },
      {
        title: `Package ${trend.title} into a premium workflow`,
        description: 'Monetize the strongest signal as a measurable workflow outcome, not a generic feature.',
      },
    ];
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-5.4',
      reasoning: { effort: 'medium' },
      instructions:
        'You generate practical SaaS innovation concepts. Base every idea on the provided evidence and the workspace business context.',
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: `Workspace: ${workspace.name}\nIndustry: ${workspace.industry || ''}\nBusiness type: ${
                workspace.business_type || ''
              }\nFocus: ${workspace.focus || ''}\nTrend: ${trend.title}\nTrend summary: ${
                trend.summary || ''
              }\nEvidence:\n${evidenceSummary}\n\nReturn exactly 3 concepts. Format each as:\nTitle: ...\nDescription: ...`,
            },
          ],
        },
      ],
    });

    const blocks = (response.output_text || '')
      .split(/Title:\s+/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => {
        const [titleLine, ...rest] = chunk.split('\n');
        return {
          title: titleLine.trim(),
          description: rest.join('\n').replace(/^Description:\s*/i, '').trim(),
        };
      });

    return blocks.length ? blocks : [{ title: `Explore ${trend.title}`, description: 'No AI concepts returned.' }];
  } catch (error) {
    return [
      {
        title: `Launch pilot around ${trend.title}`,
        description: `Run a paid pilot for ${workspace.business_type || 'your buyers'} focused on ${workspace.focus || workspace.industry}.`,
      },
      {
        title: `Package ${trend.title} into a premium workflow`,
        description: 'Monetize the strongest signal as a measurable workflow outcome, not a generic feature.',
      },
    ];
  }
}
