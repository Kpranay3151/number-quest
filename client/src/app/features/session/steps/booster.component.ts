import { Component, inject, input, output, signal } from '@angular/core';
import { ProgressService } from '../../../core/services/progress.service';

const COST = 10;

@Component({
  selector: 'app-booster',
  template: `
    <button
      type="button"
      class="w"
      [disabled]="blocked() || used() || progress().coins < cost"
      (click)="use()"
    >
      ⚡ Booster: {{ label() }} · {{ cost }} 🪙
    </button>
  `
})
export class BoosterComponent {
  private readonly progressService = inject(ProgressService);

  readonly label = input.required<string>();
  /** True when the booster could no longer help. */
  readonly blocked = input(false);
  readonly boosted = output<void>();

  protected readonly cost = COST;
  protected readonly progress = this.progressService.progress;
  protected readonly used = signal(false);

  protected use(): void {
    if (!this.progressService.spendCoins(COST)) return;
    this.used.set(true);
    this.boosted.emit();
  }
}
