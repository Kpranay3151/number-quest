import { Component, computed, signal } from '@angular/core';
import { NumberPuzzle } from '../../../core/models';
import { StepBase } from './step.base';

const WEIGHTS = [16, 8, 4, 2, 1];

@Component({
  selector: 'app-bits-step',
  template: `
    <h2>Flip switches to make {{ step().n }}</h2>
    <div class="row">
      @for (weight of weights; track weight) {
        <button type="button" class="bit" [class.on]="isOn(weight)" (click)="flip(weight)">
          {{ weight }}
        </button>
      }
    </div>
    <div class="big">{{ value() }}</div>
  `
})
export class BitsStepComponent extends StepBase<NumberPuzzle> {
  protected readonly weights = WEIGHTS;
  protected readonly value = signal(0);
  protected readonly binary = computed(() => this.step().n.toString(2));

  protected isOn(weight: number): boolean {
    return (this.value() & weight) !== 0;
  }

  protected flip(weight: number): void {
    this.value.update((value) => value ^ weight);
    if (this.value() === this.step().n) this.solved.emit(`${this.step().n} = ${this.binary()} in binary`);
  }
}
