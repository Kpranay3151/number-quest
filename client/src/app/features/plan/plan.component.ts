import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { StatsBarComponent } from '../../shared/stats-bar.component';

const WEEKS = [
  'Week 1: divisibility, GCD and LCM',
  'Week 2: primes, factorisation',
  'Week 3: modular arithmetic, fast power, mixed exam 1',
  'Week 4: Bézout, start Fermat and Euler',
  'Week 5: inverses, Chinese remainder, mixed exam 2',
  'Week 6: Möbius, primality and residues',
  'Week 7: review and final exam'
];

@Component({
  selector: 'app-plan',
  imports: [RouterLink, StatsBarComponent],
  template: `
    <app-stats-bar />
    <a class="plain" routerLink="/me">← Back</a>
    <h1>7-week plan</h1>
    @for (week of weeks; track week) {
      <p>{{ week }}</p>
    }
    <h2>Weak spots</h2>
    @for (skill of weak(); track skill.id) {
      <button type="button" class="w" (click)="practise(skill.id)">{{ skill.label }}</button>
    } @empty {
      <p class="mute">No misses yet.</p>
    }
  `
})
export class PlanComponent {
  private readonly bank = inject(QuestionBankService);
  private readonly session = inject(SessionService);

  protected readonly weeks = WEEKS;
  protected readonly weak = computed(() =>
    this.bank.weakSkills(5).map(([id, record]) => ({
      id,
      label: `${this.bank.chapterOfSkill(id).name}: ${this.bank.create(id, 1).text} · ${record.w} missed`
    }))
  );

  protected practise(skillId: string): void {
    this.session.start({ steps: this.bank.mix([skillId], 8, 2), returnTo: ['/plan'] });
  }
}
