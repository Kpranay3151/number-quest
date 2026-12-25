import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FOUNDATION_CHAPTER_ID, TRACK_CHAPTER_IDS } from '../../content/tracks';
import { ProgressService } from '../../core/services/progress.service';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { dayKey } from '../../core/utils/date';
import { shuffle } from '../../core/utils/math';
import { MainTabsComponent } from '../../shared/main-tabs.component';
import { StatsBarComponent } from '../../shared/stats-bar.component';
import { NumberLabComponent } from './number-lab.component';

@Component({
  selector: 'app-practice',
  imports: [RouterLink, StatsBarComponent, MainTabsComponent, NumberLabComponent],
  template: `
    <app-stats-bar />
    <h1>Practice</h1>
    <div class="tile2">
      <button type="button" class="daily" [disabled]="doneToday()" (click)="startDaily()">
        {{ doneToday() ? 'Daily challenge done for today' : 'Daily challenge: 5 mixed questions' }}
      </button>
      <button type="button" class="rev" [disabled]="!due().length" (click)="startReview()">
        {{ reviewLabel() }}
      </button>
    </div>
    <a class="w" [routerLink]="['/chapter', foundationId]">Optional foundations: binary, halving, Big-O</a>
    <app-number-lab />
    <app-main-tabs />
  `
})
export class PracticeComponent {
  private readonly bank = inject(QuestionBankService);
  private readonly session = inject(SessionService);
  private readonly progressService = inject(ProgressService);

  protected readonly foundationId = FOUNDATION_CHAPTER_ID;
  protected readonly doneToday = computed(() => this.progressService.progress().daily === dayKey());
  protected readonly due = computed(() => this.bank.dueSkillIds());
  protected readonly reviewLabel = computed(() => {
    const count = this.due().length;
    return count ? `Review ${count} due skill${count === 1 ? '' : 's'}` : 'Nothing to review yet';
  });

  protected startDaily(): void {
    const unlocked = TRACK_CHAPTER_IDS.filter(
      (_, i) => i === 0 || this.progressService.chapter(TRACK_CHAPTER_IDS[i - 1]).pass
    );
    const skills = unlocked.flatMap((id) => this.bank.skillIds(id));
    this.session.start({
      steps: this.bank.mix(skills, 5, (i) => (i < 2 ? 1 : i < 4 ? 2 : 3)),
      title: 'Daily',
      returnTo: ['/practice'],
      daily: true
    });
  }

  protected startReview(): void {
    this.session.start({
      steps: shuffle(this.due())
        .slice(0, 12)
        .map((id) => this.bank.create(id, 2)),
      title: 'Review',
      returnTo: ['/practice']
    });
  }
}
