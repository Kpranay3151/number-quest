import { Injectable, inject } from '@angular/core';
import { CHAPTERS } from '../../content/course';
import { Chapter, Difficulty, Generator, Question } from '../models';
import { dayKey } from '../utils/date';
import { shuffle } from '../utils/math';
import { ProgressService } from './progress.service';
import { SeenQuestionsService } from './seen-questions.service';

/** Draws tried at each difficulty before a topic counts as used up. */
const ATTEMPTS = 80;
const DIFFICULTIES: Difficulty[] = [1, 2, 3];

const fingerprint = (question: Question): string =>
  question.kind === 'mcq' ? `${question.text}|${[...question.options].sort().join('|')}` : question.text;

const chapterIdOf = (skillId: string): number => Number(skillId.split('.')[0]);

/** Turns skill ids such as "2.gcd" (chapter id, generator name) into questions. */
@Injectable({ providedIn: 'root' })
export class QuestionBankService {
  private readonly progressService = inject(ProgressService);
  private readonly seen = inject(SeenQuestionsService);
  private readonly generators = new Map<string, Generator>(
    CHAPTERS.flatMap((chapter) =>
      Object.entries(chapter.generators).map(([name, generate]): [string, Generator] => [
        `${chapter.id}.${name}`,
        generate
      ])
    )
  );

  chapter(id: number): Chapter {
    const chapter = CHAPTERS.find((item) => item.id === id);
    if (!chapter) throw new Error('Unknown chapter ' + id);
    return chapter;
  }

  chapterOfSkill(skillId: string): Chapter {
    return this.chapter(chapterIdOf(skillId));
  }

  hasSkill(skillId: string): boolean {
    return this.generators.has(skillId);
  }

  skillIds(chapterId: number): string[] {
    return [...this.generators.keys()].filter((id) => chapterIdOf(id) === chapterId);
  }

  /**
   * A question never asked before: from this skill, else from another in the same chapter.
   * Only when the whole chapter is used up does the skill start over.
   */
  create(skillId: string, difficulty: Difficulty): Question {
    const siblings = shuffle(this.skillIds(chapterIdOf(skillId)).filter((id) => id !== skillId));
    for (const id of [skillId, ...siblings]) {
      const question = this.unseen(id, difficulty);
      if (question) return question;
    }
    this.seen.forget(skillId);
    return this.unseen(skillId, difficulty)!;
  }

  /** Hand-written problems, shuffled: unasked ones first, starting over once all have been used. */
  takeHard(chapter: Chapter, count: number): Question[] {
    const group = `${chapter.id}.hard`;
    const all = shuffle(chapter.hard);
    let picked = all.filter((question) => !this.seen.has(group, fingerprint(question))).slice(0, count);
    if (picked.length < count) {
      this.seen.forget(group);
      picked = [...picked, ...all.filter((question) => !picked.includes(question))].slice(0, count);
    }
    for (const question of picked) this.seen.add(group, fingerprint(question));
    return picked;
  }

  /** Tries the asked difficulty first, then the others. */
  private unseen(skillId: string, difficulty: Difficulty): Question | undefined {
    const generate = this.generators.get(skillId);
    if (!generate) throw new Error('Unknown skill ' + skillId);
    for (const level of [difficulty, ...DIFFICULTIES.filter((d) => d !== difficulty)]) {
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        const question = generate(level);
        if (this.seen.has(skillId, fingerprint(question))) continue;
        this.seen.add(skillId, fingerprint(question));
        return { ...question, id: skillId };
      }
    }
    return undefined;
  }

  /** Spreads questions evenly over the skills. */
  mix(
    skillIds: string[],
    count: number,
    difficulty: Difficulty | ((index: number) => Difficulty)
  ): Question[] {
    let pool: string[] = [];
    while (pool.length < count) pool = pool.concat(shuffle(skillIds));
    return pool
      .slice(0, count)
      .map((id, i) => this.create(id, typeof difficulty === 'function' ? difficulty(i) : difficulty));
  }

  dueSkillIds(): string[] {
    const skills = this.progressService.progress().sk;
    return Object.keys(skills).filter((id) => this.hasSkill(id) && skills[id].due <= dayKey());
  }

  /** Skills with misses, worst first. */
  weakSkills(count: number) {
    return Object.entries(this.progressService.progress().sk)
      .filter(([id, skill]) => skill.w > 0 && this.hasSkill(id))
      .sort(([, a], [, b]) => b.w / (b.w + b.r) - a.w / (a.w + a.r))
      .slice(0, count);
  }
}
