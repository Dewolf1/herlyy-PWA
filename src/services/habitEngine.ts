import { CyclePhase } from './hormoneEngine';

// ─── Types ───
export interface HabitSuggestion {
  id: string;
  title: string;
  emoji: string;
  category: 'nutrition' | 'movement' | 'wellness' | 'sleep';
  phase: CyclePhase;
  description: string;
}

export interface HabitCompletion {
  habitId: string;
  date: string;
  completed: boolean;
}

export interface HabitStreak {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
}

// ─── Phase-aware habit library ───
const habitLibrary: Record<CyclePhase, HabitSuggestion[]> = {
  menstrual: [
    { id: 'men_iron', title: 'Iron-rich snack', emoji: '🥬', category: 'nutrition', phase: 'menstrual', description: 'Eat spinach, lentils, or dark chocolate to replenish iron.' },
    { id: 'men_rest', title: 'Restorative yoga', emoji: '🧘‍♀️', category: 'movement', phase: 'menstrual', description: '10 min gentle stretching to ease cramps and reduce tension.' },
    { id: 'men_warm', title: 'Warm compress', emoji: '🔥', category: 'wellness', phase: 'menstrual', description: 'Use a heating pad for 15 min to soothe cramps.' },
    { id: 'men_sleep', title: 'Sleep by 10pm', emoji: '😴', category: 'sleep', phase: 'menstrual', description: 'Your body needs extra rest during menstruation.' },
    { id: 'men_hydrate', title: 'Drink warm water', emoji: '💧', category: 'wellness', phase: 'menstrual', description: 'Stay hydrated with warm water to reduce bloating.' },
  ],
  follicular: [
    { id: 'fol_hiit', title: 'HIIT workout', emoji: '💪', category: 'movement', phase: 'follicular', description: 'Energy is rising — perfect for high-intensity training.' },
    { id: 'fol_fermented', title: 'Fermented foods', emoji: '🥗', category: 'nutrition', phase: 'follicular', description: 'Kimchi, yogurt, or kombucha to support gut health.' },
    { id: 'fol_learn', title: 'Learn something new', emoji: '📚', category: 'wellness', phase: 'follicular', description: 'Estrogen boosts neuroplasticity — great for learning!' },
    { id: 'fol_protein', title: 'High-protein breakfast', emoji: '🍳', category: 'nutrition', phase: 'follicular', description: 'Fuel your rising energy with lean protein.' },
    { id: 'fol_social', title: 'Social connection', emoji: '💬', category: 'wellness', phase: 'follicular', description: 'Energy and mood rising — reconnect with someone.' },
  ],
  ovulation: [
    { id: 'ovu_strength', title: 'Strength training', emoji: '🏋️‍♀️', category: 'movement', phase: 'ovulation', description: 'Peak testosterone means peak strength potential.' },
    { id: 'ovu_cruciferous', title: 'Cruciferous veggies', emoji: '🥦', category: 'nutrition', phase: 'ovulation', description: 'Broccoli and cauliflower help metabolize excess estrogen.' },
    { id: 'ovu_connect', title: 'Meaningful conversation', emoji: '✨', category: 'wellness', phase: 'ovulation', description: 'Communication skills peak — have important talks now.' },
    { id: 'ovu_fiber', title: 'Fiber-rich meal', emoji: '🌾', category: 'nutrition', phase: 'ovulation', description: 'Support estrogen detox with fiber.' },
    { id: 'ovu_sun', title: '15 min sunlight', emoji: '☀️', category: 'wellness', phase: 'ovulation', description: 'Natural light boosts vitamin D and mood.' },
  ],
  luteal: [
    { id: 'lut_magnesium', title: 'Magnesium-rich food', emoji: '🍫', category: 'nutrition', phase: 'luteal', description: 'Dark chocolate, almonds, or avocado to ease PMS.' },
    { id: 'lut_pilates', title: 'Pilates or swimming', emoji: '🏊‍♀️', category: 'movement', phase: 'luteal', description: 'Moderate movement supports progesterone production.' },
    { id: 'lut_journal', title: 'Evening journaling', emoji: '📝', category: 'wellness', phase: 'luteal', description: 'Process emotions and reflect before sleep.' },
    { id: 'lut_carbs', title: 'Complex carbs dinner', emoji: '🍠', category: 'nutrition', phase: 'luteal', description: 'Sweet potatoes or oats to stabilize mood and serotonin.' },
    { id: 'lut_earlybed', title: 'Wind down by 9pm', emoji: '🌙', category: 'sleep', phase: 'luteal', description: 'Start your bedtime routine earlier during luteal phase.' },
  ],
};

// ─── Get daily habits ───
export function getDailyHabits(phase: CyclePhase, completions: HabitCompletion[] = [], count: number = 3): HabitSuggestion[] {
  const available = habitLibrary[phase];

  // Prioritize habits that haven't been consistently skipped
  const skipCounts: Record<string, number> = {};
  completions.forEach(c => {
    if (!c.completed) {
      skipCounts[c.habitId] = (skipCounts[c.habitId] || 0) + 1;
    }
  });

  // Sort: least skipped first, then rotate based on date
  const today = new Date().toISOString().split('T')[0];
  const seed = today.split('-').reduce((acc, n) => acc + parseInt(n), 0);

  const sorted = [...available].sort((a, b) => {
    const skipA = skipCounts[a.id] || 0;
    const skipB = skipCounts[b.id] || 0;
    return skipA - skipB;
  });

  // Pick `count` habits with some rotation
  const startIdx = seed % Math.max(1, sorted.length - count + 1);
  return sorted.slice(startIdx, startIdx + count);
}

// ─── Compute streaks ───
export function computeStreaks(completions: HabitCompletion[]): HabitStreak[] {
  const byHabit: Record<string, HabitCompletion[]> = {};
  completions.forEach(c => {
    if (!byHabit[c.habitId]) byHabit[c.habitId] = [];
    byHabit[c.habitId].push(c);
  });

  return Object.entries(byHabit).map(([habitId, comps]) => {
    const sorted = comps
      .filter(c => c.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let streak = 0;

    // Compute current streak from today backwards
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      const found = sorted.find(c => c.date === dateStr);

      if (found) {
        streak++;
        if (i === 0 || streak === currentStreak + 1) {
          currentStreak = streak;
        }
      } else if (streak > 0) {
        longestStreak = Math.max(longestStreak, streak);
        streak = 0;
        if (currentStreak > 0) break; // Only need current streak
      }
    }
    longestStreak = Math.max(longestStreak, streak, currentStreak);

    return {
      habitId,
      currentStreak,
      longestStreak,
      totalCompletions: sorted.length,
    };
  });
}

// ─── Habit impact score (0–100) ───
export function computeHabitImpactScore(completions: HabitCompletion[], daysTracked: number): number {
  if (daysTracked === 0) return 0;
  const completed = completions.filter(c => c.completed).length;
  const total = completions.length;
  if (total === 0) return 0;

  const completionRate = completed / total;
  const streaks = computeStreaks(completions);
  const avgStreak = streaks.length > 0
    ? streaks.reduce((sum, s) => sum + s.currentStreak, 0) / streaks.length
    : 0;

  // Score = 60% completion rate + 40% streak bonus
  const score = (completionRate * 60) + (Math.min(1, avgStreak / 7) * 40);
  return Math.round(Math.max(0, Math.min(100, score)));
}
