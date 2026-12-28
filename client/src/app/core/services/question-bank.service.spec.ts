import { TestBed } from '@angular/core/testing';
import { TRACK_CHAPTER_IDS } from '../../content/tracks';
import { ProgressService } from './progress.service';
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

  it('gets through every hand-written problem before repeating one, even after a reset', () => {
    const bank = TestBed.inject(QuestionBankService);
    const chapter = bank.chapter(1);
    const rounds = Math.floor(chapter.hard.length / 3);
    const asked = Array.from({ length: rounds }, () => bank.takeHard(chapter, 3)).flat();
    TestBed.inject(ProgressService).replace();
    expect(new Set(asked.map((question) => question.text)).size).toBe(rounds * 3);
    expect(bank.takeHard(chapter, 3).length).toBe(3);
  });
});
