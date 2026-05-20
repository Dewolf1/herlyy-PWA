import { SymptomEntry, CycleEntry } from '../contexts/AppContext';
import { getCyclePhase, CyclePhase } from './hormoneEngine';

// ─── Types ───
export interface SymptomPattern {
  id: string;
  symptom: string;
  phase: CyclePhase;
  frequency: number;        // How many cycles this appeared in
  avgIntensity: number;     // Average severity 1–5
  trend: 'improving' | 'stable' | 'worsening';
  confidence: number;       // 0–1
  description: string;
  emoji: string;
}

export interface CycleTrend {
  metric: string;
  direction: 'improving' | 'stable' | 'worsening';
  change: number;           // percentage change
  description: string;
}

export interface PatternAnalysis {
  patterns: SymptomPattern[];
  trends: CycleTrend[];
  topInsight: string;
}

// ─── Sliding window: group symptoms by cycle ───
function groupByCycle(symptoms: SymptomEntry[], cycleEntries: CycleEntry[]): SymptomEntry[][] {
  const periodDates = cycleEntries
    .filter(e => e.isPeriod)
    .map(e => new Date(e.date))
    .sort((a, b) => a.getTime() - b.getTime());

  if (periodDates.length < 2) return [symptoms];

  const cycles: SymptomEntry[][] = [];
  for (let i = 0; i < periodDates.length - 1; i++) {
    const start = periodDates[i].getTime();
    const end = periodDates[i + 1].getTime();
    const cycleSymptoms = symptoms.filter(s => {
      const d = new Date(s.date).getTime();
      return d >= start && d < end;
    });
    if (cycleSymptoms.length > 0) cycles.push(cycleSymptoms);
  }

  // Add current (incomplete) cycle
  if (periodDates.length > 0) {
    const lastStart = periodDates[periodDates.length - 1].getTime();
    const current = symptoms.filter(s => new Date(s.date).getTime() >= lastStart);
    if (current.length > 0) cycles.push(current);
  }

  return cycles;
}

// ─── Phase-correlated symptom detection ───
function detectPhaseCorrelations(cycles: SymptomEntry[][]): SymptomPattern[] {
  const phaseSymptomMap: Record<CyclePhase, Record<string, { count: number; totalIntensity: number; cyclesPresent: Set<number> }>> = {
    menstrual: {},
    follicular: {},
    ovulation: {},
    luteal: {},
  };

  const emojiMap: Record<string, string> = {
    cramps: '🔴', acne: '😣', cravings: '🍫', high_stress: '😰',
    poor_sleep: '😴', low_energy: '⚡', mood_dip: '😢',
  };

  cycles.forEach((cycle, cycleIdx) => {
    cycle.forEach(s => {
      const phase = getCyclePhase(s.cycleDay);
      const bucket = phaseSymptomMap[phase];

      if (s.cramps > 2) {
        if (!bucket.cramps) bucket.cramps = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.cramps.count++;
        bucket.cramps.totalIntensity += s.cramps;
        bucket.cramps.cyclesPresent.add(cycleIdx);
      }
      if (s.acne) {
        if (!bucket.acne) bucket.acne = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.acne.count++;
        bucket.acne.totalIntensity += 3;
        bucket.acne.cyclesPresent.add(cycleIdx);
      }
      if (s.cravings) {
        if (!bucket.cravings) bucket.cravings = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.cravings.count++;
        bucket.cravings.totalIntensity += 3;
        bucket.cravings.cyclesPresent.add(cycleIdx);
      }
      if (s.stressLevel > 3) {
        if (!bucket.high_stress) bucket.high_stress = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.high_stress.count++;
        bucket.high_stress.totalIntensity += s.stressLevel;
        bucket.high_stress.cyclesPresent.add(cycleIdx);
      }
      if (s.sleepHours < 6) {
        if (!bucket.poor_sleep) bucket.poor_sleep = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.poor_sleep.count++;
        bucket.poor_sleep.totalIntensity += (8 - s.sleepHours);
        bucket.poor_sleep.cyclesPresent.add(cycleIdx);
      }
      if (s.energyLevel < 3) {
        if (!bucket.low_energy) bucket.low_energy = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.low_energy.count++;
        bucket.low_energy.totalIntensity += (5 - s.energyLevel);
        bucket.low_energy.cyclesPresent.add(cycleIdx);
      }
      if (s.mood === '😢' || s.mood === '😠') {
        if (!bucket.mood_dip) bucket.mood_dip = { count: 0, totalIntensity: 0, cyclesPresent: new Set() };
        bucket.mood_dip.count++;
        bucket.mood_dip.totalIntensity += 3;
        bucket.mood_dip.cyclesPresent.add(cycleIdx);
      }
    });
  });

  const patterns: SymptomPattern[] = [];
  const totalCycles = cycles.length;

  const phaseLabels: Record<CyclePhase, string> = {
    menstrual: 'menstrual', follicular: 'follicular',
    ovulation: 'ovulation', luteal: 'luteal',
  };

  const descTemplates: Record<string, (phase: string) => string> = {
    cramps: (p) => `You often experience cramps during your ${p} phase.`,
    acne: (p) => `Acne tends to flare up in your ${p} phase.`,
    cravings: (p) => `Cravings are common for you during the ${p} phase.`,
    high_stress: (p) => `Stress levels spike during your ${p} phase.`,
    poor_sleep: (p) => `Sleep quality drops in your ${p} phase.`,
    low_energy: (p) => `Energy dips during your ${p} phase.`,
    mood_dip: (p) => `Your mood tends to dip during the ${p} phase.`,
  };

  (Object.keys(phaseSymptomMap) as CyclePhase[]).forEach(phase => {
    const symptoms = phaseSymptomMap[phase];
    Object.entries(symptoms).forEach(([symptom, data]) => {
      const frequency = data.cyclesPresent.size;
      if (frequency >= 1) {
        const confidence = Math.min(1, frequency / Math.max(1, totalCycles));
        patterns.push({
          id: `${phase}_${symptom}`,
          symptom,
          phase,
          frequency,
          avgIntensity: Math.round((data.totalIntensity / data.count) * 10) / 10,
          trend: 'stable',
          confidence: Math.round(confidence * 100) / 100,
          description: descTemplates[symptom]?.(phaseLabels[phase]) || `${symptom} detected in ${phase} phase.`,
          emoji: emojiMap[symptom] || '📊',
        });
      }
    });
  });

  // Sort by confidence descending
  return patterns.sort((a, b) => b.confidence - a.confidence);
}

// ─── Trend analysis across cycles ───
function analyzeTrends(cycles: SymptomEntry[][]): CycleTrend[] {
  if (cycles.length < 2) return [];

  const trends: CycleTrend[] = [];

  // Cramps trend
  const crampAvgs = cycles.map(c => {
    const crampy = c.filter(s => s.cramps > 0);
    return crampy.length > 0 ? crampy.reduce((sum, s) => sum + s.cramps, 0) / crampy.length : 0;
  });
  if (crampAvgs.length >= 2) {
    const recent = crampAvgs[crampAvgs.length - 1];
    const prev = crampAvgs[crampAvgs.length - 2];
    const change = prev > 0 ? ((recent - prev) / prev) * 100 : 0;
    trends.push({
      metric: 'Cramps',
      direction: change < -10 ? 'improving' : change > 10 ? 'worsening' : 'stable',
      change: Math.round(change),
      description: change < -10 ? 'Cramps are decreasing — great progress!' :
                   change > 10 ? 'Cramps have increased this cycle.' : 'Cramps are stable.',
    });
  }

  // Sleep trend
  const sleepAvgs = cycles.map(c => {
    const sleeping = c.filter(s => s.sleepHours > 0);
    return sleeping.length > 0 ? sleeping.reduce((sum, s) => sum + s.sleepHours, 0) / sleeping.length : 0;
  });
  if (sleepAvgs.length >= 2) {
    const recent = sleepAvgs[sleepAvgs.length - 1];
    const prev = sleepAvgs[sleepAvgs.length - 2];
    const change = prev > 0 ? ((recent - prev) / prev) * 100 : 0;
    trends.push({
      metric: 'Sleep',
      direction: change > 5 ? 'improving' : change < -5 ? 'worsening' : 'stable',
      change: Math.round(change),
      description: change > 5 ? 'Sleep quality is improving!' :
                   change < -5 ? 'Sleep has declined this cycle.' : 'Sleep patterns are stable.',
    });
  }

  // Stress trend
  const stressAvgs = cycles.map(c => {
    const stressed = c.filter(s => s.stressLevel > 0);
    return stressed.length > 0 ? stressed.reduce((sum, s) => sum + s.stressLevel, 0) / stressed.length : 0;
  });
  if (stressAvgs.length >= 2) {
    const recent = stressAvgs[stressAvgs.length - 1];
    const prev = stressAvgs[stressAvgs.length - 2];
    const change = prev > 0 ? ((recent - prev) / prev) * 100 : 0;
    trends.push({
      metric: 'Stress',
      direction: change < -10 ? 'improving' : change > 10 ? 'worsening' : 'stable',
      change: Math.round(change),
      description: change < -10 ? 'Stress levels are decreasing!' :
                   change > 10 ? 'Stress has increased this cycle.' : 'Stress levels are stable.',
    });
  }

  return trends;
}

// ─── Main analysis function ───
export function analyzePatterns(
  symptoms: SymptomEntry[],
  cycleEntries: CycleEntry[],
): PatternAnalysis {
  const cycles = groupByCycle(symptoms, cycleEntries);
  const patterns = detectPhaseCorrelations(cycles);
  const trends = analyzeTrends(cycles);

  // Generate top insight
  let topInsight = 'Keep logging symptoms to unlock personalized pattern insights.';
  if (patterns.length > 0) {
    const top = patterns[0];
    topInsight = `${top.emoji} ${top.description} (${Math.round(top.confidence * 100)}% confidence)`;
  } else if (trends.length > 0) {
    const improving = trends.find(t => t.direction === 'improving');
    if (improving) topInsight = `📈 ${improving.description}`;
  }

  return { patterns, trends, topInsight };
}
