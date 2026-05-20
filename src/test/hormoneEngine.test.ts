import { describe, it, expect } from 'vitest';
import { getCyclePhase, getHormoneState, detectPatterns, getCycleDay } from '../services/hormoneEngine';
import { SymptomEntry, CycleEntry } from '../contexts/AppContext';

describe('hormoneEngine', () => {
  describe('getCyclePhase', () => {
    it('returns menstrual for days 1-5', () => {
      expect(getCyclePhase(1)).toBe('menstrual');
      expect(getCyclePhase(5)).toBe('menstrual');
    });
    it('returns follicular for days 6-13', () => {
      expect(getCyclePhase(6)).toBe('follicular');
      expect(getCyclePhase(13)).toBe('follicular');
    });
    it('returns ovulation for days 14-16', () => {
      expect(getCyclePhase(14)).toBe('ovulation');
      expect(getCyclePhase(16)).toBe('ovulation');
    });
    it('returns luteal for days 17+', () => {
      expect(getCyclePhase(17)).toBe('luteal');
      expect(getCyclePhase(28)).toBe('luteal');
      expect(getCyclePhase(30)).toBe('luteal');
    });
    it('handles negative or 0 days gracefully', () => {
      expect(getCyclePhase(0)).toBe('follicular');
      expect(getCyclePhase(-1)).toBe('follicular');
    });
  });

  describe('getHormoneState', () => {
    it('maps correctly for menstrual phase', () => {
      expect(getHormoneState('menstrual')).toEqual({ estrogen: 'low', progesterone: 'low' });
    });
    it('maps correctly for follicular phase', () => {
      expect(getHormoneState('follicular')).toEqual({ estrogen: 'rising', progesterone: 'low' });
    });
  });

  describe('getCycleDay', () => {
    it('calculates current cycle day based on last period', () => {
      const lastPeriod = '2023-10-01';
      const today = new Date('2023-10-06T00:00:00Z');
      expect(getCycleDay(lastPeriod, today)).toBe(6);
    });
  });

  describe('detectPatterns', () => {
    it('detects pre-period cramps', () => {
      const recentSymptoms: SymptomEntry[] = [
        { id: '1', date: '2023-10-01', cycleDay: 26, cramps: 3, cravings: false, sleepHours: 8, stressLevel: 2, acne: false, energyLevel: 3, mood: '😐' },
        { id: '2', date: '2023-10-02', cycleDay: 27, cramps: 4, cravings: false, sleepHours: 8, stressLevel: 2, acne: false, energyLevel: 3, mood: '😢' },
      ];
      const patterns = detectPatterns(recentSymptoms, []);
      expect(patterns.some(p => p.type === 'pms_cramps')).toBe(true);
    });
  });
});
