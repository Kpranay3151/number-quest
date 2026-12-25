import { Component, signal } from '@angular/core';
import { NumberQuestion } from '../../../core/models';
import { BoosterComponent } from './booster.component';
import { StepBase } from './step.base';

@Component({
  selector: 'app-number-step',
  imports: [BoosterComponent],
  template: `
    <h2>{{ step().text }}</h2>
    <input
      #answer
      class="ans"
      aria-label="Your answer"
      placeholder="Your answer"
      [attr.inputmode]="step().answer < 0 || step().text.includes('μ') ? 'text' : 'numeric'"
      (keydown.enter)="check(answer.value)"
    />
    <button type="button" class="w go" [disabled]="finished()" (click)="check(answer.value)">Check</button>
    @if (booster()) {
      <app-booster label="show the method" [blocked]="finished()" (boosted)="hint.set(true)" />
    }
    @if (hint()) {
      <p class="fact">{{ step().explanation }}</p>
    }
  `
})
export class NumberStepComponent extends StepBase<NumberQuestion> {
  protected readonly finished = signal(false);
  protected readonly hint = signal(false);
  private attempts = 0;

  protected check(value: string): void {
    if (this.finished() || value.trim() === '') return;
    const { answer, explanation } = this.step();
    const correct = Number(value) === answer;
    this.finished.set(correct || this.strict() || ++this.attempts >= 2);
    if (correct) {
      this.solved.emit(explanation);
      return;
    }
    this.missed.emit(this.finished() ? '' : 'Not yet. One more try.');
    if (this.finished()) this.revealed.emit(`Answer: ${answer}. ${explanation}`);
  }
}
