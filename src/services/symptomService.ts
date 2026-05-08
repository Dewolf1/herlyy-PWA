import { SymptomEntry } from '../contexts/AppContext';
import { getCyclePhase, CyclePhase } from './hormoneEngine';

export function getSymptomsByPhase(symptoms: SymptomEntry[]) {
  const grouped: Record<CyclePhase, SymptomEntry[]> = {
    menstrual: [],
    follicular: [],
    ovulation: [],
    luteal: []
  };

  symptoms.forEach(s => {
    const phase = getCyclePhase(s.cycleDay);
    if (grouped[phase]) {
      grouped[phase].push(s);
    }
  });

  return grouped;
}

export function getSymptomFrequency(symptoms: SymptomEntry[]) {
  const frequency: Record<string, number> = {};
  symptoms.forEach(s => {
    if (s.cramps > 2) frequency['cramps'] = (frequency['cramps'] || 0) + 1;
    if (s.acne) frequency['acne'] = (frequency['acne'] || 0) + 1;
    if (s.cravings) frequency['cravings'] = (frequency['cravings'] || 0) + 1;
    if (s.stressLevel > 3) frequency['high_stress'] = (frequency['high_stress'] || 0) + 1;
    if (s.sleepHours < 6) frequency['poor_sleep'] = (frequency['poor_sleep'] || 0) + 1;
  });
  return frequency;
}

export function getMoodTrendByPhase(symptoms: SymptomEntry[]) {
  const moodScore: Record<string, number> = { '😊': 5, '😌': 4, '😐': 3, '😢': 2, '😠': 1, '😴': 3 };
  
  const byPhase = getSymptomsByPhase(symptoms);
  const result: Record<string, number> = {};
  
  Object.keys(byPhase).forEach(p => {
    const entries = byPhase[p as CyclePhase].filter(s => s.mood);
    if (entries.length > 0) {
      const avg = entries.reduce((acc, s) => acc + (moodScore[s.mood!] || 3), 0) / entries.length;
      result[p] = avg;
    } else {
      result[p] = 0;
    }
  });
  
  return result;
}
