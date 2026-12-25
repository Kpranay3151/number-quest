/* GET and PUT /api/progress, protected by the sync passcode. */
import { createHash, timingSafeEqual } from 'node:crypto';
import { IncomingMessage, ServerResponse } from 'node:http';
import { isProgress } from '../shared/progress.js';
import { BodyTooLargeError, clientAddress, readBody, sendJson } from './http.js';
import { createRateLimiter } from './rate-limit.js';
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
  const limiter = createRateLimiter(MAX_FAILURES, WINDOW_MS);

  async function exchange(request: IncomingMessage, response: ServerResponse): Promise<void> {
    if (request.method === 'GET') return sendJson(response, 200, await store.read());

    const payload = parsePayload(await readBody(request, MAX_BODY_BYTES));
    const rev = payload?.rev;
    if (typeof rev !== 'number' || !Number.isSafeInteger(rev) || rev < 0 || !isProgress(payload?.data)) {
      return sendJson(response, 400, { error: 'That progress data is not valid' });
    }
    if (await store.write(rev, payload.data)) return sendJson(response, 200, { rev: rev + 1 });
    return sendJson(response, 409, await store.read());
  }

  return async function handleProgress(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const client = clientAddress(request);
    if (limiter.isBlocked(client)) {
      return sendJson(response, 429, { error: 'Too many wrong passcodes. Wait a minute.' });
    }
    if (!matches(String(request.headers['x-sync-key'] ?? ''), key)) {
      limiter.recordFailure(client);
      return sendJson(response, 401, { error: 'Wrong passcode' });
    }
    if (request.method !== 'GET' && request.method !== 'PUT') {
      return sendJson(response, 405, { error: 'Method not allowed' });
    }
    try {
      await exchange(request, response);
    } catch (error) {
      if (error instanceof BodyTooLargeError) {
        return sendJson(response, 413, { error: 'That progress data is too large' });
      }
      console.error(`Sync ${request.method} failed:`, error);
      sendJson(response, 503, { error: 'Could not reach the database. Try again shortly.' });
    }
  };
}
