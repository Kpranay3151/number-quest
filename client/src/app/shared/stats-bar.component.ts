import { Component, inject } from '@angular/core';
import { ProgressService } from '../core/services/progress.service';

@Component({
  selector: 'app-stats-bar',
  template: `
    <div class="bar">
      <span>{{ progress().streak }} day streak</span>
      <span>{{ progress().xp }} XP</span>
      <span>{{ progress().coins }} coins</span>
    </div>
  `
})
export class StatsBarComponent {
  protected readonly progress = inject(ProgressService).progress;
}
