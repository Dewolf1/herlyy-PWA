import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Check, Flame, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getDailyHabits, computeStreaks, HabitSuggestion } from '../services/habitEngine';
import { getCurrentCycleInfo } from '../services/cycleService';

export function HabitTrackerCard() {
  const { cycleEntries, healthProfile, habitCompletions, addHabitCompletion } = useApp();
  const today = new Date().toISOString().split('T')[0];

  const cycleInfo = useMemo(() => getCurrentCycleInfo(cycleEntries, healthProfile), [cycleEntries, healthProfile]);
  const phase = cycleInfo?.phase || 'follicular';

  const dailyHabits = useMemo(() => getDailyHabits(phase, habitCompletions, 3), [phase, habitCompletions]);
  const streaks = useMemo(() => computeStreaks(habitCompletions), [habitCompletions]);

  const isCompleted = (habitId: string) => {
    return habitCompletions.some(c => c.habitId === habitId && c.date === today && c.completed);
  };

  const toggleHabit = (habit: HabitSuggestion) => {
    const current = isCompleted(habit.id);
    addHabitCompletion({ habitId: habit.id, date: today, completed: !current });
  };

  const getStreak = (habitId: string) => {
    const streak = streaks.find(s => s.habitId === habitId);
    return streak?.currentStreak || 0;
  };

  const completedCount = dailyHabits.filter(h => isCompleted(h.id)).length;

  const categoryColors: Record<string, string> = {
    nutrition: 'bg-emerald-500/15 text-emerald-600',
    movement: 'bg-blue-500/15 text-blue-600',
    wellness: 'bg-purple-500/15 text-purple-600',
    sleep: 'bg-indigo-500/15 text-indigo-600',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-secondary" /> Today's Habits
        </h3>
        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
          {completedCount}/{dailyHabits.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {dailyHabits.map((habit, idx) => {
          const done = isCompleted(habit.id);
          const streak = getStreak(habit.id);

          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08 }}
            >
              <Card
                className={`p-3.5 rounded-2xl border shadow-sm cursor-pointer transition-all active:scale-[0.98] ${
                  done ? 'bg-primary/5 border-primary/30' : 'bg-card border-border'
                }`}
                onClick={() => toggleHabit(habit)}
              >
                <div className="flex items-center gap-3">
                  {/* Checkbox */}
                  <motion.div
                    animate={done ? { scale: [1, 1.2, 1] } : {}}
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                      done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : <span className="text-lg">{habit.emoji}</span>}
                  </motion.div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {habit.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{habit.description}</p>
                  </div>

                  {/* Streak & Category */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {streak > 0 && (
                      <span className="flex items-center gap-0.5 text-xs font-bold text-orange-500">
                        <Flame className="w-3.5 h-3.5" />{streak}
                      </span>
                    )}
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${categoryColors[habit.category] || 'bg-muted text-muted-foreground'}`}>
                      {habit.category}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Completion celebration */}
      {completedCount === dailyHabits.length && dailyHabits.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-3 text-center"
        >
          <p className="text-sm font-semibold text-primary">🎉 All habits done! Amazing work!</p>
        </motion.div>
      )}
    </motion.div>
  );
}
