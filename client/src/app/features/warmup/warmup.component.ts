import { Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { WarmupStage } from '../../core/models';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { WarmupService } from '../../core/services/warmup.service';
import { GuideComponent } from '../../shared/guide.component';
import { StatsBarComponent } from '../../shared/stats-bar.component';

const COPY: Record<WarmupStage, { title: string; line: string; about: string; action: string }> = {
  recap: {
    title: 'Warm-up first',
    line: 'Welcome back! Let’s wake up what you already know.',
    about: 'questions on topics you learned before today',
    action: 'Start warm-up'
  },
  mistakes: {
    title: 'Fix your mistakes',
    line: 'These tripped you up before. Let’s see if they have stuck now.',
    about: 'questions on topics you got wrong earlier',
    action: 'Try them again'
  }
};

@Component({
  selector: 'app-warmup',
  imports: [StatsBarComponent, GuideComponent],
  template: `
    <app-stats-bar />
    @if (quiz(); as quiz) {
      <h1>{{ quiz.title }}</h1>
      <app-guide [text]="quiz.line" />
      <p>{{ quiz.count }} new {{ quiz.about }}. Any score counts.</p>
      <button type="button" class="w go" (click)="begin()">{{ quiz.action }}</button>
    }
  `
})
export class WarmupComponent {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly bank = inject(QuestionBankService);
  private readonly warmup = inject(WarmupService);

  protected readonly quiz = computed(() => {
    const stage = this.warmup.stage();
    return stage && { stage, ...COPY[stage], ...this.warmup.plan(stage) };
  });

  constructor() {
    // Both quizzes done, possibly on another device: carry on to the trail.
    effect(() => {
      if (!this.quiz()) void this.router.navigate(['/'], { replaceUrl: true });
    });
  }

  protected begin(): void {
    const { stage, title, skillIds, count } = this.quiz()!;
    this.session.start({
      steps: this.bank.mix(skillIds, count, 2),
      title: stage === 'recap' ? 'Warm-up' : title,
      returnTo: ['/warmup'],
      warmup: stage
    });
  }
}
