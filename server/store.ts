/* Where synced progress is kept. A revision number stops an old copy overwriting a newer one. */
import { MongoClient, MongoServerError } from 'mongodb';
import { Progress } from '../shared/progress.js';

export interface SavedCopy {
  rev: number;
  data: Progress | null;
}

export interface Store {
  read(): Promise<SavedCopy>;
  /** Resolves false when rev is out of date. */
  write(rev: number, data: Progress): Promise<boolean>;
}

interface ProgressDocument {
  _id: string;
  rev: number;
  data: Progress;
  at: Date;
}

const DOCUMENT_ID = 'me';
const DUPLICATE_KEY = 11000;

export function createMongoStore(uri: string): Store {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  const collection = client.db('numberquest').collection<ProgressDocument>('progress');
  return {
    async read() {
      const found = await collection.findOne({ _id: DOCUMENT_ID });
      return found ? { rev: found.rev, data: found.data } : { rev: 0, data: null };
    },
    async write(rev, data) {
      try {
        const result = await collection.updateOne(
          { _id: DOCUMENT_ID, rev },
          { $set: { data, rev: rev + 1, at: new Date() } },
          { upsert: rev === 0 }
        );
        return result.matchedCount + result.upsertedCount === 1;
      } catch (error) {
        if (error instanceof MongoServerError && error.code === DUPLICATE_KEY) return false;
        throw error;
      }
    }
  };
}

/** For tests and local development. */
export function createMemoryStore(): Store {
  let saved: SavedCopy = { rev: 0, data: null };
  return {
    read: async () => saved,
    async write(rev, data) {
      if (rev !== saved.rev) return false;
      saved = { rev: rev + 1, data };
      return true;
    }
  };
}
