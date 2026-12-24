/**
 * Snapshot logic of suenot-activity (entry: worker/index.mjs): the daily snapshot of the code activity calendar, served from Cloudflare.
 *
 * Once a day the cron calls the Vercel function /api/contributions (which collects GitHub and
 * GitLab activity; that takes a few seconds, and its GitLab fallback too many subrequests for the
 * Workers Free plan) and stores its JSON in Workers KV. Visitors read the snapshot at /api/activity, so
 * no visit waits for GitHub or GitLab. The page falls back to the live function when the
 * snapshot is missing, invalid or older than two days.
 */
import pkg from '../package.json' with { type: 'json' };

export const KEY = 'contributions';
export const VERSION = pkg.version;
const DAY_MS = 86400000;
/** A partial snapshot never replaces a complete one younger than this. */
const KEEP_COMPLETE_MS = 3 * DAY_MS;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

/** Shape check of the contract shared with src/components/Contributions.astro (which checks it fully). */
export function isSnapshot(value) {
  if (!value || typeof value !== 'object') return false;
  if (!datePattern.test(value.from) || !datePattern.test(value.to) || value.to < value.from) return false;
  if (typeof value.updatedAt !== 'string' || Number.isNaN(Date.parse(value.updatedAt))) return false;
  if (!Array.isArray(value.sources) || value.sources.length === 0) return false;
  return value.sources.every((source) => source
    && (source.id === 'github' || source.id === 'gitlab')
    && (source.status === 'ok' || source.status === 'unavailable')
    && Number.isSafeInteger(source.total) && source.total >= 0
    && Array.isArray(source.days));
}

const isComplete = (snapshot) => snapshot.sources.every((source) => source.status === 'ok');

/** Collects a fresh payload from the Vercel function and stores it. */
export async function refresh(env, now = Date.now()) {
  const url = new URL(env.SOURCE_URL);
  url.searchParams.set('snapshot', String(now)); // past the Vercel CDN copy
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': `suenot-activity/${VERSION}` },
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw new Error(`source answered ${response.status}`);
  const data = await response.json();
  if (!isSnapshot(data)) throw new Error('source sent an invalid payload');
  if (!isComplete(data)) {
    const current = await env.ACTIVITY.get(KEY, 'json');
    if (current && isSnapshot(current) && isComplete(current) && now - Date.parse(current.updatedAt) < KEEP_COMPLETE_MS) {
      return { stored: false, reason: 'partial payload; kept the complete snapshot', updatedAt: current.updatedAt };
    }
  }
  await env.ACTIVITY.put(KEY, JSON.stringify(data));
  return { stored: true, complete: isComplete(data), updatedAt: data.updatedAt };
}

function json(body, status, cache) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' },
  });
}


/** GET /api/activity and /api/activity/version. */
export async function handleFetch(request, env) {
  const { pathname } = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (pathname === '/api/activity/version') return json({ name: 'suenot-activity', version: VERSION }, 200, 'no-store');
  if (pathname !== '/api/activity') return json({ error: 'Not found' }, 404, 'no-store');
  const body = await env.ACTIVITY.get(KEY, { cacheTtl: 3600 });
  if (!body) return json({ error: 'No snapshot yet' }, 503, 'no-store');
  return new Response(request.method === 'HEAD' ? null : body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'X-Activity-Version': VERSION,
    },
  });
}
