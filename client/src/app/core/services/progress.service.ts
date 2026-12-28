import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { ChapterProgress, Progress, SkillRecord } from '../../../../../shared/progress';
import { TRACK_CHAPTER_IDS } from '../../content/tracks';
import { WarmupStage } from '../models';
import { dayKey } from '../utils/date';
import { readStorage, writeStorage } from '../utils/storage';

const STORAGE_KEY = 'numberquest1';
const REVIEW_GAP_DAYS = [1, 3, 7, 16, 35];

const createProgress = (): Progress => ({
  xp: 0,
  coins: 30,
  streak: 0,
  last: '',
  daily: '',
  done: {},
  ch: {},
  sk: {},
  free: false
});

/** Day of the skill's unfixed mistake, or empty. Older saves only show it as a reset review box. */
export const openMistake = (skill: SkillRecord): string =>
  skill.miss ?? (skill.w > 0 && skill.box === 0 ? (skill.since ?? skill.last) || dayKey(-1) : '');

const newChapterProgress = (): ChapterProgress => ({
  read: false,
  sets: 0,
  boss: false,
  best: 0,
  pass: false
});

/** The player's saved progress and every rule that changes it. */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly state = signal<Progress>({ ...createProgress(), ...readStorage<Progress>(STORAGE_KEY) });
  private readonly saves = new Subject<void>();

  readonly progress = this.state.asReadonly();
  /** Emits after every local change. */
  readonly saved$ = this.saves.asObservable();

  chapter(id: number): ChapterProgress {
    return this.progress().ch[id] ?? newChapterProgress();
  }

  isUnlocked(id: number): boolean {
    const position = TRACK_CHAPTER_IDS.indexOf(id);
    return this.progress().free || position <= 0 || this.chapter(TRACK_CHAPTER_IDS[position - 1]).pass;
  }

  updateChapter(id: number, change: (chapter: ChapterProgress) => void): void {
    this.update((draft) => change((draft.ch[id] ??= newChapterProgress())));
  }

  /** Returns false when there are not enough coins. */
  spendCoins(amount: number): boolean {
    if (this.progress().coins < amount) return false;
    this.update((draft) => (draft.coins -= amount));
    return true;
  }

  addReward(xp: number, coins: number): void {
    this.update((draft) => {
      const today = dayKey();
      if (draft.last !== today) {
        draft.streak = draft.last === dayKey(-1) ? draft.streak + 1 : 1;
        draft.last = today;
      }
      draft.xp += xp;
      draft.coins += coins;
    });
  }

  awardStars(key: string | number, stars: number): void {
    this.update((draft) => (draft.done[key] = Math.max(stars, draft.done[key] ?? 0)));
  }

  completeWarmup(stage: WarmupStage): void {
    this.update((draft) => (draft[stage === 'recap' ? 'daily' : 'redo'] = dayKey()));
  }

  togglePreview(): void {
    this.update((draft) => (draft.free = !draft.free));
  }

  /** Spaced review: a correct answer lengthens the gap; a miss brings the skill back tomorrow. */
  recordAnswer(skillId: string, correct: boolean): void {
    this.update((draft) => {
      const today = dayKey();
      const skill = (draft.sk[skillId] ??= { box: 0, due: dayKey(1), r: 0, w: 0, last: '', since: today });
      skill.since ??= skill.last || today;
      if (!correct) {
        Object.assign(skill, { w: skill.w + 1, box: 0, due: dayKey(1), miss: today });
        return;
      }
      skill.r++;
      // Getting it right on the day of the mistake is not yet proof it has stuck.
      if (openMistake(skill) !== today) skill.miss = '';
      if (skill.due <= today) {
        if (skill.last !== today) skill.box = Math.min(REVIEW_GAP_DAYS.length - 1, skill.box + 1);
        skill.due = dayKey(REVIEW_GAP_DAYS[skill.box]);
      }
      skill.last = today;
    });
  }

  /** Reset (no argument) or restore from a backup. */
  replace(incoming: Partial<Progress> = {}): void {
    const epoch = (this.progress().ep ?? 0) + 1;
    this.commit({ ...createProgress(), ...incoming, ep: epoch });
    this.saves.next();
  }

  /** Takes a copy from the server without sending it back. */
  adopt(incoming: Progress): void {
    this.commit({ ...createProgress(), ...incoming });
  }

  private update(change: (draft: Progress) => void): void {
    const draft = structuredClone(this.progress());
    change(draft);
    this.commit(draft);
    this.saves.next();
  }

  private commit(next: Progress): void {
    this.state.set(next);
    writeStorage(STORAGE_KEY, next);
  }
}
