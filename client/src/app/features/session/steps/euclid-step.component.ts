import { Component, computed, signal } from '@angular/core';
import { EuclidPuzzle } from '../../../core/models';
import { gcd } from '../../../core/utils/math';
import { StepBase } from './step.base';

const COLOURS = ['#5b45e0', '#168a5b', '#d99000', '#c93b4f'];

interface Square {
  x: number;
  y: number;
  side: number;
  colour: string;
}

@Component({
  selector: 'app-euclid-step',
  template: `
    <h2>Tile a {{ step().a }} × {{ step().b }} floor with the largest squares</h2>
    <svg [attr.viewBox]="'-1 -1 ' + (step().a + 2) + ' ' + (step().b + 2)">
      <rect
        x="0"
        y="0"
        [attr.width]="step().a"
        [attr.height]="step().b"
        fill="none"
        stroke="currentColor"
        stroke-width="0.25"
      />
      @for (square of squares(); track $index) {
        <rect
          [attr.x]="square.x"
          [attr.y]="square.y"
          [attr.width]="square.side"
          [attr.height]="square.side"
          [attr.fill]="square.colour"
          stroke="currentColor"
          stroke-width="0.25"
        />
      }
    </svg>
    <p class="mute">{{ status() }}</p>
    <button type="button" class="w go" [disabled]="finished()" (click)="cut()">✂ Cut squares</button>
  `
})
export class EuclidStepComponent extends StepBase<EuclidPuzzle> {
  protected readonly squares = signal<Square[]>([]);
  private readonly rounds = signal(0);
  private readonly lastCut = signal('');
  private readonly rest = signal<{ x: number; y: number; width: number; height: number } | null>(null);
  private readonly area = computed(
    () => this.rest() ?? { x: 0, y: 0, width: this.step().a, height: this.step().b }
  );
  protected readonly finished = computed(() => !this.area().width || !this.area().height);
  protected readonly status = computed(
    () => `${this.lastCut()}Remaining: ${this.area().width} × ${this.area().height}`
  );

  protected cut(): void {
    if (this.finished()) return;
    let { x, y, width, height } = this.area();
    const side = Math.min(width, height);
    const count = Math.floor(Math.max(width, height) / side);
    const colour = COLOURS[this.rounds() % COLOURS.length];
    const added: Square[] = [];
    for (let i = 0; i < count; i++) {
      added.push({ x, y, side, colour });
      if (width >= height) {
        x += side;
        width -= side;
      } else {
        y += side;
        height -= side;
      }
    }
    this.squares.update((squares) => [...squares, ...added]);
    this.rounds.update((round) => round + 1);
    this.lastCut.set(`Cut ${count} square(s) of side ${side}. `);
    this.rest.set({ x, y, width, height });
    if (this.finished()) {
      const { a, b } = this.step();
      this.solved.emit(`Last square side ${side} = gcd(${a}, ${b}) = ${gcd(a, b)}`);
    }
  }
}
