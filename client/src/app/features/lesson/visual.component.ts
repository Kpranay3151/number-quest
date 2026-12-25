import { Component, computed, input } from '@angular/core';
import { Visual } from '../../core/models';
import { range } from '../../core/utils/math';
import { clockPoint, cutSquares, vennSpots } from './visual.geometry';

/** Draws one lesson picture. New parts animate in as the lesson moves on. */
@Component({
  selector: 'app-visual',
  template: `
    @let shown = visual();
    @switch (shown.kind) {
      @case ('grid') {
        <div class="v-grid" [style.--columns]="shown.width">
          @for (tile of upTo(shown.count); track tile) {
            <i [class.rest]="tile > shown.count - (shown.count % shown.width)" [style.--delay]="tile"></i>
          }
        </div>
        <p class="v-note">
          {{ shown.count }} = {{ rows() }} × {{ shown.width }}
          @if (shown.count % shown.width; as left) {
            + {{ left }}
          }
        </p>
      }
      @case ('numbers') {
        <div class="v-numbers">
          @for (n of between(shown.from, shown.to); track n) {
            <span
              [class.hit]="shown.marked.includes(n)"
              [class.other]="shown.second.includes(n)"
              [class.cut]="shown.crossed.includes(n)"
              >{{ n }}</span
            >
          }
        </div>
      }
      @case ('clock') {
        <svg viewBox="0 0 200 200" class="v-clock" role="img" [attr.aria-label]="'Clock of ' + shown.mod">
          <circle cx="100" cy="100" r="80" class="face" />
          @for (point of trail(); track $index) {
            <line x1="100" y1="100" [attr.x2]="point.x" [attr.y2]="point.y" [class.now]="$last" />
          }
          @for (hour of upTo(shown.mod); track hour) {
            @let spot = clock(hour - 1, shown.mod);
            <circle [attr.cx]="spot.x" [attr.cy]="spot.y" r="11" [class.on]="hour - 1 === latest()" />
            <text [attr.x]="spot.x" [attr.y]="spot.y + 4" [class.on]="hour - 1 === latest()">
              {{ hour - 1 }}
            </text>
          }
        </svg>
      }
      @case ('squares') {
        <svg [attr.viewBox]="'-1 -1 ' + (shown.a + 2) + ' ' + (shown.b + 2)" class="v-squares">
          <rect x="0" y="0" [attr.width]="shown.a" [attr.height]="shown.b" class="floor" />
          @for (square of squares(); track $index) {
            <rect
              [attr.x]="square.x"
              [attr.y]="square.y"
              [attr.width]="square.side"
              [attr.height]="square.side"
              [attr.data-round]="square.round % 4"
            />
          }
        </svg>
        <p class="v-note">{{ shown.a }} × {{ shown.b }}</p>
      }
      @case ('working') {
        <ol class="v-working">
          @for (line of shown.lines; track line) {
            <li [class.now]="$last">{{ line }}</li>
          }
        </ol>
      }
      @case ('bars') {
        <div class="v-bars">
          @for (value of shown.values; track $index) {
            <div>
              <i [style.width.%]="(100 * value) / shown.values[0]"></i>
              <span>{{ value }}</span>
            </div>
          }
        </div>
      }
      @case ('bits') {
        <div class="v-bits">
          @for (weight of weights; track weight) {
            <span [class.on]="isOn(shown.value, weight)">
              <b>{{ isOn(shown.value, weight) ? 1 : 0 }}</b>
              {{ weight }}
            </span>
          }
        </div>
        <p class="v-note">= {{ shown.value }}</p>
      }
      @case ('venn') {
        <svg viewBox="0 0 240 190" class="v-venn">
          @for (spot of spots().circles; track $index) {
            <circle [attr.cx]="spot.x" [attr.cy]="spot.y" r="62" [attr.data-set]="$index" />
            <text class="name" [attr.x]="spot.labelX" [attr.y]="spot.labelY">{{ shown.names[$index] }}</text>
          }
          @for (spot of spots().regions; track $index) {
            <text [attr.x]="spot.x" [attr.y]="spot.y">{{ shown.regions[$index] }}</text>
          }
        </svg>
      }
    }
  `
})
export class VisualComponent {
  readonly visual = input.required<Visual>();

  protected readonly weights = [16, 8, 4, 2, 1];
  protected readonly clock = clockPoint;
  protected readonly isOn = (value: number, weight: number) => (value & weight) !== 0;
  protected readonly between = range;
  protected readonly upTo = (count: number) => range(1, count);

  protected readonly rows = computed(() => {
    const shown = this.visual();
    return shown.kind === 'grid' ? Math.floor(shown.count / shown.width) : 0;
  });
  protected readonly trail = computed(() => {
    const shown = this.visual();
    return shown.kind === 'clock' ? shown.path.map((hour) => clockPoint(hour, shown.mod, 66)) : [];
  });
  protected readonly latest = computed(() => {
    const shown = this.visual();
    return shown.kind === 'clock' ? shown.path.at(-1) : undefined;
  });
  protected readonly squares = computed(() => {
    const shown = this.visual();
    return shown.kind === 'squares' ? cutSquares(shown.a, shown.b, shown.cuts) : [];
  });
  protected readonly spots = computed(() => {
    const shown = this.visual();
    return vennSpots(shown.kind === 'venn' ? shown.names.length : 2);
  });
}
