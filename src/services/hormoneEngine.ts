import { CycleEntry } from '../contexts/AppContext';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

// ─── Legacy simple types (kept for backward compat) ───
export interface HormoneState {
  estrogen: 'low' | 'rising' | 'medium' | 'high';
  progesterone: 'low' | 'rising' | 'medium' | 'high';
}

export interface PatternResult {
  type: string;
  description: string;
  confidence: 'low' | 'medium' | 'high';
}

// ─── v2: Numeric hormone intelligence ───
export interface HormoneLevels {
  estrogen: number;      // 0–100
  progesterone: number;  // 0–100
  lh: number;            // 0–100
  fsh: number;           // 0–100
  testosterone: number;  // 0–100
}

export interface FertilityWindow {
  start: number;  // cycle day
  end: number;
  peak: number;
}

export interface HormoneIntelligenceResult {
  cyclePhase: CyclePhase;
  cycleDay: number;
  hormoneLevels: HormoneLevels;
  hormoneTrend: 'rising' | 'peaking' | 'falling' | 'low';
  predictedEnergy: number;  // 1–5
  predictedMood: number;    // 1–5
  fertilityWindow: FertilityWindow;
  riskIndicators: string[];
  daysUntilPeriod: number;
}

// ─── Hormone curve modeling (normalized to 28-day cycle) ───
function computeHormoneLevels(cycleDay: number, cycleLength: number = 28): HormoneLevels {
  // Normalize to 28-day reference cycle
  const normalized = (cycleDay / cycleLength) * 28;

  // Estrogen: rises during follicular, peaks near ovulation (day 12-13), drops, minor luteal bump
  const estrogen = normalized <= 13
    ? Math.min(100, 15 + (normalized / 13) * 80)
    : normalized <= 16
      ? Math.max(30, 95 - ((normalized - 13) / 3) * 60)
      : normalized <= 22
        ? 35 + Math.sin(((normalized - 16) / 6) * Math.PI) * 20
        : Math.max(10, 45 - ((normalized - 22) / 6) * 35);

  // Progesterone: low until ovulation, rises in luteal, peaks day 21, drops before period
  const progesterone = normalized <= 14
    ? 5 + (normalized / 14) * 10
    : normalized <= 21
      ? 15 + ((normalized - 14) / 7) * 75
      : Math.max(5, 90 - ((normalized - 21) / 7) * 85);

  // LH: low baseline, sharp spike at ovulation (day 13-15)
  const lh = normalized >= 12 && normalized <= 15
    ? 20 + Math.exp(-Math.pow(normalized - 13.5, 2) / 1.5) * 80
    : 10 + Math.random() * 5;

  // FSH: elevated early follicular, dips mid-cycle, slight luteal rise
  const fsh = normalized <= 5
    ? 60 - (normalized / 5) * 30
    : normalized <= 14
      ? 30 - ((normalized - 5) / 9) * 15
      : normalized <= 20
        ? 15 + ((normalized - 14) / 6) * 10
        : 25 - ((normalized - 20) / 8) * 10;

  // Testosterone: slight mid-cycle peak
  const testosterone = 20 + Math.sin((normalized / 28) * Math.PI * 2 - Math.PI / 2) * 15 + 10;

  return {
    estrogen: Math.round(Math.max(0, Math.min(100, estrogen))),
    progesterone: Math.round(Math.max(0, Math.min(100, progesterone))),
    lh: Math.round(Math.max(0, Math.min(100, lh))),
    fsh: Math.round(Math.max(0, Math.min(100, fsh))),
    testosterone: Math.round(Math.max(0, Math.min(100, testosterone))),
  };
}

function getHormoneTrend(cycleDay: number, cycleLength: number = 28): 'rising' | 'peaking' | 'falling' | 'low' {
  const normalized = (cycleDay / cycleLength) * 28;
  if (normalized <= 5) return 'low';
  if (normalized <= 12) return 'rising';
  if (normalized <= 16) return 'peaking';
  if (normalized <= 22) return 'falling';
  return 'low';
}

function computeFertilityWindow(cycleLength: number = 28): FertilityWindow {
  const ovulationDay = cycleLength - 14;
  return {
    start: Math.max(1, ovulationDay - 5),
    end: ovulationDay + 1,
    peak: ovulationDay,
  };
}

function predictEnergy(phase: CyclePhase, hormoneLevels: HormoneLevels): number {
  // Energy correlates with estrogen and testosterone
  const base = (hormoneLevels.estrogen * 0.5 + hormoneLevels.testosterone * 0.3) / 100;
  const phaseBonus: Record<CyclePhase, number> = { menstrual: -0.2, follicular: 0.1, ovulation: 0.2, luteal: -0.1 };
  return Math.round(Math.max(1, Math.min(5, base * 5 + phaseBonus[phase])));
}

function predictMood(phase: CyclePhase, hormoneLevels: HormoneLevels): number {
  // Mood correlates with estrogen/progesterone balance
  const ratio = hormoneLevels.estrogen / Math.max(1, hormoneLevels.progesterone);
  const phaseBonus: Record<CyclePhase, number> = { menstrual: -0.5, follicular: 0.3, ovulation: 0.5, luteal: -0.3 };
  const base = Math.min(1, ratio / 3);
  return Math.round(Math.max(1, Math.min(5, base * 4 + 1 + phaseBonus[phase])));
}

function detectRiskIndicators(
  cycleHistory: number[],
  symptomEntries: any[],
): string[] {
  const risks: string[] = [];

  // Cycle irregularity
  if (cycleHistory.length >= 3) {
    const avg = cycleHistory.reduce((a, b) => a + b, 0) / cycleHistory.length;
    const variance = cycleHistory.reduce((sum, c) => sum + Math.pow(c - avg, 2), 0) / cycleHistory.length;
    if (Math.sqrt(variance) > 5) {
      risks.push('cycle_irregular');
    }
  }

  // High stress streak
  const recentStress = symptomEntries.slice(0, 7).filter((s: any) => s.stressLevel > 3);
  if (recentStress.length >= 4) {
    risks.push('stress_streak');
  }

  // Sleep deficit
  const recentSleep = symptomEntries.slice(0, 7).filter((s: any) => s.sleepHours < 6);
  if (recentSleep.length >= 3) {
    risks.push('sleep_deficit');
  }

  return risks;
}

// ─── v2 main function ───
export function getHormoneIntelligence(
  cycleDay: number,
  cycleLength: number = 28,
  cycleHistory: number[] = [],
  symptomEntries: any[] = [],
): HormoneIntelligenceResult {
  const phase = getCyclePhase(cycleDay);
  const hormoneLevels = computeHormoneLevels(cycleDay, cycleLength);
  const trend = getHormoneTrend(cycleDay, cycleLength);
  const fertility = computeFertilityWindow(cycleLength);
  const energy = predictEnergy(phase, hormoneLevels);
  const mood = predictMood(phase, hormoneLevels);
  const risks = detectRiskIndicators(cycleHistory, symptomEntries);
  const daysUntilPeriod = Math.max(0, cycleLength - cycleDay);

  return {
    cyclePhase: phase,
    cycleDay,
    hormoneLevels,
    hormoneTrend: trend,
    predictedEnergy: energy,
    predictedMood: mood,
    fertilityWindow: fertility,
    riskIndicators: risks,
    daysUntilPeriod,
  };
}

// ─── Generate full 28-day hormone curve data for charts ───
export function getHormoneCurveData(cycleLength: number = 28): Array<{
  day: number;
  estrogen: number;
  progesterone: number;
  lh: number;
  fsh: number;
}> {
  const data = [];
  for (let day = 1; day <= cycleLength; day++) {
    const levels = computeHormoneLevels(day, cycleLength);
    data.push({
      day,
      estrogen: levels.estrogen,
      progesterone: levels.progesterone,
      lh: levels.lh,
      fsh: levels.fsh,
    });
  }
  return data;
}

// ─── Legacy functions (preserved for backward compat) ───
export function getCyclePhase(cycleDay: number): CyclePhase {
  if (cycleDay <= 0) return 'follicular';
  if (cycleDay >= 1 && cycleDay <= 5) return 'menstrual';
  if (cycleDay >= 6 && cycleDay <= 13) return 'follicular';
  if (cycleDay >= 14 && cycleDay <= 16) return 'ovulation';
  return 'luteal';
}

export function getHormoneState(phase: CyclePhase): HormoneState {
  switch (phase) {
    case 'menstrual':
      return { estrogen: 'low', progesterone: 'low' };
    case 'follicular':
      return { estrogen: 'rising', progesterone: 'low' };
    case 'ovulation':
      return { estrogen: 'high', progesterone: 'rising' };
    case 'luteal':
      return { estrogen: 'medium', progesterone: 'high' };
    default:
      return { estrogen: 'low', progesterone: 'low' };
  }
}

export function getCycleDay(lastPeriodDate: string | undefined, today: Date = new Date()): number {
  if (!lastPeriodDate) return 0;
  const period = new Date(lastPeriodDate);
  const diffTime = Math.abs(today.getTime() - period.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return diffDays + 1;
}

export function detectPatterns(symptoms: any[], cycleEntries: CycleEntry[]): PatternResult[] {
  const patterns: PatternResult[] = [];
  
  const hasPrePeriodCramps = symptoms.some(s => s.cycleDay >= 24 && s.cramps > 3);
  if (hasPrePeriodCramps) {
    patterns.push({
      type: 'pms_cramps',
      description: 'You often experience strong cramps in your late luteal phase.',
      confidence: 'medium'
    });
  }

  const hasLutealMoods = symptoms.some(s => s.cycleDay >= 20 && s.mood === '😢');
  if (hasLutealMoods) {
    patterns.push({
      type: 'luteal_mood',
      description: 'Your mood tends to dip shortly before your period starts.',
      confidence: 'medium'
    });
  }

  return patterns;
}

export function getPhaseInfo(phase: CyclePhase) {
  switch (phase) {
    case 'menstrual':
      return { emoji: '🩸', color: 'bg-destructive/15 text-destructive', description: 'Rest and recharge', energyLevel: 2 };
    case 'follicular':
      return { emoji: '🌿', color: 'bg-primary/15 text-primary', description: 'Energy rising, creative peak', energyLevel: 4 };
    case 'ovulation':
      return { emoji: '✨', color: 'bg-accent/15 text-accent', description: 'Peak energy, highly social', energyLevel: 5 };
    case 'luteal':
      return { emoji: '🌙', color: 'bg-secondary/15 text-secondary', description: 'Winding down, focus inward', energyLevel: 3 };
  }
}
