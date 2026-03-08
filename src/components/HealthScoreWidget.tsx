import React from 'react';
import { Card } from './ui/card';
import { Heart } from 'lucide-react';

export function HealthScoreWidget() {
  return (
    <Card className="p-4 rounded-3xl border-0 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-mint/25 flex items-center justify-center">
          <Heart className="w-6 h-6 text-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground font-medium">Health Score</p>
          <h3 className="text-xl font-bold text-foreground">72/100</h3>
          <p className="text-[10px] text-mint mt-0.5 font-medium">Good • Improving</p>
        </div>
        <div className="w-14 h-14 relative">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-muted" />
            <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-primary" strokeDasharray="97.4" strokeDashoffset={97.4 * (1 - 0.72)} strokeLinecap="round" />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground">72</span>
        </div>
      </div>
    </Card>
  );
}
