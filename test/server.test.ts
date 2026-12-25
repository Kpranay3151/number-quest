import assert from 'node:assert';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { TestContext } from 'node:test';
import { createServer } from '../server/app.js';
import { createMemoryStore } from '../server/store.js';

const data = { xp: 5, ch: {}, sk: {}, done: {} };

async function startServer(t: TestContext): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'numberquest-'));
  await writeFile(path.join(root, 'index.html'), '<app-root></app-root>');
  const server = createServer({ root, store: createMemoryStore(), key: 'test-passcode' }).listen(0);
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

test('serves the app for routes, with security headers and nothing outside the root', async (t) => {
  const base = await startServer(t);
  const route = await fetch(base + '/chapter/2');
  assert.equal(route.status, 200);
  assert.match(route.headers.get('content-security-policy') ?? '', /default-src 'self'/);
  assert.equal((await fetch(base + '/missing.js')).status, 404);
  assert.equal((await fetch(base + '/..%2fpackage.json')).status, 404);
  assert.equal((await fetch(base + '/%2e%2e/package.json')).status, 404);
});
