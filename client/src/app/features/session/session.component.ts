import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LESSONS } from '../../content/lessons';
import { AudioService } from '../../core/services/audio.service';
import { ProgressService } from '../../core/services/progress.service';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { pickRandom } from '../../core/utils/math';
import { GuideComponent } from '../../shared/guide.component';
import { StatsBarComponent } from '../../shared/stats-bar.component';
import { LessonPlayerComponent } from '../lesson/lesson-player.component';
import { ASK_AWAY, ENCOURAGE, LEARNING, OFFER_HELP, PRAISE } from './guide-lines';
import { BitsStepComponent } from './steps/bits-step.component';
import { ChoiceStepComponent } from './steps/choice-step.component';
import { EuclidStepComponent } from './steps/euclid-step.component';
import { HalveStepComponent } from './steps/halve-step.component';
import { NumberStepComponent } from './steps/number-step.component';
import { OrderStepComponent } from './steps/order-step.component';
import { TilesStepComponent } from './steps/tiles-step.component';

/** How long a question stays unanswered before Pip offers help. */
const IDLE_MS = 20000;

interface Result {
  score: number;
  passed: boolean;
  xp: number;
  coins: number;
}

/** Runs a list of steps: progress bar, lives, scoring and rewards. */
@Component({
  selector: 'app-session',
  imports: [
    StatsBarComponent,
    BitsStepComponent,
    ChoiceStepComponent,
    EuclidStepComponent,
    HalveStepComponent,
    GuideComponent,
    LessonPlayerComponent,
    NumberStepComponent,
    OrderStepComponent,
    TilesStepComponent
  ],
  templateUrl: './session.component.html'
})
export class SessionComponent {
  private readonly router = inject(Router);
  private readonly progressService = inject(ProgressService);
  private readonly bank = inject(QuestionBankService);
  private readonly audio = inject(AudioService);

  protected readonly config = inject(SessionService).current();
  protected readonly coins = computed(() => this.progressService.progress().coins);
  protected readonly steps = this.config?.steps ?? [];
  protected readonly strict = !!this.config?.strict;
  protected readonly booster = !this.config?.strict && !this.config?.noBooster;

  protected readonly index = signal(0);
  protected readonly misses = signal(0);
  protected readonly message = signal('');
  protected readonly messageClass = signal('');
  private readonly solved = signal(false);
  protected readonly result = signal<Result | null>(null);
  protected readonly outOfLives = signal(false);

  private slipped = false;
  private cleanSolves = 0;

  protected readonly current = computed(() => this.steps[this.index()]);
  /** Info cards need no answer. */
  protected readonly canContinue = computed(
    () => this.solved() || (this.current()?.kind === 'info' && this.lessonDone())
  );
  protected readonly lessonDone = linkedSignal({ source: this.index, computation: () => false });

  protected readonly guide = linkedSignal<string>(() =>
    this.current()?.kind === 'info' ? LEARNING : ASK_AWAY
  );
  /** Lessons behind the current question; empty in tests and puzzles. */
  protected readonly help = computed(() => {
    const id = this.current()?.id;
    return id && !this.strict ? LESSONS[this.bank.chapterOfSkill(id).id] : [];
  });
  protected readonly helping = linkedSignal({ source: this.index, computation: () => false });
  protected readonly helpIndex = signal(0);

  constructor() {
    if (!this.config) void this.router.navigate(['/'], { replaceUrl: true });
    effect((onCleanup) => {
      if (!this.help().length || this.solved()) return;
      const timer = setTimeout(() => this.speak(OFFER_HELP), IDLE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected showLesson(): void {
    this.audio.hush();
    this.helping.set(true);
  }

  protected quit(): void {
    this.audio.hush();
    void this.router.navigate(this.config?.returnTo ?? ['/']);
  }

  protected solve(text: string): void {
    if (this.solved()) return;
    if (!this.slipped) {
      this.cleanSolves++;
      const id = this.current().id;
      if (id) this.progressService.recordAnswer(id, true);
    }
    this.solved.set(true);
    this.messageClass.set('ok');
    this.message.set(text || 'Correct!');
    this.audio.cue('correct');
    this.speak(pickRandom(PRAISE));
  }

  protected miss(text: string | undefined): void {
    if (!this.slipped) {
      this.slipped = true;
      this.misses.update((n) => n + 1);
      const id = this.current().id;
      if (id) this.progressService.recordAnswer(id, false);
    }
    this.messageClass.set('no');
    this.message.set(text ?? 'Not yet. Try again.');
    this.audio.cue('wrong');
    this.speak(pickRandom(ENCOURAGE));
  }

  protected reveal(text: string): void {
    this.solved.set(true);
    this.message.set(text);
  }

  protected next(): void {
    if (this.current().kind === 'info') this.cleanSolves++;
    const lives = this.config?.lives;
    if (lives && this.misses() >= lives) {
      this.outOfLives.set(true);
      return;
    }
    if (this.index() + 1 >= this.steps.length) {
      this.finish();
      return;
    }
    this.index.update((n) => n + 1);
    this.solved.set(false);
    this.slipped = false;
    this.message.set('');
    this.messageClass.set('');
    window.scrollTo(0, 0);
  }

  private finish(): void {
    const config = this.config!;
    const cards = this.steps.filter((step) => step.kind === 'info').length;
    const questions = this.steps.length - cards || 1;
    const correct = Math.max(0, Math.min(questions, this.cleanSolves - cards));
    const score = Math.round((100 * correct) / questions);
    const passed = !config.pass || score >= config.pass * 100;
    config.done?.(score, passed);
    if (passed && config.key !== undefined) {
      this.progressService.awardStars(config.key, this.misses() === 0 ? 3 : this.misses() < 3 ? 2 : 1);
    }
    if (config.warmup) this.progressService.completeWarmup(config.warmup);
    const xp = passed ? 5 + this.cleanSolves * 3 : this.cleanSolves;
    const coins = passed ? Math.ceil(this.cleanSolves / 2) : 0;
    this.progressService.addReward(xp, coins);
    this.result.set({ score, passed, xp, coins });
    this.audio.cue(passed ? 'win' : 'wrong');
  }

  private speak(line: string): void {
    this.guide.set(line);
    this.audio.say(line);
  }
}
