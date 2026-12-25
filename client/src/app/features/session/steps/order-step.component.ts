import { Component, computed, signal } from '@angular/core';
import { OrderQuestion } from '../../../core/models';
import { shuffle } from '../../../core/utils/math';
import { StepBase } from './step.base';

@Component({
  selector: 'app-order-step',
  template: `
    <h2>{{ step().text }}</h2>
    <p class="mute">Tap the steps in order.</p>
    <div class="card">
      @for (text of chosen(); track text) {
        <p>{{ $index + 1 }}. {{ text }}</p>
      }
    </div>
    @for (text of remaining(); track text) {
      <button type="button" class="w" (click)="choose(text)">{{ text }}</button>
    }
  `
})
export class OrderStepComponent extends StepBase<OrderQuestion> {
  private readonly next = signal(0);
  private readonly shuffled = computed(() => {
    const cards = shuffle(this.step().steps);
    if (cards[0] === this.step().steps[0]) cards.push(...cards.splice(0, 1));
    return cards;
  });
  protected readonly chosen = computed(() => this.step().steps.slice(0, this.next()));
  protected readonly remaining = computed(() =>
    this.shuffled().filter((text) => !this.chosen().includes(text))
  );

  protected choose(text: string): void {
    if (text !== this.step().steps[this.next()]) {
      this.missed.emit('That step comes later.');
      return;
    }
    this.next.update((n) => n + 1);
    if (this.next() === this.step().steps.length) this.solved.emit('Logic built!');
  }
}
