/* GET and PUT /api/progress, protected by the sync passcode. */
import { createHash, timingSafeEqual } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';
import { isProgress } from '../shared/progress.js';
import { readBody, sendJson } from './http.js';
import { Store } from './store.js';

const MAX_BODY_BYTES = 200 * 1024;
const MAX_FAILURES = 10;
const WINDOW_MS = 60_000;

/** Compares in constant time. */
function matches(a: string, b: string): boolean {
  const digest = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function parsePayload(text: string): { rev?: unknown; data?: unknown } | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function createProgressApi(store: Store, key: string) {
  let failures = 0;
  let windowStart = Date.now();

  return async function handleProgress(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (Date.now() - windowStart > WINDOW_MS) {
      failures = 0;
      windowStart = Date.now();
    }
    if (failures >= MAX_FAILURES) {
      return sendJson(response, 429, { error: 'Too many wrong passcodes. Wait a minute.' });
    }
    if (!matches(String(request.headers['x-sync-key'] ?? ''), key)) {
      failures++;
      return sendJson(response, 401, { error: 'Wrong passcode' });
    }
    if (request.method === 'GET') return sendJson(response, 200, await store.read());
    if (request.method !== 'PUT') return sendJson(response, 405, { error: 'Method not allowed' });

    const payload = parsePayload(await readBody(request, MAX_BODY_BYTES));
    const rev = payload?.rev;
    if (typeof rev !== 'number' || !Number.isInteger(rev) || !isProgress(payload?.data)) {
      return sendJson(response, 400, { error: 'Bad request' });
    }
    if (await store.write(rev, payload.data)) return sendJson(response, 200, { rev: rev + 1 });
    return sendJson(response, 409, await store.read());
  };
}
