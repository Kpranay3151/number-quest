import { TestBed } from '@angular/core/testing';
import { TRACK_CHAPTER_IDS } from '../../content/tracks';
import { QuestionBankService } from './question-bank.service';

describe('question bank', () => {
  beforeEach(() => localStorage.clear());

  it('does not repeat a question across many retakes of a chapter test', () => {
    const bank = TestBed.inject(QuestionBankService);
    for (const chapter of TRACK_CHAPTER_IDS) {
      const asked = Array.from({ length: 30 }, () => bank.mix(bank.skillIds(chapter), 12, 3)).flat();
      const keys = asked.map((q) => (q.kind === 'mcq' ? q.text + [...q.options].sort() : q.text));
      expect(new Set(keys).size, 'chapter ' + chapter).toBe(keys.length);
    }
  }, 60000);

  it('offers each hand-written problem only once', () => {
    const bank = TestBed.inject(QuestionBankService);
    const chapter = bank.chapter(1);
    expect(bank.takeHard(chapter).length).toBe(chapter.hard.length);
    expect(bank.takeHard(chapter)).toEqual([]);
  });
});
