import { CHAPTERS } from './course';
import { LESSONS, PUZZLE_LESSONS } from './lessons';
import { TRACK_CHAPTER_IDS } from './tracks';

describe('course content', () => {
  it('has unique chapter ids and every track chapter', () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of TRACK_CHAPTER_IDS) expect(ids).toContain(id);
  });

  it('generates well formed questions at every difficulty', () => {
    for (const chapter of CHAPTERS) {
      for (const generate of Object.values(chapter.generators)) {
        for (const difficulty of [1, 2, 3]) {
          for (let i = 0; i < 100; i++) {
            const question = generate(difficulty);
            if (question.kind === 'num') expect(Number.isInteger(question.answer)).toBe(true);
            else {
              expect(question.options.length).toBeGreaterThanOrEqual(4);
              expect(new Set(question.options).size).toBe(question.options.length);
            }
          }
        }
      }
    }
  });
});

describe('lessons', () => {
  const all = [...CHAPTERS.flatMap((chapter) => LESSONS[chapter.id] ?? []), ...Object.values(PUZZLE_LESSONS)];

  it('teach every chapter', () => {
    for (const chapter of CHAPTERS) expect(LESSONS[chapter.id]?.length, chapter.name).toBeGreaterThan(0);
  });

  it('speak on every beat and offer distinct answers', () => {
    for (const { heading, beats } of all) {
      for (const { say, ask } of beats) {
        expect(say.length, heading).toBeGreaterThan(0);
        if (ask) expect(new Set(ask.options).size, heading).toBe(ask.options.length);
      }
    }
  });
});
