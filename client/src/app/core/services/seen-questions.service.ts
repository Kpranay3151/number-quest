import { Injectable } from '@angular/core';
import { hashText } from '../utils/hash';
import { readStorage, writeStorage } from '../utils/storage';

const STORAGE_KEY = 'numberquest-seen';

/** Remembers, on this device, which questions have already been asked. */
@Injectable({ providedIn: 'root' })
export class SeenQuestionsService {
  private readonly seen = new Map<string, Set<number>>(
    Object.entries(readStorage<Record<string, number[]>>(STORAGE_KEY) ?? {}).map(([group, hashes]) => [
      group,
      new Set(hashes)
    ])
  );

  has(group: string, question: string): boolean {
    return !!this.seen.get(group)?.has(hashText(question));
  }

  add(group: string, question: string): void {
    const hashes = this.seen.get(group) ?? new Set<number>();
    this.seen.set(group, hashes.add(hashText(question)));
    this.save();
  }

  forget(group: string): void {
    this.seen.delete(group);
    this.save();
  }

  private save(): void {
    writeStorage(
      STORAGE_KEY,
      Object.fromEntries([...this.seen].map(([group, hashes]) => [group, [...hashes]]))
    );
  }
}
