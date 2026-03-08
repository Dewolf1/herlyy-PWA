import React from 'react';
import { Card } from './ui/card';
import { Heart } from 'lucide-react';

export function HealthScoreWidget() {
  return (
    <Card className="p-5 rounded-3xl border-none shadow-sm">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400/20 to-green-500/10 flex items-center justify-center">
          <Heart className="w-7 h-7 text-green-500" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">Health Score</p>
          <h3 className="text-2xl font-bold text-foreground">72/100</h3>
          <p className="text-xs text-green-600 mt-1">Good • Improving</p>
        </div>
      </div>
    </Card>
  );
}
