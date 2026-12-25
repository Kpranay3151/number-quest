import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UPCOMING_TRACKS } from '../../content/tracks';
import { ProgressService } from '../../core/services/progress.service';
import { SyncService } from '../../core/services/sync.service';
import { MainTabsComponent } from '../../shared/main-tabs.component';
import { SoundControlsComponent } from '../../shared/sound-controls.component';
import { StatsBarComponent } from '../../shared/stats-bar.component';
import { BackupComponent } from './backup.component';

@Component({
  selector: 'app-me',
  imports: [RouterLink, StatsBarComponent, MainTabsComponent, BackupComponent, SoundControlsComponent],
  template: `
    <app-stats-bar />
    <h1>My progress</h1>
    <a class="w" routerLink="/plan">My 7-week plan and weak spots</a>
    <h2>Coming soon</h2>
    <div class="locked">
      @for (track of tracks; track track) {
        <span>{{ track }}</span>
      }
    </div>

    @if (sync.available()) {
      <h2>Cloud sync</h2>
      <input
        #passcode
        class="ans2"
        type="password"
        aria-label="Sync passcode"
        autocomplete="current-password"
        [placeholder]="sync.hasPasscode() ? 'Passcode saved on this device' : 'Your sync passcode'"
      />
      <button type="button" class="w" (click)="connect(passcode)">Connect</button>
      @if (sync.hasPasscode()) {
        <button type="button" class="w" (click)="sync.forget()">Forget passcode on this device</button>
      }
      <p class="fact">{{ sync.status() }}</p>
    }

    <app-backup />

    <h2>Settings</h2>
    <app-sound-controls />
    <button type="button" class="w" (click)="progressService.togglePreview()">
      {{ progressService.progress().free ? '✓ ' : '' }}Preview mode: unlock all chapters
    </button>
    <button type="button" class="w" (click)="reset()">
      {{ confirmingReset() ? 'Tap again to erase everything' : 'Reset progress' }}
    </button>
    <app-main-tabs />
  `
})
export class MeComponent {
  private readonly router = inject(Router);
  protected readonly sync = inject(SyncService);
  protected readonly progressService = inject(ProgressService);

  protected readonly tracks = UPCOMING_TRACKS;
  protected readonly confirmingReset = signal(false);

  /** The passcode is never put back into the page once used. */
  protected connect(field: HTMLInputElement): void {
    if (!field.value.trim()) return;
    void this.sync.connect(field.value);
    field.value = '';
  }

  protected reset(): void {
    if (!this.confirmingReset()) {
      this.confirmingReset.set(true);
      return;
    }
    this.progressService.replace();
    void this.router.navigate(['/']);
  }
}
