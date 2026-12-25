import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PASS_SHARE, TRACK_CHAPTER_IDS, WORLDS } from '../../content/tracks';
import { ProgressService } from '../../core/services/progress.service';
import { QuestionBankService } from '../../core/services/question-bank.service';
import { SessionService } from '../../core/services/session.service';
import { GuideComponent } from '../../shared/guide.component';
import { MainTabsComponent } from '../../shared/main-tabs.component';
import { StatsBarComponent } from '../../shared/stats-bar.component';

/** Horizontal positions of the stones, in percent. */
const PATH_X = [50, 72, 62, 32, 28];

interface Stone {
  title: string;
  label: string;
  cssClass: string;
  locked: boolean;
  chapterId?: number;
  /** Track position of the last chapter an exam covers. */
  examAfter?: number;
  x: number;
  path: string | null;
}

@Component({
  selector: 'app-trail',
  imports: [StatsBarComponent, MainTabsComponent, GuideComponent],
  templateUrl: './trail.component.html'
})
export class TrailComponent {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly bank = inject(QuestionBankService);
  private readonly progressService = inject(ProgressService);

  protected readonly total = TRACK_CHAPTER_IDS.length;
  protected readonly passed = computed(
    () => TRACK_CHAPTER_IDS.filter((id) => this.progressService.chapter(id).pass).length
  );
  protected readonly pending = computed(() =>
    TRACK_CHAPTER_IDS.find((id) => !this.progressService.chapter(id).pass)
  );
  protected readonly nextId = computed(() => this.pending() ?? TRACK_CHAPTER_IDS[this.total - 1]);
  protected readonly mission = computed(() => ({
    title: this.pending() === undefined ? 'Trail complete' : this.bank.chapter(this.nextId()).name,
    action:
      this.pending() === undefined
        ? 'Replay the last chapter'
        : this.passed()
          ? 'Continue this chapter'
          : 'Start your first chapter'
  }));

  protected readonly greeting = computed(() => {
    const started = this.progressService.progress().xp > 0;
    return started
      ? `Welcome back! Next up: ${this.mission().title}.`
      : 'Hi, I’m Pip. First I show you each idea, then we practise it together.';
  });

  protected readonly worlds = computed(() => {
    let index = 0;
    return WORLDS.map((world) => {
      const stones = TRACK_CHAPTER_IDS.slice(world.from, world.to).flatMap((id, offset) => {
        const position = world.from + offset;
        const chapter = this.chapterStone(id);
        return this.hasExamAfter(position) ? [chapter, this.examStone(position)] : [chapter];
      });
      return {
        ...world,
        stones: stones.map((stone, i): Stone => {
          const x = PATH_X[index % PATH_X.length];
          const nextX = PATH_X[++index % PATH_X.length];
          const path = i < stones.length - 1 ? `M${x} 45 C${x} 100 ${nextX} 112 ${nextX} 169` : null;
          return { ...stone, x, path };
        })
      };
    });
  });

  protected openChapter(id: number): void {
    void this.router.navigate(['/chapter', id]);
  }

  protected open(stone: Stone): void {
    if (stone.chapterId !== undefined) this.openChapter(stone.chapterId);
    else this.startExam(stone.examAfter!);
  }

  /** A mixed exam follows every fourth chapter; the final exam follows the last. */
  private hasExamAfter(position: number): boolean {
    return position % 4 === 3 || position === this.total - 1;
  }

  private exam(position: number) {
    const isFinal = position === this.total - 1;
    const number = Math.floor(position / 4) + 1;
    return {
      isFinal,
      key: isFinal ? 'final' : 'm' + number,
      title: isFinal ? 'Final exam' : 'Mixed exam ' + number,
      chapterIds: TRACK_CHAPTER_IDS.slice(0, position + 1)
    };
  }

  private examStone(position: number) {
    const { key, title, chapterIds } = this.exam(position);
    const progress = this.progressService.progress();
    const passed = !!progress.done[key];
    const locked = !(progress.free || chapterIds.every((id) => this.progressService.chapter(id).pass));
    const state = passed ? ' pass' : locked ? '' : ' open';
    return { title, label: '★', cssClass: 'stone exam' + state, locked, examAfter: position };
  }

  private chapterStone(id: number) {
    const chapter = this.bank.chapter(id);
    const passed = this.progressService.chapter(id).pass;
    const unlocked = this.progressService.isUnlocked(id);
    const current = id === this.nextId() && unlocked;
    const state = passed ? ' pass' : current ? ' cur' : unlocked ? ' open' : '';
    return {
      title: chapter.name,
      label: passed ? '✓' : chapter.symbol,
      cssClass: 'stone' + state,
      locked: !unlocked,
      chapterId: id
    };
  }

  private startExam(position: number): void {
    const { isFinal, key, chapterIds } = this.exam(position);
    const skills = chapterIds.flatMap((id) => this.bank.skillIds(id));
    this.session.start({
      steps: this.bank.mix(skills, isFinal ? 30 : 20, 3),
      title: 'Exam',
      strict: true,
      pass: PASS_SHARE,
      returnTo: ['/'],
      key
    });
  }
}
