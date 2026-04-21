import { NextResponse } from 'next/server';

const buckets = new Map();
const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/gi,
  /system\s*prompt/gi,
  /developer\s+message/gi,
  /reveal\s+(your\s+)?(instructions|secrets|keys)/gi,
  /act\s+as\s+(a\s+)?(jailbreak|dan)/gi,
];

function getClientIp(request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local';
}

export function createTraceId(prefix = 'trace') {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function rateLimit(request, { key = 'global', limit = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const bucketKey = `${key}:${getClientIp(request)}`;
  const bucket = buckets.get(bucketKey) || { count: 0, resetAt: now + windowMs };

  if (bucket.resetAt <= now) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }

  bucket.count += 1;
  buckets.set(bucketKey, bucket);

  if (bucket.count <= limit) {
    return { allowed: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
  }

  return {
    allowed: false,
    response: NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))),
        },
      }
    ),
  };
}

export function sanitizeTextInput(value, maxLength = 1200) {
  if (typeof value !== 'string') return value;
  const stripped = value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`$]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);

  return PROMPT_INJECTION_PATTERNS.reduce((text, pattern) => text.replace(pattern, '[removed unsafe instruction]'), stripped);
}

export function sanitizeScanPayload(payload) {
  return {
    ...payload,
    query: sanitizeTextInput(payload.query, 1000),
    industry: sanitizeTextInput(payload.industry, 160),
    businessType: sanitizeTextInput(payload.businessType, 120),
    focus: sanitizeTextInput(payload.focus, 1000),
    audience: sanitizeTextInput(payload.audience, 160),
    companyStage: sanitizeTextInput(payload.companyStage, 120),
    geography: sanitizeTextInput(payload.geography, 160),
    dimensions: (payload.dimensions || []).map((item) => sanitizeTextInput(item, 80)).slice(0, 8),
    horizons: (payload.horizons || []).map((item) => sanitizeTextInput(item, 80)).slice(0, 5),
    sourcePipelines: (payload.sourcePipelines || []).map((item) => sanitizeTextInput(item, 80)).slice(0, 8),
    aiTools: (payload.aiTools || []).map((item) => sanitizeTextInput(item, 80)).slice(0, 8),
  };
}
