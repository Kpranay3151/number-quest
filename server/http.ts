import { IncomingMessage, ServerResponse } from 'node:http';

export class BodyTooLargeError extends Error {}

/** The visitor's address. Render's edge (Cloudflare) sets cf-connecting-ip and overwrites any sent value. */
export function clientAddress(request: IncomingMessage): string {
  return String(request.headers['cf-connecting-ip'] ?? request.socket.remoteAddress ?? 'unknown');
}

export function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

export async function readBody(request: IncomingMessage, limitBytes: number): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  // Keep reading past the limit, without storing, so that the reply can still be sent.
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= limitBytes) chunks.push(chunk);
  }
  if (size > limitBytes) throw new BodyTooLargeError();
  return Buffer.concat(chunks).toString('utf8');
}
