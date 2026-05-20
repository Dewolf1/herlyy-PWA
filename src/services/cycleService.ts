import { CycleEntry, HealthProfile } from '../contexts/AppContext';
import { getCycleDay, getCyclePhase, getHormoneState } from './hormoneEngine';

export function getCurrentCycleInfo(cycleEntries: CycleEntry[], healthProfile: HealthProfile | undefined) {
  // Find last period date
  const periodDates = cycleEntries.filter(e => e.isPeriod).map(e => new Date(e.date)).sort((a, b) => b.getTime() - a.getTime());
  const lastPeriodDateObj = periodDates.length > 0 ? periodDates[0] : (healthProfile?.lastPeriodDate ? new Date(healthProfile.lastPeriodDate) : null);
  
  if (!lastPeriodDateObj) {
    return null;
  }

  const cycleDay = getCycleDay(lastPeriodDateObj.toISOString().split('T')[0]);
  const phase = getCyclePhase(cycleDay);
  const hormones = getHormoneState(phase);

  // estimate next period
  const history = getCycleHistory(cycleEntries);
  const avgCycleLength = history.reduce((a, b) => a + b, 0) / Math.max(1, history.length) || 28;
  const nextPeriodDate = new Date(lastPeriodDateObj);
  nextPeriodDate.setDate(nextPeriodDate.getDate() + avgCycleLength);
  
  const daysUntilPeriod = Math.floor((nextPeriodDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return { cycleDay, phase, hormones, nextPeriodDate: nextPeriodDate.toISOString().split('T')[0], daysUntilPeriod };
}

export function getCycleHistory(cycleEntries: CycleEntry[]): number[] {
  const periodDates = cycleEntries.filter(e => e.isPeriod).map(e => new Date(e.date)).sort((a, b) => a.getTime() - b.getTime());
  const cycles: number[] = [];
  if (periodDates.length >= 2) {
    for (let i = 1; i < periodDates.length; i++) {
      const diff = Math.floor((periodDates[i].getTime() - periodDates[i - 1].getTime()) / (1000 * 60 * 60 * 24));
      if (diff > 15 && diff < 60) {
        cycles.push(diff);
      }
    }
  }
  return cycles.length > 0 ? cycles : [28]; // Default to 28 if not enough data
}
