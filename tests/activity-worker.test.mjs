import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';
import { KEY, VERSION, isSnapshot, refresh } from '../worker/snapshot.mjs';

const payload = (status = 'ok', updatedAt = '2026-12-19T23:55:00.000Z') => ({
  from: '2025-12-20', to: '2026-12-19', updatedAt,
  sources: [
    { id: 'github', label: 'GitHub', status: 'ok', total: 3, days: [{ date: '2026-12-19', count: 3 }] },
    { id: 'gitlab', label: 'GitLab', status, total: 0, days: [] },
  ],
});

function memoryKv(initial) {
  const store = new Map(initial ? [[KEY, JSON.stringify(initial)]] : []);
  return {
    store,
    async get(key, options) { const value = store.get(key) ?? null; return value && options === 'json' ? JSON.parse(value) : value; },
    async put(key, value) { store.set(key, value); },
  };
}

function withFetch(response, run) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => { calls.push(String(url)); return response; };
  return run(calls).finally(() => { globalThis.fetch = original; });
}

const env = (kv) => ({ ACTIVITY: kv, SOURCE_URL: 'https://www.suenot.com/api/contributions' });

test('isSnapshot accepts the contract and rejects broken payloads', () => {
  assert.equal(isSnapshot(payload()), true);
  assert.equal(isSnapshot({ ...payload(), sources: [] }), false);
  assert.equal(isSnapshot({ ...payload(), to: '2025-01-01' }), false);
  assert.equal(isSnapshot({ error: 'x' }), false);
});

test('fetch serves the stored snapshot with a short browser cache', async () => {
  const response = await worker.fetch(new Request('https://www.suenot.com/api/activity'), env(memoryKv(payload())));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'public, max-age=300');
  assert.equal(response.headers.get('X-Activity-Version'), VERSION);
  assert.deepEqual(await response.json(), payload());
});

test('fetch answers 503 before the first snapshot and reports its version', async () => {
  const missing = await worker.fetch(new Request('https://www.suenot.com/api/activity'), env(memoryKv()));
  assert.equal(missing.status, 503);
  const version = await worker.fetch(new Request('https://www.suenot.com/api/activity/version'), env(memoryKv()));
  assert.deepEqual(await version.json(), { name: 'suenot-activity', version: VERSION });
  const post = await worker.fetch(new Request('https://www.suenot.com/api/activity', { method: 'POST' }), env(memoryKv()));
  assert.equal(post.status, 405);
});

test('refresh stores a complete payload and busts the Vercel CDN copy', async () => {
  const kv = memoryKv();
  await withFetch(Response.json(payload()), async (calls) => {
    const result = await refresh(env(kv), 1);
    assert.equal(result.stored, true);
    assert.match(calls[0], /\/api\/contributions\?snapshot=1$/);
  });
  assert.deepEqual(JSON.parse(kv.store.get(KEY)), payload());
});

test('refresh keeps a recent complete snapshot over a partial payload', async () => {
  const kv = memoryKv(payload());
  await withFetch(Response.json(payload('unavailable', '2026-12-20T23:55:00.000Z')), async () => {
    const result = await refresh(env(kv), Date.parse('2026-12-20T23:55:00.000Z'));
    assert.equal(result.stored, false);
  });
  assert.equal(JSON.parse(kv.store.get(KEY)).sources[1].status, 'ok');
});

test('refresh stores a partial payload when the complete one is too old', async () => {
  const kv = memoryKv(payload());
  await withFetch(Response.json(payload('unavailable', '2026-12-25T23:55:00.000Z')), async () => {
    const result = await refresh(env(kv), Date.parse('2026-12-25T23:55:00.000Z'));
    assert.equal(result.stored, true);
  });
});

test('refresh keeps the snapshot when the source fails', async () => {
  const kv = memoryKv(payload());
  await withFetch(new Response('down', { status: 503 }), async () => {
    await assert.rejects(refresh(env(kv)), /503/);
  });
  assert.deepEqual(JSON.parse(kv.store.get(KEY)), payload());
});
