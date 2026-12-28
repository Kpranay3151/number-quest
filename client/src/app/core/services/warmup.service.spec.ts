import { TestBed } from '@angular/core/testing';
import { SkillRecord } from '../../../../../shared/progress';
import { dayKey } from '../utils/date';
import { ProgressService } from './progress.service';
import { QuestionBankService } from './question-bank.service';
import { WarmupService } from './warmup.service';

const record = (daysAgo: number, change: Partial<SkillRecord> = {}): SkillRecord => ({
  box: 1,
  due: dayKey(1),
  r: 1,
  w: 0,
  last: dayKey(-daysAgo),
  since: dayKey(-daysAgo),
  miss: '',
  ...change
});

describe('WarmupService', () => {
  let progress: ProgressService;
  let warmup: WarmupService;
  let ids: string[];

  beforeEach(() => {
    localStorage.clear();
    progress = TestBed.inject(ProgressService);
    warmup = TestBed.inject(WarmupService);
    const bank = TestBed.inject(QuestionBankService);
    ids = [1, 2, 3, 4, 5].flatMap((chapterId) => bank.skillIds(chapterId));
  });

  const save = (sk: Record<string, SkillRecord>) => progress.replace({ sk });

  it('asks nothing about what was first learned today', () => {
    save({ [ids[0]]: record(0) });
    expect(warmup.stage()).toBeNull();
  });

  it('mixes recent and older topics, longest unpractised first', () => {
    const recent = ids.slice(0, 6).map((id, i) => [id, record(i + 1)]);
    const older = ids.slice(6, 12).map((id, i) => [id, record(40 + i)]);
    save(Object.fromEntries([...recent, ...older]));
    const { skillIds } = warmup.plan('recap');
    expect(skillIds).toEqual([...ids.slice(2, 6).reverse(), ...ids.slice(8, 12).reverse()]);
  });

  it('follows the warm-up with mistakes until they are answered right on a later day', () => {
    save({ [ids[0]]: record(3), [ids[1]]: record(1, { w: 1, box: 0, miss: dayKey(-1) }) });
    expect(warmup.stage()).toBe('recap');
    progress.completeWarmup('recap');
    expect(warmup.stage()).toBe('mistakes');
    expect(warmup.plan('mistakes')).toEqual({ skillIds: [ids[1]], count: 3 });
    progress.recordAnswer(ids[1], true);
    expect(warmup.stage()).toBeNull();
    expect(progress.progress().sk[ids[1]].miss).toBe('');
  });

  it('keeps a mistake made today for tomorrow', () => {
    progress.recordAnswer(ids[0], false);
    progress.recordAnswer(ids[0], true);
    expect(progress.progress().sk[ids[0]].miss).toBe(dayKey());
    expect(warmup.stage()).toBeNull();
  });
});
