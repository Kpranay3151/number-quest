import assert from 'node:assert';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { TestContext } from 'node:test';
import { createServer } from '../server/app.js';
import { createMemoryStore } from '../server/store.js';

const data = { xp: 5, ch: {}, sk: {}, done: {} };

async function startServer(t: TestContext, store = createMemoryStore()): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'numberquest-'));
  await writeFile(path.join(root, 'index.html'), '<app-root></app-root>');
  const server = createServer({ root, store, key: 'test-passcode' }).listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  return 'http://localhost:' + (server.address() as AddressInfo).port;
}

test('progress needs the passcode, saves, and rejects stale or bad writes', async (t) => {
  const base = await startServer(t);
  const call = (method: string, key: string, body?: unknown) =>
    fetch(base + '/api/progress', { method, headers: { 'x-sync-key': key }, body: JSON.stringify(body) });

  assert.equal((await call('GET', 'nope')).status, 401);
  assert.equal((await call('PUT', 'test-passcode', { rev: 0, data })).status, 200);
  assert.equal((await call('PUT', 'test-passcode', { rev: 0, data })).status, 409);
  assert.equal((await call('PUT', 'test-passcode', { rev: 1, data: { xp: 1 } })).status, 400);
  const saved = (await (await call('GET', 'test-passcode')).json()) as { data: { xp: number } };
  assert.equal(saved.data.xp, 5);
});

test('rejects badly typed and oversized progress', async (t) => {
  const base = await startServer(t);
  const put = (body: string) =>
    fetch(base + '/api/progress', { method: 'PUT', headers: { 'x-sync-key': 'test-passcode' }, body });
  const withData = (extra: object) => JSON.stringify({ rev: 0, data: { ...data, ...extra } });

  assert.equal((await put(withData({ coins: '<img src=x>' }))).status, 400);
  assert.equal((await put(withData({ sk: { a: { box: { $gt: 0 } } } }))).status, 400);
  assert.equal((await put('not json')).status, 400);
  assert.equal((await put('x'.repeat(300 * 1024))).status, 413);
});

test('limits wrong passcodes for one address without locking out others', async (t) => {
  const base = await startServer(t);
  const get = async (address: string, key: string) =>
    (await fetch(base + '/api/progress', { headers: { 'x-sync-key': key, 'cf-connecting-ip': address } }))
      .status;

  for (let i = 0; i < 10; i++) assert.equal(await get('203.0.113.1', 'guess'), 401);
  assert.equal(await get('203.0.113.1', 'test-passcode'), 429);
  assert.equal(await get('203.0.113.2', 'test-passcode'), 200);
});

test('reports a database failure without leaking details', async (t) => {
  t.mock.method(console, 'error', () => {});
  const fail = () => Promise.reject(new Error('secret-host unreachable'));
  const base = await startServer(t, { read: fail, write: fail });
  const response = await fetch(base + '/api/progress', { headers: { 'x-sync-key': 'test-passcode' } });

  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /secret-host/);
});

test('serves the app for routes, with security headers and nothing outside the root', async (t) => {
  const base = await startServer(t);
  const route = await fetch(base + '/chapter/2');
  assert.equal(route.status, 200);
  assert.match(route.headers.get('content-security-policy') ?? '', /default-src 'self'/);
  assert.equal((await fetch(base + '/missing.js')).status, 404);
  assert.equal((await fetch(base + '/..%2fpackage.json')).status, 404);
  assert.equal((await fetch(base + '/%2e%2e/package.json')).status, 404);
});
