import { Component, computed, signal } from '@angular/core';
import { ChoiceQuestion } from '../../../core/models';
import { shuffle } from '../../../core/utils/math';
import { BoosterComponent } from './booster.component';
import { StepBase } from './step.base';

@Component({
  selector: 'app-choice-step',
  imports: [BoosterComponent],
  template: `
    <h2>{{ step().text }}</h2>
    @for (option of options(); track option.label) {
      <button
        type="button"
        class="w"
        [class.ok]="solvedIt() && option.correct"
        [class.no]="picked().has(option.label)"
        [disabled]="removed().has(option.label) || picked().has(option.label) || (finished() && !solvedIt())"
        (click)="choose(option)"
      >
        {{ option.label }}
      </button>
    }
    @if (booster()) {
      <app-booster label="remove a wrong option" [blocked]="finished()" (boosted)="removeOne()" />
    }
  `
})
export class ChoiceStepComponent extends StepBase<ChoiceQuestion> {
  protected readonly options = computed(() =>
    shuffle(this.step().options.map((label, index) => ({ label, correct: index === 0 })))
  );
  protected readonly picked = signal<ReadonlySet<string>>(new Set());
  protected readonly removed = signal<ReadonlySet<string>>(new Set());
  protected readonly finished = signal(false);
  protected readonly solvedIt = signal(false);

  protected choose(option: { label: string; correct: boolean }): void {
    if (this.finished()) return;
    if (option.correct) {
      this.finished.set(true);
      this.solvedIt.set(true);
      this.solved.emit(this.step().explanation);
      return;
    }
    this.picked.update((set) => new Set(set).add(option.label));
    this.missed.emit(undefined);
    if (this.strict()) {
      this.finished.set(true);
      this.revealed.emit(`Answer: ${this.step().options[0]}. ${this.step().explanation}`);
    }
  }

  protected removeOne(): void {
    const wrong = this.options().find(
      (option) => !option.correct && !this.picked().has(option.label) && !this.removed().has(option.label)
    );
    if (wrong) this.removed.update((set) => new Set(set).add(wrong.label));
  }
}
