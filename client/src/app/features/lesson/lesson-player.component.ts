import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  untracked
} from '@angular/core';
import { Lesson } from '../../core/models';
import { AudioService } from '../../core/services/audio.service';
import { shuffle } from '../../core/utils/math';
import { GuideComponent } from '../../shared/guide.component';
import { SoundControlsComponent } from '../../shared/sound-controls.component';
import { VisualComponent } from './visual.component';

/** Pause between the end of one beat and the start of the next. */
const GAP_MS = 700;

/** Plays a lesson: a picture and narration per beat, with questions along the way. */
@Component({
  selector: 'app-lesson-player',
  imports: [GuideComponent, SoundControlsComponent, VisualComponent],
  template: `
    <h2>{{ lesson().heading }}</h2>
    <div class="stage">
      <app-visual [visual]="beat().visual" />
    </div>
    <app-guide [text]="beat().say" />
    @if (beat().ask; as ask) {
      <p class="ask">{{ ask.text }}</p>
      <div class="answers">
        @for (option of options(); track option) {
          <button
            type="button"
            [class.ok]="answered() && option === ask.options[0]"
            [class.no]="wrong().includes(option)"
            [disabled]="answered()"
            (click)="answer(option)"
          >
            {{ option }}
          </button>
        }
      </div>
    }
    <div class="dots" aria-hidden="true">
      @for (item of lesson().beats; track $index) {
        <i [class.seen]="$index <= index()"></i>
      }
    </div>
    <div class="controls">
      <button type="button" [disabled]="index() === 0" (click)="move(-1)">Back</button>
      <button type="button" (click)="playing.set(!playing())">{{ playing() ? 'Pause' : 'Play' }}</button>
      @if (last()) {
        <button type="button" (click)="replay()">Replay</button>
      } @else {
        <button type="button" [disabled]="!answered()" (click)="move(1)">Next</button>
      }
    </div>
    <app-sound-controls />
  `
})
export class LessonPlayerComponent {
  private readonly audio = inject(AudioService);

  readonly lesson = input.required<Lesson>();
  /** The last picture has been reached and its question, if any, answered. */
  readonly finished = output<void>();

  protected readonly index = linkedSignal({ source: this.lesson, computation: () => 0 });
  protected readonly playing = linkedSignal({ source: this.lesson, computation: () => true });
  protected readonly beat = computed(() => this.lesson().beats[this.index()]);
  protected readonly last = computed(() => this.index() === this.lesson().beats.length - 1);
  protected readonly options = computed(() => shuffle(this.beat().ask?.options ?? []));
  protected readonly wrong = linkedSignal<unknown, string[]>({ source: this.beat, computation: () => [] });
  protected readonly answered = linkedSignal({ source: this.beat, computation: (beat) => !beat.ask });

  private nextTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.audio.playMusic();
    effect(() => {
      const beat = this.beat();
      const playing = this.playing();
      untracked(() => {
        this.stop();
        const words = beat.ask ? `${beat.say} ${beat.ask.text}` : beat.say;
        if (playing) this.audio.say(words, () => this.advanceLater());
      });
    });
    effect(() => {
      if (this.last() && this.answered()) untracked(() => this.finished.emit());
    });
    inject(DestroyRef).onDestroy(() => {
      this.stop();
      this.audio.stopMusic();
    });
  }

  protected move(by: number): void {
    this.audio.cue('step');
    this.index.update((index) => index + by);
  }

  protected replay(): void {
    this.index.set(0);
    this.playing.set(true);
  }

  protected answer(option: string): void {
    const correct = option === this.beat().ask?.options[0];
    this.audio.cue(correct ? 'correct' : 'wrong');
    if (!correct) {
      this.wrong.update((wrong) => [...wrong, option]);
      this.audio.say('Not quite. Look at the picture again.');
      return;
    }
    this.answered.set(true);
    this.audio.say('Yes, that is it.', () => this.advanceLater());
  }

  /** Moves on by itself unless a question is still open. */
  private advanceLater(): void {
    if (!this.playing() || !this.answered() || this.last()) return;
    this.nextTimer = setTimeout(() => this.move(1), GAP_MS);
  }

  private stop(): void {
    if (this.nextTimer) clearTimeout(this.nextTimer);
    this.audio.hush();
  }
}
