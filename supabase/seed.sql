insert into public.trends (slug, title, category, summary, confidence_score, monetization_score, novelty_score, metadata)
values
  (
    'autonomous-exception-handling',
    'Autonomous exception-handling agents',
    'Technology',
    'AI agents are moving from copilots to closed-loop operational workflows in logistics and operations teams.',
    88,
    85,
    74,
    jsonb_build_object(
      'industryTags', jsonb_build_array('Logistics & supply chain', 'Manufacturing', 'Retail'),
      'businessTypes', jsonb_build_array('B2B startup', 'Enterprise'),
      'dimensionTags', jsonb_build_array('Technology', 'Economic', 'Consumer')
    )
  ),
  (
    'trustworthy-patient-ai',
    'Trustworthy patient AI copilots',
    'Consumer',
    'Healthcare buyers are adopting AI experiences that emphasize privacy, explainability, and trust.',
    84,
    80,
    70,
    jsonb_build_object(
      'industryTags', jsonb_build_array('Healthcare & biotech', 'Legal & compliance'),
      'businessTypes', jsonb_build_array('Enterprise', 'B2C brand'),
      'dimensionTags', jsonb_build_array('Consumer', 'Regulatory', 'Psychological')
    )
  ),
  (
    'embedded-treasury',
    'Embedded treasury products',
    'Economic',
    'Financial workflows are being absorbed into SaaS products serving operations, real estate, and B2B software teams.',
    86,
    89,
    68,
    jsonb_build_object(
      'industryTags', jsonb_build_array('Fintech & banking', 'Real estate', 'Logistics & supply chain'),
      'businessTypes', jsonb_build_array('B2B startup', 'Enterprise', 'VC / investor'),
      'dimensionTags', jsonb_build_array('Economic', 'Technology', 'Political')
    )
  )
on conflict (slug) do nothing;

insert into public.signal_events (trend_id, source_name, source_type, title, content_excerpt, credibility_score, momentum_score, published_at, metadata)
select
  t.id,
  s.source_name,
  s.source_type,
  s.title,
  s.content_excerpt,
  s.credibility_score,
  s.momentum_score,
  now() - (s.offset_days || ' days')::interval,
  '{}'::jsonb
from public.trends t
join (
  values
    ('autonomous-exception-handling', 'Logistics earnings calls', 'earnings', 'Automation budgets are shifting to autonomous exception handling', 'Operators are budgeting for AI systems that resolve delivery and dispatch exceptions.', 90, 88, 3),
    ('autonomous-exception-handling', 'Procurement job posts', 'jobs', 'New roles emphasize workflow automation and dispatch optimization', 'Hiring signals show operational teams investing in AI process automation.', 82, 77, 5),
    ('autonomous-exception-handling', 'Fleet operator communities', 'community', 'Operators discuss reduced SLA breaches from autonomous workflows', 'Community evidence points to measurable value in exception automation.', 70, 73, 2),
    ('trustworthy-patient-ai', 'Clinical pilots', 'case-study', 'Hospitals favor explainable AI copilots', 'Pilot programs show better adoption when AI advice includes transparency and privacy safeguards.', 89, 75, 8),
    ('trustworthy-patient-ai', 'Medical journals', 'research', 'Researchers highlight explainability as a core adoption driver', 'Research coverage continues to reinforce trust and governance needs.', 94, 68, 12),
    ('embedded-treasury', 'Founder interviews', 'primary', 'B2B software companies add treasury products for margin expansion', 'Founders increasingly treat embedded finance as a revenue layer, not just a feature.', 83, 80, 4),
    ('embedded-treasury', 'Banking API releases', 'platform', 'Banking APIs target embedded treasury and cash management use cases', 'Infrastructure vendors are shipping products for vertical SaaS treasury workflows.', 88, 85, 6)
) as s(slug, source_name, source_type, title, content_excerpt, credibility_score, momentum_score, offset_days)
  on s.slug = t.slug;
