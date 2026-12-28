import { Injectable, inject } from '@angular/core';
import { SkillRecord } from '../../../../../shared/progress';
import { WarmupStage } from '../models';
import { dayKey } from '../utils/date';
import { ProgressService, openMistake } from './progress.service';
import { QuestionBankService } from './question-bank.service';

const RECAP_SIZE = 8;
const MISTAKES = { min: 3, max: 6 };
/** Topics first met within this many days count as recent. */
const RECENT_DAYS = 14;

type Learned = [id: string, record: SkillRecord];

const learnedOn = (record: SkillRecord): string => record.since ?? record.last;

const longestUnpractised = ([, a]: Learned, [, b]: Learned): number => a.last.localeCompare(b.last);

const latestMistake = ([, a]: Learned, [, b]: Learned): number =>
  openMistake(b).localeCompare(openMistake(a));

/** The day's opening quizzes: a recap of earlier topics, then another go at unfixed mistakes. */
@Injectable({ providedIn: 'root' })
export class WarmupService {
  private readonly progressService = inject(ProgressService);
  private readonly bank = inject(QuestionBankService);

  /** The quiz still to be done today, if any. */
  stage(): WarmupStage | null {
    const { daily, redo } = this.progressService.progress();
    const today = dayKey();
    if (daily !== today && this.recapSkills().length) return 'recap';
    if (redo !== today && this.mistakeSkills().length) return 'mistakes';
    return null;
  }

  /** The skill behind each question; repeats get different questions. */
  plan(stage: WarmupStage): { skillIds: string[]; count: number } {
    if (stage === 'recap') return { skillIds: this.recapSkills(), count: RECAP_SIZE };
    const skillIds = this.mistakeSkills();
    return { skillIds, count: Math.max(MISTAKES.min, skillIds.length) };
  }

  /**
   * Half recent, half older. Each half takes the topics practised longest ago,
   * so that over the days all of them come round.
   */
  private recapSkills(): string[] {
    const today = dayKey();
    const learned = this.records()
      .filter(([, record]) => learnedOn(record) < today && record.last !== today && !openMistake(record))
      .sort(longestUnpractised);
    const cutoff = dayKey(-RECENT_DAYS);
    const recent = learned.filter(([, record]) => learnedOn(record) >= cutoff);
    const older = learned.filter(([, record]) => learnedOn(record) < cutoff);
    const picked = recent.slice(0, Math.max(RECAP_SIZE / 2, RECAP_SIZE - older.length));
    return [...picked, ...older.slice(0, RECAP_SIZE - picked.length)].map(([id]) => id);
  }

  /** Mistakes from earlier days, latest first. */
  private mistakeSkills(): string[] {
    const today = dayKey();
    return this.records()
      .filter(([, record]) => openMistake(record) && openMistake(record) < today)
      .sort(latestMistake)
      .slice(0, MISTAKES.max)
      .map(([id]) => id);
  }

  private records(): Learned[] {
    return Object.entries(this.progressService.progress().sk).filter(([id]) => this.bank.hasSkill(id));
  }
}
