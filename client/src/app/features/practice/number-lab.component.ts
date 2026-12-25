import { Component, computed, signal } from '@angular/core';
import { isPrime, primeFactors, range } from '../../core/utils/math';

@Component({
  selector: 'app-number-lab',
  template: `
    <h2>Number lab</h2>
    <div class="board">
      @for (item of numbers; track item.n) {
        <button
          type="button"
          [class.prime]="item.prime"
          [class.sel]="selected() === item.n"
          (click)="selected.set(item.n)"
        >
          {{ item.n }}
        </button>
      }
    </div>
    <p class="fact">{{ fact() }}</p>
  `
})
export class NumberLabComponent {
  protected readonly numbers = range(1, 48).map((n) => ({ n, prime: isPrime(n) }));
  protected readonly selected = signal<number | null>(null);
  protected readonly fact = computed(() => {
    const n = this.selected();
    if (n === null) return 'Green numbers are primes. Tap any number.';
    if (n === 1) return '1 is neither prime nor composite.';
    if (isPrime(n)) return `${n} is prime: only 1 and ${n} divide it.`;
    return `${n} = ${primeFactors(n).join(' × ')}`;
  });
}
