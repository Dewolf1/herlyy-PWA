import { describe, it, expect } from 'vitest';
import { getCurrentCycleInfo, getCycleHistory } from '../services/cycleService';
import { CycleEntry } from '../contexts/AppContext';

describe('cycleService', () => {
  it('getCycleHistory returns correct differences', () => {
    const entries: CycleEntry[] = [
      { date: '2023-01-01', isPeriod: true },
      { date: '2023-01-29', isPeriod: true }, // 28 days
    ];
    expect(getCycleHistory(entries)).toEqual([28]);
  });

  it('getCycleHistory returns default 28 if < 2 entries', () => {
    expect(getCycleHistory([])).toEqual([28]);
  });
});
