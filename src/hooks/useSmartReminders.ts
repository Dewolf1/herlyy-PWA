import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { getCurrentCycleInfo } from '../services/cycleService';
import { getHormoneIntelligence, CyclePhase } from '../services/hormoneEngine';
import { getCycleHistory } from '../services/cycleService';

export interface SmartReminder {
  id: string;
  emoji: string;
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  type: 'period' | 'fertility' | 'phase' | 'habit' | 'symptom';
}

export function useSmartReminders(): SmartReminder[] {
  const { cycleEntries, healthProfile, symptomEntries, habitCompletions } = useApp();

  return useMemo(() => {
    const reminders: SmartReminder[] = [];
    const cycleInfo = getCurrentCycleInfo(cycleEntries, healthProfile);
    if (!cycleInfo) return reminders;

    const cycleHistory = getCycleHistory(cycleEntries);
    const avgCycleLength = cycleHistory.length > 0
      ? Math.round(cycleHistory.reduce((a, b) => a + b, 0) / cycleHistory.length)
      : 28;

    const intel = getHormoneIntelligence(cycleInfo.cycleDay, avgCycleLength, cycleHistory, symptomEntries);

    // Period approaching
    if (intel.daysUntilPeriod <= 3 && intel.daysUntilPeriod > 0) {
      reminders.push({
        id: 'period_approaching',
        emoji: '🩸',
        title: 'Period Coming Soon',
        message: `Your period may start in ${intel.daysUntilPeriod} day${intel.daysUntilPeriod !== 1 ? 's' : ''}. Stock up on iron-rich foods and consider a heating pad.`,
        priority: 'high',
        type: 'period',
      });
    }

    // Fertility window
    if (
      intel.cycleDay >= intel.fertilityWindow.start &&
      intel.cycleDay <= intel.fertilityWindow.end &&
      healthProfile?.fertilityGoal === 'trying'
    ) {
      reminders.push({
        id: 'fertility_window',
        emoji: '🌱',
        title: 'Fertility Window',
        message: `You're in your fertility window. Peak fertility is around Day ${intel.fertilityWindow.peak}.`,
        priority: 'high',
        type: 'fertility',
      });
    }

    // Phase transition reminders
    const phaseMessages: Partial<Record<CyclePhase, { day: number; reminder: SmartReminder }>> = {
      luteal: {
        day: 17,
        reminder: {
          id: 'luteal_start',
          emoji: '🌙',
          title: 'Luteal Phase Starting',
          message: 'Your luteal phase starts tomorrow. Consider winding down tonight with calming activities.',
          priority: 'medium',
          type: 'phase',
        },
      },
      ovulation: {
        day: 13,
        reminder: {
          id: 'ovulation_approaching',
          emoji: '✨',
          title: 'Ovulation Approaching',
          message: 'Ovulation window begins soon. Log symptoms for better cycle predictions!',
          priority: 'medium',
          type: 'phase',
        },
      },
    };

    Object.values(phaseMessages).forEach(({ day, reminder }) => {
      if (intel.cycleDay === day) {
        reminders.push(reminder);
      }
    });

    // Habit nudge - if no habits logged today
    const today = new Date().toISOString().split('T')[0];
    const todayCompletions = habitCompletions.filter(c => c.date === today && c.completed);
    if (todayCompletions.length === 0) {
      reminders.push({
        id: 'habit_nudge',
        emoji: '💫',
        title: 'Daily Habits Waiting',
        message: 'You haven\'t completed any habits today. Small steps lead to big changes!',
        priority: 'low',
        type: 'habit',
      });
    }

    // Risk indicators
    if (intel.riskIndicators.includes('stress_streak')) {
      reminders.push({
        id: 'stress_alert',
        emoji: '😰',
        title: 'Stress Alert',
        message: 'You\'ve been logging high stress frequently. Consider a relaxing activity like meditation or a warm bath.',
        priority: 'high',
        type: 'symptom',
      });
    }

    if (intel.riskIndicators.includes('sleep_deficit')) {
      reminders.push({
        id: 'sleep_alert',
        emoji: '😴',
        title: 'Sleep Check',
        message: 'Your recent sleep has been below 6 hours. Try a consistent bedtime routine for better rest.',
        priority: 'high',
        type: 'symptom',
      });
    }

    return reminders.sort((a, b) => {
      const prio = { high: 0, medium: 1, low: 2 };
      return prio[a.priority] - prio[b.priority];
    });
  }, [cycleEntries, healthProfile, symptomEntries, habitCompletions]);
}
