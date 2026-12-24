const DAY = 86_400_000;
const HOUR = 3_600_000;
const GITLAB_ORIGIN = 'https://gitlab.com';
/** One page takes 1-2 s and a year is over 50 pages: one by one they do not fit in the time limit. */
const GITLAB_PAGES_AT_ONCE = 8;

export function dateWindow(now = new Date()) {
  const end = new Date(now);
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() + 1));
  start.setUTCFullYear(start.getUTCFullYear() - 1);
  return { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10), until: end.toISOString() };
}

async function json(url, options) {
  const signal = AbortSignal.any([AbortSignal.timeout(15_000), ...(options.signal ? [options.signal] : [])]);
  const response = await fetch(url, { ...options, signal, redirect: 'error' });
  if (!response.ok) throw Object.assign(new Error(`Contribution provider unavailable (HTTP ${response.status})`), { status: response.status });
  return { data: await response.json(), headers: response.headers };
}

/**
 * Tries a request up to three times: one failed page must not lose the whole year.
 * A refusal (4xx: bad token, rate limit) is final; asking again only spends the limit.
 */
async function retried(url, options) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await json(url, options);
    } catch (error) {
      if (attempt === 3 || (error.status >= 400 && error.status < 500) || options.signal?.aborted) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 500));
    }
  }
}

export function calendar(window, counts) {
  const days = [];
  for (let time = Date.parse(window.from); time <= Date.parse(window.to); time += DAY) {
    const date = new Date(time).toISOString().slice(0, 10);
    const count = counts.get(date) ?? 0;
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid contribution count');
    days.push({ date, count });
  }
  return { days, total: days.reduce((sum, day) => sum + day.count, 0) };
}

export async function github(window, token) {
  if (!token) throw new Error('GitHub credentials unavailable');
  const { data, headers } = await json('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query($from: DateTime!, $to: DateTime!) {
        viewer {
          login
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
          }
        }
      }`,
      variables: { from: `${window.from}T00:00:00Z`, to: window.until },
    }),
  });
  if (data.errors?.length || data.data?.viewer?.login?.toLowerCase() !== 'suenot') throw new Error('GitHub contribution access unavailable');
  // GitHub silently omits private/internal contributions without this scope, even with `repo`.
  const scopes = (headers.get('x-oauth-scopes') ?? '').split(',').map((scope) => scope.trim());
  if (!scopes.includes('read:user') && !scopes.includes('user')) throw new Error('GitHub private contribution access unavailable');
  const source = data.data?.viewer?.contributionsCollection?.contributionCalendar;
  if (!Array.isArray(source?.weeks)) throw new Error('Invalid GitHub calendar');
  const counts = new Map();
  for (const week of source.weeks) for (const day of week.contributionDays) {
    if (counts.has(day.date)) throw new Error('Duplicate contribution date');
    counts.set(day.date, day.contributionCount);
  }
  const result = calendar(window, counts);
  if (result.total !== source.totalContributions) throw new Error('Incomplete GitHub calendar');
  return result;
}

/** The heatmap of the GitLab profile, private projects included: the whole year in one request. */
async function gitlabCalendar(window, base, headers) {
  const { data } = await json(`${base.origin}/api/graphql`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: '{ currentUser { username contributionCalendar { totalCount utcOffset days { date count } } } }' }),
  });
  const user = data.data?.currentUser;
  const source = user?.contributionCalendar;
  if (data.errors?.length || user?.username !== 'suenot' || !source?.days?.length) throw new Error('no calendar in the answer');
  // GitLab counts days in the account's timezone; the window is in UTC.
  if (source.utcOffset !== 0) throw new Error('the calendar is not in UTC');
  const counts = new Map(source.days.map((day) => [day.date, day.count]));
  if (source.days.reduce((sum, day) => sum + day.count, 0) !== source.totalCount || counts.size !== source.days.length) throw new Error('incomplete calendar');
  return calendar(window, counts);
}

export async function gitlab(window, token, origin = GITLAB_ORIGIN) {
  if (!token) throw new Error('GitLab credentials unavailable');
  const base = new URL(origin);
  if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/') throw new Error('Invalid GitLab origin');
  const headers = { Authorization: `Bearer ${token}` };
  // GitLab marks the calendar field as an experiment, so the Events API stays as the fallback.
  try {
    return await gitlabCalendar(window, base, headers);
  } catch (error) {
    console.warn(`contributions: gitlab calendar failed (${error.message}), reading events`);
  }
  const signal = AbortSignal.timeout(40_000);
  const { data: user } = await retried(`${base.origin}/api/v4/user`, { headers, signal });
  if (user.username !== 'suenot' || !Number.isSafeInteger(user.id)) throw new Error('Unexpected GitLab account');
  const counts = new Map();
  const seen = new Set();
  const after = new Date(Date.parse(window.from) - DAY).toISOString().slice(0, 10);
  const before = new Date(Date.parse(window.to) + DAY).toISOString().slice(0, 10);
  const fetchPage = (page) => retried(`${base.origin}/api/v4/users/${user.id}/events?after=${after}&before=${before}&per_page=100&page=${page}&sort=asc`, { headers, signal });
  for (let first = 1; first <= 200; first += GITLAB_PAGES_AT_ONCE) {
    // Pages past the end come back empty; the loop below returns before reading them.
    const batch = await Promise.all(Array.from({ length: GITLAB_PAGES_AT_ONCE }, (_, index) => fetchPage(first + index)));
    for (const [index, { data: events, headers: responseHeaders }] of batch.entries()) {
      if (!Array.isArray(events)) throw new Error('Invalid GitLab events');
      for (const event of events) {
        if (!Number.isSafeInteger(event.id) || !Number.isFinite(Date.parse(event.created_at))) throw new Error('Invalid GitLab event');
        if (event.author_id !== user.id || seen.has(event.id)) continue;
        // Created, moved or joined projects: the calendar does not count them either.
        if (!event.push_data && (event.target_type ?? 'Project') === 'Project') continue;
        seen.add(event.id);
        const date = new Date(event.created_at).toISOString().slice(0, 10);
        if (date >= window.from && date <= window.to && Date.parse(event.created_at) <= Date.parse(window.until)) {
          counts.set(date, (counts.get(date) ?? 0) + 1);
        }
      }
      const next = responseHeaders.get('x-next-page');
      if (next === '' || (next === null && events.length < 100)) return calendar(window, counts);
      if (next !== null && Number(next) !== first + index + 1) throw new Error('Invalid GitLab pagination');
    }
  }
  throw new Error('Incomplete GitLab history');
}

let cached;
let pending;

export async function collect(now = new Date()) {
  const window = dateWindow(now);
  let gitlabLabel = 'GitLab';
  try { gitlabLabel += ` · ${new URL(process.env.CONTRIBUTIONS_GITLAB_URL || GITLAB_ORIGIN).hostname}`; } catch { /* Invalid configuration is reported as unavailable below. */ }
  const results = await Promise.allSettled([
    github(window, process.env.CONTRIBUTIONS_GITHUB_TOKEN),
    gitlab(window, process.env.CONTRIBUTIONS_GITLAB_TOKEN, process.env.CONTRIBUTIONS_GITLAB_URL),
  ]);
  // The reason goes to the function log only; visitors see just "unavailable".
  results.forEach((result, index) => {
    if (result.status === 'rejected') console.error(`contributions: ${index === 0 ? 'github' : 'gitlab'} failed: ${result.reason?.message}`);
  });
  const sources = results.map((result, index) => ({
    id: index === 0 ? 'github' : 'gitlab',
    label: index === 0 ? 'GitHub' : gitlabLabel,
    status: result.status === 'fulfilled' ? 'ok' : 'unavailable',
    ...(result.status === 'fulfilled' ? result.value : { days: [], total: 0 }),
  }));
  return { from: window.from, to: window.to, updatedAt: now.toISOString(), sources };
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // Only aggregate counts cross this boundary; upstream objects and errors never leave the server.
  const now = Date.now();
  if (!cached || now >= cached.expires || cached.data.to !== new Date(now).toISOString().slice(0, 10)) {
    pending ??= collect().then((data) => {
      const complete = data.sources.every((source) => source.status === 'ok');
      cached = { data, expires: Date.now() + (complete ? HOUR : 60_000) };
    }).finally(() => { pending = undefined; });
    await pending;
  }
  const data = cached.data;
  const available = data.sources.some((source) => source.status === 'ok');
  const complete = data.sources.every((source) => source.status === 'ok');
  res.setHeader('Cache-Control', available ? `public, max-age=0, s-maxage=${complete ? 3600 : 60}, stale-while-revalidate=60` : 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(available ? 200 : 503);
  if (req.method === 'HEAD') return res.end();
  return res.json(data);
}
