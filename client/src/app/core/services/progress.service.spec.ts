import { TestBed } from '@angular/core/testing';
import { ProgressService } from './progress.service';

describe('ProgressService', () => {
  let service: ProgressService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(ProgressService);
  });

  it('spends coins only when there are enough', () => {
    expect(service.spendCoins(10)).toBe(true);
    expect(service.spendCoins(100)).toBe(false);
    expect(service.progress().coins).toBe(20);
  });

  it('raises the epoch on reset so it wins over older copies', () => {
    service.addReward(50, 0);
    service.replace();
    expect(service.progress().xp).toBe(0);
    expect(service.progress().ep).toBe(1);
  });
});
