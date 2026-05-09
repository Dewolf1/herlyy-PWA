import React from 'react';
import { Card } from './ui/card';
import { Zap } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { computeStreaks } from '../services/habitEngine';

export function StreakTracker() {
  const { habitCompletions } = useApp();
  const streaks = computeStreaks(habitCompletions);
  const maxStreak = streaks.length > 0 ? Math.max(...streaks.map(s => s.currentStreak)) : 0;

  return (
    <Card className="p-4 rounded-3xl border-0 bg-gradient-to-r from-primary/15 to-accent/15 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md">
          <Zap className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground font-medium">Current Streak</p>
          <h3 className="text-xl font-bold text-foreground">{maxStreak > 0 ? '🔥' : '🌱'} {maxStreak} days</h3>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {maxStreak > 0 ? "Keep going! You're building great habits" : "Log a habit today to start your streak!"}
          </p>
        </div>
      </div>
    </Card>
  );
}
