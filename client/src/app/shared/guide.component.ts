import { Component, inject, input } from '@angular/core';
import { AudioService } from '../core/services/audio.service';

/** Pip, the guide who talks to the learner. */
@Component({
  selector: 'app-guide',
  template: `
    <div class="guide">
      <svg viewBox="0 0 48 48" [class.talking]="speaking()" aria-hidden="true">
        <path class="body" d="M24 3 43 14v20L24 45 5 34V14Z" />
        <circle class="eye" cx="17" cy="20" r="4" />
        <circle class="eye" cx="31" cy="20" r="4" />
        <ellipse class="mouth" cx="24" cy="32" rx="6" ry="2.5" />
      </svg>
      <div class="bubble" aria-live="polite">
        <span>{{ text() }}</span>
        <ng-content />
      </div>
    </div>
  `
})
export class GuideComponent {
  readonly text = input.required<string>();
  protected readonly speaking = inject(AudioService).speaking;
}
