import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { debounceTime, firstValueFrom } from 'rxjs';
import { Progress } from '../../../../../shared/progress';
import { readStorage, writeStorage } from '../utils/storage';
import { ProgressService } from './progress.service';

interface SyncConfig {
  key: string;
  rev: number;
}
interface ServerCopy {
  rev: number;
  data: Progress | null;
}

const STORAGE_KEY = 'numberquest-sync';
const SAVE_DELAY_MS = 800;
const OFFLINE = 'Offline. Progress is kept on this device.';

/** Keeps progress in step with the server. Without a passcode the app uses the browser alone. */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private readonly http = inject(HttpClient);
  private readonly progressService = inject(ProgressService);

  private config: SyncConfig = { key: '', rev: 0, ...readStorage<SyncConfig>(STORAGE_KEY) };
  private connected = false;
  private busy = false;
  private dirty = false;

  readonly available = signal(false);
  readonly status = signal('Not connected');
  readonly hasPasscode = signal(!!this.config.key);

  async start(): Promise<void> {
    try {
      const health = await firstValueFrom(this.http.get<{ sync: boolean }>('/api/health'));
      this.available.set(health.sync === true);
    } catch {
      this.available.set(false);
    }
    if (!this.available()) return;
    this.progressService.saved$
      .pipe(debounceTime(SAVE_DELAY_MS))
      .subscribe(() => void (this.connected ? this.push() : this.pull()));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void this.pull();
    });
    window.addEventListener('online', () => void this.pull());
    await this.pull();
  }

  async connect(passcode: string): Promise<void> {
    this.config = { key: passcode.trim(), rev: 0 };
    this.connected = false;
    writeStorage(STORAGE_KEY, this.config);
    this.hasPasscode.set(!!this.config.key);
    await this.pull();
  }

  forget(): void {
    this.config = { key: '', rev: 0 };
    this.connected = false;
    writeStorage(STORAGE_KEY, this.config);
    this.hasPasscode.set(false);
    this.status.set('Not connected');
  }

  private async pull(): Promise<void> {
    if (!this.available() || !this.config.key) return;
    this.status.set('Connecting. The first load can take a minute.');
    try {
      const copy = await firstValueFrom(
        this.http.get<ServerCopy>('/api/progress', { headers: this.headers() })
      );
      this.connected = true;
      if (copy.data && copy.rev !== this.config.rev && this.isNewer(copy.data)) {
        this.take(copy.data, copy.rev);
      } else {
        this.setRevision(copy.rev);
        await this.push();
      }
      this.status.set('Saved to the cloud');
    } catch (error) {
      this.connected = false;
      this.status.set(this.describe(error));
    }
  }

  private async push(): Promise<void> {
    if (!this.config.key || !this.connected) return;
    if (this.busy) {
      this.dirty = true;
      return;
    }
    this.busy = true;
    this.dirty = false;
    try {
      const saved = await firstValueFrom(
        this.http.put<{ rev: number }>(
          '/api/progress',
          { rev: this.config.rev, data: this.progressService.progress() },
          { headers: this.headers() }
        )
      );
      this.setRevision(saved.rev);
      this.status.set('Saved to the cloud');
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) this.resolve(error.error);
      else this.status.set(this.describe(error));
    }
    this.busy = false;
    if (this.dirty) await this.push();
  }

  /** Another device saved first: take its copy if newer, otherwise send ours again. */
  private resolve(copy: ServerCopy): void {
    if (copy.data && this.isNewer(copy.data)) this.take(copy.data, copy.rev);
    else {
      this.setRevision(copy.rev);
      this.dirty = true;
    }
  }

  /** A reset or restore starts a new epoch, which beats XP. */
  private isNewer(remote: Progress): boolean {
    const local = this.progressService.progress();
    const epochs = (remote.ep ?? 0) - (local.ep ?? 0);
    return epochs > 0 || (epochs === 0 && remote.xp >= local.xp);
  }

  private take(data: Progress, rev: number): void {
    this.progressService.adopt(data);
    this.setRevision(rev);
  }

  private setRevision(rev: number): void {
    this.config.rev = rev;
    writeStorage(STORAGE_KEY, this.config);
  }

  private headers() {
    return { 'x-sync-key': this.config.key };
  }

  private describe(error: unknown): string {
    return error instanceof HttpErrorResponse ? (error.error?.error ?? OFFLINE) : OFFLINE;
  }
}
