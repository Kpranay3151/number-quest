import http from 'node:http';
import { sendJson } from './http.js';
import { createProgressApi } from './progress-api.js';
import { serveStatic } from './static-files.js';
import { Store } from './store.js';

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};

interface ServerOptions {
  /** Folder holding the built client. */
  root: string;
  /** Sync is off unless both store and key are given. */
  store?: Store;
  key?: string;
}

export function createServer({ root, store, key }: ServerOptions): http.Server {
  const handleProgress = store && key ? createProgressApi(store, key) : null;

  return http.createServer(async (request, response) => {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.setHeader(name, value);
    try {
      const urlPath = (request.url ?? '/').split('?')[0];
      if (urlPath === '/api/health') return sendJson(response, 200, { sync: !!handleProgress });
      if (urlPath === '/api/progress') {
        if (!handleProgress) return sendJson(response, 503, { error: 'Sync is not set up' });
        return await handleProgress(request, response);
      }
      await serveStatic(root, urlPath, response);
    } catch (error) {
      console.error(error);
      if (!response.headersSent) sendJson(response, 500, { error: 'Something went wrong' });
    }
  });
}
