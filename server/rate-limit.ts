/* Counts failures per client address in a fixed time window. */
const MAX_TRACKED = 1000;

export function createRateLimiter(maxFailures: number, windowMs: number) {
  const clients = new Map<string, { failures: number; start: number }>();

  function current(client: string) {
    const entry = clients.get(client);
    if (entry && Date.now() - entry.start <= windowMs) return entry;
    clients.delete(client);
    return undefined;
  }

  return {
    isBlocked: (client: string): boolean => (current(client)?.failures ?? 0) >= maxFailures,
    recordFailure(client: string): void {
      const entry = current(client);
      if (entry) {
        entry.failures++;
        return;
      }
      // Maps keep insertion order, so the first key is the oldest.
      if (clients.size >= MAX_TRACKED) clients.delete(clients.keys().next().value!);
      clients.set(client, { failures: 1, start: Date.now() });
    }
  };
}
