import { Component, computed, signal } from '@angular/core';
import { NumberPuzzle } from '../../../core/models';
import { StepBase } from './step.base';

@Component({
  selector: 'app-halve-step',
  template: `
    <h2>Halve {{ step().n }} until you reach 1</h2>
    <div class="big">{{ value() }}</div>
    <p class="mute">Cuts: {{ cuts() }}</p>
    <button type="button" class="w go" [disabled]="value() === 1" (click)="halve()">✂ Halve</button>
  `
})
export class HalveStepComponent extends StepBase<NumberPuzzle> {
  protected readonly cuts = signal(0);
  protected readonly value = computed(() => this.step().n / 2 ** this.cuts());

  protected halve(): void {
    if (this.value() === 1) return;
    this.cuts.update((cuts) => cuts + 1);
    if (this.value() === 1) this.solved.emit(`Only ${this.cuts()} cuts`);
  }
}
