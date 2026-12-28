import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FOUNDATION_CHAPTER_ID } from '../../content/tracks';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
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
    <button type="button" class="w review" [disabled]="!due().length" (click)="startReview()">
      {{ reviewLabel() }}
    </button>
    <a class="w" [routerLink]="['/chapter', foundationId]">Optional foundations: binary, halving, Big-O</a>
    <app-number-lab />
    <app-main-tabs />
  `
})
export class PracticeComponent {
  private readonly bank = inject(QuestionBankService);
  private readonly session = inject(SessionService);

  protected readonly foundationId = FOUNDATION_CHAPTER_ID;
  protected readonly due = computed(() => this.bank.dueSkillIds());
  protected readonly reviewLabel = computed(() => {
    const count = this.due().length;
    return count ? `Review ${count} due skill${count === 1 ? '' : 's'}` : 'Nothing to review yet';
  });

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
