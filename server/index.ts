import path from 'node:path';
import { createServer } from './app.js';
import { createMongoStore, Store } from './store.js';

const { MONGODB_URI, SYNC_KEY, PORT = '3000' } = process.env;

const MIN_KEY_LENGTH = 16;

/** A bad connection string turns sync off. The value holds a password, so it is never logged. */
function openStore(uri: string | undefined): Store | undefined {
  if (!uri) return undefined;
  try {
    return createMongoStore(uri);
  } catch {
    console.error('MONGODB_URI is not a valid connection string. Sync is off.');
    return undefined;
  }
}

if (SYNC_KEY && SYNC_KEY.length < MIN_KEY_LENGTH) {
  console.warn(`SYNC_KEY is shorter than ${MIN_KEY_LENGTH} characters. Set a longer one.`);
}

createServer({
  root: path.resolve('dist/client/browser'),
  store: openStore(MONGODB_URI),
  key: SYNC_KEY
}).listen(Number(PORT), () => console.log(`Number Quest listening on ${PORT}`));
