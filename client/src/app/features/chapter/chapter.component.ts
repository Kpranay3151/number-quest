import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LESSONS } from '../../content/lessons';
import { PUZZLES } from '../../content/puzzles';
import { infoCard } from '../../content/questions';
import { FOUNDATION_CHAPTER_ID, PASS_SHARE } from '../../content/tracks';
import { ProgressService } from '../../core/services/progress.service';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { Chapter, Question, SessionConfig } from '../../core/models';
import { StatsBarComponent } from '../../shared/stats-bar.component';

const HARD_PER_CHALLENGE = 3;

interface ChapterStep {
  mark: string;
  title: string;
  done: boolean;
  locked: boolean;
  start: () => void;
}

@Component({
  selector: 'app-chapter',
  imports: [RouterLink, StatsBarComponent],
  template: `
    <app-stats-bar />
    <a class="plain" [routerLink]="backLink()">← Back</a>
    <h1>{{ chapter().name }}</h1>
    <p class="mute">About {{ chapter().days }} days at 30 minutes a day.</p>
    <div class="steps">
      @for (step of steps(); track step.title) {
        <button
          type="button"
          class="w"
          [class.done]="step.done"
          [disabled]="step.locked"
          (click)="step.start()"
        >
          <span class="num">{{ step.done ? '✓' : step.mark }}</span>
          <span>{{ step.title }}</span>
        </button>
      }
    </div>
    <p class="mute">
      Score 80% to move on. Pass the lesson quiz to open practice, two sets for the challenge, then the test.
    </p>
  `
})
export class ChapterComponent {
  private readonly bank = inject(QuestionBankService);
  private readonly session = inject(SessionService);
  private readonly progressService = inject(ProgressService);

  /** Bound from the route. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly chapter = computed(() => this.bank.chapter(this.id()));
  protected readonly backLink = computed(() => (this.id() === FOUNDATION_CHAPTER_ID ? '/practice' : '/'));

  protected readonly steps = computed<ChapterStep[]>(() => {
    const id = this.id();
    const chapter = this.chapter();
    const record = this.progressService.chapter(id);
    const progress = this.progressService.progress();
    /** Questions open after the lessons, unless the learner has already practised. */
    const taught = record.read || record.sets > 0 || progress.free;
    const skills = this.bank.skillIds(id);
    const start = (config: Omit<SessionConfig, 'returnTo'>) =>
      this.session.start({ ...config, returnTo: ['/chapter', id] });

    const learn: ChapterStep = {
      mark: '1',
      title: `Watch ${LESSONS[id].length} animated lessons`,
      done: record.read,
      locked: false,
      start: () =>
        start({
          steps: [...LESSONS[id].map(infoCard), ...this.bank.mix(skills, 5, 1)],
          pass: PASS_SHARE,
          done: (_, passed) => this.progressService.updateChapter(id, (draft) => (draft.read ||= passed))
        })
    };

    const puzzles = (chapter.puzzles ?? []).map((key): ChapterStep => {
      const puzzle = PUZZLES[key];
      return {
        mark: '▶',
        title: 'Puzzle: ' + puzzle.name,
        done: !!progress.done[key],
        locked: !taught,
        start: () => start({ steps: puzzle.steps, noBooster: puzzle.noBooster, key })
      };
    });

    const practise: ChapterStep = {
      mark: '2',
      title: `Practise 10 questions (${record.sets} of ${chapter.days} sets)`,
      done: record.sets >= chapter.days,
      locked: !taught,
      start: () => {
        const difficulty = Math.min(3, 1 + Math.floor(record.sets / Math.max(1, chapter.days / 3)));
        start({
          steps: this.bank.mix(skills, 10, difficulty),
          pass: PASS_SHARE,
          done: (_, passed) =>
            this.progressService.updateChapter(id, (draft) => (draft.sets += passed ? 1 : 0))
        });
      }
    };

    const challenge: ChapterStep = {
      mark: '3',
      title: 'Challenge: hard problems, 3 lives',
      done: record.boss,
      locked: !(progress.free || record.sets >= 2),
      start: () =>
        start({
          steps: this.withHardProblems(chapter, skills),
          lives: 3,
          strict: true,
          pass: PASS_SHARE,
          done: (_, passed) => this.progressService.updateChapter(id, (draft) => (draft.boss ||= passed))
        })
    };

    const test: ChapterStep = {
      mark: '4',
      title: 'Chapter test' + (record.best ? ` (best ${record.best}%)` : ''),
      done: record.pass,
      locked: !(progress.free || record.boss),
      start: () =>
        start({
          steps: this.bank.mix(skills, 12, (i) => (i < 4 ? 2 : 3)),
          strict: true,
          pass: PASS_SHARE,
          done: (score, passed) =>
            this.progressService.updateChapter(id, (draft) => {
              draft.best = Math.max(draft.best, score);
              draft.pass ||= passed;
            })
        })
    };

    return [learn, ...puzzles, practise, challenge, test];
  });

  /** A few hand-written problems, topped up with generated ones. */
  private withHardProblems(chapter: Chapter, skills: string[]): Question[] {
    const hard = this.bank.takeHard(chapter, HARD_PER_CHALLENGE);
    return [...hard, ...this.bank.mix(skills, 10 - hard.length, 3)];
  }
}
