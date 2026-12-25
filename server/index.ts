import path from 'node:path';
import { createServer } from './app.js';
import { createMongoStore } from './store.js';

const { MONGODB_URI, SYNC_KEY, PORT = '3000' } = process.env;

createServer({
  root: path.resolve('dist/client/browser'),
  store: MONGODB_URI ? createMongoStore(MONGODB_URI) : undefined,
  key: SYNC_KEY
}).listen(Number(PORT), () => console.log(`Number Quest listening on ${PORT}`));
