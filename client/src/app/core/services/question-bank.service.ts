import { Injectable, inject } from '@angular/core';
import { CHAPTERS } from '../../content/course';
import { Chapter, Difficulty, Generator, Question } from '../models';
import { dayKey } from '../utils/date';
import { shuffle } from '../utils/math';
import { ProgressService } from './progress.service';

const chapterIdOf = (skillId: string): number => Number(skillId.split('.')[0]);

/** Turns skill ids such as "2.gcd" (chapter id, generator name) into questions. */
@Injectable({ providedIn: 'root' })
export class QuestionBankService {
  private readonly progressService = inject(ProgressService);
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

  skillIds(chapterId: number): string[] {
    return [...this.generators.keys()].filter((id) => chapterIdOf(id) === chapterId);
  }

  create(skillId: string, difficulty: Difficulty): Question {
    const generate = this.generators.get(skillId);
    if (!generate) throw new Error('Unknown skill ' + skillId);
    return { ...generate(difficulty), id: skillId };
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
    return Object.keys(skills).filter((id) => this.generators.has(id) && skills[id].due <= dayKey());
  }

  /** Skills with misses, worst first. */
  weakSkills(count: number) {
    return Object.entries(this.progressService.progress().sk)
      .filter(([id, skill]) => skill.w > 0 && this.generators.has(id))
      .sort(([, a], [, b]) => b.w / (b.w + b.r) - a.w / (a.w + a.r))
      .slice(0, count);
  }
}
