/* Serves the built Angular app. */
import { readFile } from 'node:fs/promises';
import { ServerResponse } from 'node:http';
import path from 'node:path';

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2'
};

export async function serveStatic(root: string, urlPath: string, response: ServerResponse): Promise<void> {
  // Paths without an extension are Angular routes.
  const file = path.join(root, path.extname(urlPath) ? urlPath : 'index.html');
  const type = CONTENT_TYPES[path.extname(file)];
  if (type && file.startsWith(root + path.sep)) {
    try {
      const content = await readFile(file);
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
      response.end(content);
      return;
    } catch {
      /* fall through to 404 */
    }
  }
  response.writeHead(404);
  response.end('Not found');
}
