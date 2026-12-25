import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SessionConfig } from '../models';

/** Hands a list of steps to the session screen. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  private readonly config = signal<SessionConfig | null>(null);

  readonly current = this.config.asReadonly();

  start(config: SessionConfig): void {
    this.config.set(config);
    void this.router.navigate(['/session']);
  }
}
