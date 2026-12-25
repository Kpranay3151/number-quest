import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Progress, isProgress } from '../../../../../shared/progress';
import { ProgressService } from '../../core/services/progress.service';

const parseBackup = (code: string): Progress | null => {
  try {
    const value: unknown = JSON.parse(code);
    return isProgress(value) ? value : null;
  } catch {
    return null;
  }
};

@Component({
  selector: 'app-backup',
  template: `
    <h2>Backup</h2>
    <p class="mute">
      Progress is saved in this browser. Copy your backup code to keep it safe or move it to another device.
    </p>
    <textarea
      #box
      class="ans2"
      rows="3"
      aria-label="Backup code"
      placeholder="Paste a backup code here to restore"
      [value]="code()"
      (input)="code.set(box.value)"
    ></textarea>
    <p class="fact">{{ message() }}</p>
    <button type="button" class="w" (click)="copy(box)">Copy my backup code</button>
    <button type="button" class="w" (click)="restore()">Restore from code</button>
  `
})
export class BackupComponent {
  private readonly router = inject(Router);
  private readonly progressService = inject(ProgressService);

  protected readonly code = signal('');
  protected readonly message = signal('');

  protected async copy(box: HTMLTextAreaElement): Promise<void> {
    box.value = JSON.stringify(this.progressService.progress());
    this.code.set(box.value);
    box.select();
    try {
      await navigator.clipboard.writeText(box.value);
      this.message.set('Backup code copied.');
    } catch {
      this.message.set('Select the code above and copy it.');
    }
  }

  protected restore(): void {
    const backup = parseBackup(this.code());
    if (!backup) {
      this.message.set('That is not a Number Quest backup code. Paste the whole code and try again.');
      return;
    }
    this.progressService.replace(backup);
    void this.router.navigate(['/']);
  }
}
