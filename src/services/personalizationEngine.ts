import { SymptomEntry, HealthProfile } from '../contexts/AppContext';
import { CyclePhase } from './hormoneEngine';

// ─── User archetypes ───
export type UserArchetype =
  | 'stress_sensitive'    // High stress, mood dips
  | 'fitness_focused'     // Good energy, active
  | 'fertility_tracking'  // Trying to conceive
  | 'pcos_warrior'        // Managing PCOS symptoms
  | 'sleep_prioritizer'   // Sleep issues dominant
  | 'balanced'            // No strong patterns yet
  ;

export interface PersonalizationProfile {
  archetype: UserArchetype;
  archetypeLabel: string;
  archetypeEmoji: string;
  topConcerns: string[];
  engagementLevel: 'new' | 'casual' | 'engaged' | 'power_user';
  contentPriority: string[];
}

// ─── Detect user archetype from data ───
export function detectArchetype(
  healthProfile: HealthProfile,
  symptoms: SymptomEntry[],
): UserArchetype {
  if (!healthProfile && symptoms.length === 0) return 'balanced';

  // Count symptom indicators
  let stressCount = 0;
  let sleepIssues = 0;
  let energyHigh = 0;
  let moodDips = 0;

  symptoms.forEach(s => {
    if (s.stressLevel > 3) stressCount++;
    if (s.sleepHours < 6) sleepIssues++;
    if (s.energyLevel >= 4) energyHigh++;
    if (s.mood === '😢' || s.mood === '😠') moodDips++;
  });

  const total = Math.max(1, symptoms.length);

  // Fertility tracking takes priority if explicitly set
  if (healthProfile?.fertilityGoal === 'trying') return 'fertility_tracking';

  // PCOS warrior if diagnosed
  if (healthProfile?.hasPCOS === 'yes') return 'pcos_warrior';

  // Stress sensitive: >40% high stress entries
  if (stressCount / total > 0.4 || moodDips / total > 0.3) return 'stress_sensitive';

  // Sleep prioritizer: >30% poor sleep
  if (sleepIssues / total > 0.3) return 'sleep_prioritizer';

  // Fitness focused: >40% high energy
  if (energyHigh / total > 0.4) return 'fitness_focused';

  return 'balanced';
}

// ─── Archetype metadata ───
const archetypeInfo: Record<UserArchetype, { label: string; emoji: string; concerns: string[]; priority: string[] }> = {
  stress_sensitive: {
    label: 'Stress-Sensitive',
    emoji: '💆‍♀️',
    concerns: ['Stress management', 'Mood stability', 'Relaxation'],
    priority: ['wellness', 'sleep', 'mood'],
  },
  fitness_focused: {
    label: 'Fitness-Focused',
    emoji: '💪',
    concerns: ['Workout optimization', 'Energy management', 'Performance'],
    priority: ['exercise', 'nutrition', 'energy'],
  },
  fertility_tracking: {
    label: 'Fertility-Tracking',
    emoji: '🌱',
    concerns: ['Ovulation timing', 'Cycle regularity', 'Conception tips'],
    priority: ['fertility', 'cycle', 'nutrition'],
  },
  pcos_warrior: {
    label: 'PCOS Warrior',
    emoji: '🦋',
    concerns: ['Symptom management', 'Hormone balance', 'Weight management'],
    priority: ['symptoms', 'diet', 'exercise'],
  },
  sleep_prioritizer: {
    label: 'Sleep-Focused',
    emoji: '😴',
    concerns: ['Sleep quality', 'Bedtime routine', 'Energy recovery'],
    priority: ['sleep', 'wellness', 'nutrition'],
  },
  balanced: {
    label: 'Balanced Explorer',
    emoji: '🌸',
    concerns: ['Overall wellness', 'Cycle awareness', 'Healthy habits'],
    priority: ['cycle', 'wellness', 'nutrition'],
  },
};

// ─── Engagement level detection ───
function detectEngagement(symptoms: SymptomEntry[]): 'new' | 'casual' | 'engaged' | 'power_user' {
  const count = symptoms.length;
  if (count === 0) return 'new';
  if (count < 7) return 'casual';
  if (count < 30) return 'engaged';
  return 'power_user';
}

// ─── Main function ───
export function getPersonalizationProfile(
  healthProfile: HealthProfile,
  symptoms: SymptomEntry[],
): PersonalizationProfile {
  const archetype = detectArchetype(healthProfile, symptoms);
  const info = archetypeInfo[archetype];
  const engagement = detectEngagement(symptoms);

  return {
    archetype,
    archetypeLabel: info.label,
    archetypeEmoji: info.emoji,
    topConcerns: info.concerns,
    engagementLevel: engagement,
    contentPriority: info.priority,
  };
}

// ─── Phase-specific content selection ───
export function getPersonalizedInsightTopics(
  archetype: UserArchetype,
  phase: CyclePhase,
): string[] {
  const baseTopics: Record<CyclePhase, string[]> = {
    menstrual: ['Rest & recovery', 'Iron-rich nutrition', 'Gentle movement'],
    follicular: ['Energy optimization', 'Creative pursuits', 'Social connection'],
    ovulation: ['Peak performance', 'Communication', 'Strength building'],
    luteal: ['Self-care', 'Mood support', 'Comfort nutrition'],
  };

  const archetypeOverrides: Partial<Record<UserArchetype, Partial<Record<CyclePhase, string[]>>>> = {
    fertility_tracking: {
      ovulation: ['Fertility window tips', 'Conception optimization', 'Partner communication'],
      luteal: ['Two-week wait support', 'Progesterone support', 'Stress reduction'],
    },
    pcos_warrior: {
      menstrual: ['Period symptom relief', 'Anti-inflammatory foods', 'PCOS-friendly recovery'],
      follicular: ['Insulin sensitivity boost', 'HIIT for PCOS', 'Hormone-balancing meals'],
    },
    stress_sensitive: {
      luteal: ['PMS anxiety relief', 'Calming rituals', 'Magnesium-rich foods'],
      menstrual: ['Cortisol management', 'Warm baths', 'Digital detox'],
    },
  };

  return archetypeOverrides[archetype]?.[phase] || baseTopics[phase];
}
