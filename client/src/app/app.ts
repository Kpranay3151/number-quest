import { Component, OnInit, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SyncService } from './core/services/sync.service';
import { WarmupService } from './core/services/warmup.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<main><router-outlet /></main>`
})
export class App implements OnInit {
  private readonly sync = inject(SyncService);

  private readonly router = inject(Router);
  private readonly warmup = inject(WarmupService);

  constructor() {
    // Progress can arrive from the cloud after a screen is already showing.
    effect(() => this.remindWarmup());
  }

  ngOnInit(): void {
    // An app left open overnight asks again when it comes back.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.remindWarmup();
    });
    void this.sync.start();
  }

  private remindWarmup(): void {
    if (this.warmup.stage() && !['/warmup', '/session'].includes(this.router.url)) {
      void this.router.navigate(['/warmup']);
    }
  }
}
