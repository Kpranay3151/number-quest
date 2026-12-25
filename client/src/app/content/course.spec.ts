import { CHAPTERS } from './course';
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
