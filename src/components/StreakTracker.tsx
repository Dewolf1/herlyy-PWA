import React from 'react';
import { Card } from './ui/card';
import { Zap } from 'lucide-react';

export function StreakTracker() {
  return (
    <Card className="p-5 rounded-3xl border-none bg-gradient-to-r from-primary/10 to-secondary/10 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
          <Zap className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">Current Streak</p>
          <h3 className="text-2xl font-bold text-foreground">🔥 3 days</h3>
          <p className="text-xs text-muted-foreground mt-1">Keep going! You're building great habits</p>
        </div>
      </div>
    </Card>
  );
}
