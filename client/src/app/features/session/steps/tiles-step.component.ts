import { Component, computed, signal } from '@angular/core';
import { NumberPuzzle } from '../../../core/models';
import { divisors, range } from '../../../core/utils/math';
import { StepBase } from './step.base';

const START_WIDTH = 5;

@Component({
  selector: 'app-tiles-step',
  template: `
    <h2>Find every row width that fits {{ step().n }} tiles exactly</h2>
    <div class="tiles" [style.grid-template-columns]="'repeat(' + width() + ',' + size() + 'px)'">
      @for (tile of tiles(); track tile) {
        <div
          class="t"
          [class.left]="tile >= step().n - left()"
          [style.width.px]="size()"
          [style.height.px]="size()"
        ></div>
      }
    </div>
    <p class="big">width {{ width() }}{{ left() ? ' · ' + left() + ' left' : ' · fits ✓' }}</p>
    <input
      #slider
      type="range"
      min="1"
      aria-label="Row width"
      [max]="step().n"
      [value]="width()"
      (input)="width.set(+slider.value)"
      (change)="collect(+slider.value)"
    />
    <p class="mute">Found {{ found().length }} of {{ target() }}: {{ found().join(', ') }}</p>
  `
})
export class TilesStepComponent extends StepBase<NumberPuzzle> {
  protected readonly width = signal(START_WIDTH);
  protected readonly found = signal<number[]>([]);
  protected readonly left = computed(() => this.step().n % this.width());
  protected readonly target = computed(() => divisors(this.step().n).length);
  protected readonly tiles = computed(() => range(0, this.step().n - 1));
  protected readonly size = computed(() => Math.min(22, Math.floor(280 / this.step().n)));

  protected collect(width: number): void {
    this.width.set(width);
    if (this.step().n % width !== 0 || this.found().includes(width)) return;
    this.found.update((found) => [...found, width].sort((a, b) => a - b));
    if (this.found().length === this.target()) this.solved.emit(`All divisors of ${this.step().n} found`);
  }
}
