import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SessionConfig } from '../models';
import { AudioService } from './audio.service';

/** Hands a list of steps to the session screen. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  private readonly audio = inject(AudioService);
  private readonly config = signal<SessionConfig | null>(null);

  readonly current = this.config.asReadonly();

  /** Called from a tap, which is when browsers allow sound to start. */
  start(config: SessionConfig): void {
    this.audio.unlock();
    this.config.set(config);
    void this.router.navigate(['/session']);
  }
}
