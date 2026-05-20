import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Heart } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getCurrentCycleInfo, getCycleHistory } from '../services/cycleService';
import { getHormoneIntelligence } from '../services/hormoneEngine';
import { computeStreaks } from '../services/habitEngine';

export function HealthScoreWidget() {
  const { cycleEntries, healthProfile, symptomEntries, habitCompletions } = useApp();

  const score = useMemo(() => {
    const hasData = cycleEntries.length > 0 || symptomEntries.length > 0 || habitCompletions.length > 0;
    if (!hasData) return null;

    let total = 0;
    let count = 0;

    // 1. Cycle regularity (0-25 pts)
    const history = getCycleHistory(cycleEntries);
    if (history.length >= 2) {
      const avg = history.reduce((a, b) => a + b, 0) / history.length;
      const variance = history.reduce((sum, c) => sum + Math.pow(c - avg, 2), 0) / history.length;
      const std = Math.sqrt(variance);
      total += Math.max(0, 25 - std * 3);
    } else {
      total += 15; // neutral
    }
    count += 25;

    // 2. Symptom trends (0-25 pts) — lower stress/cramps = higher score
    const recent = symptomEntries.slice(0, 14);
    if (recent.length > 0) {
      const avgStress = recent.reduce((s, e) => s + (e.stressLevel || 3), 0) / recent.length;
      const avgCramps = recent.reduce((s, e) => s + (e.cramps || 2), 0) / recent.length;
      const avgEnergy = recent.reduce((s, e) => s + (e.energyLevel || 3), 0) / recent.length;
      const symptomScore = ((5 - avgStress) / 4 * 8) + ((5 - avgCramps) / 4 * 8) + (avgEnergy / 5 * 9);
      total += Math.max(0, Math.min(25, symptomScore));
    } else {
      total += 12;
    }
    count += 25;

    // 3. Habit streaks (0-25 pts)
    const streaks = computeStreaks(habitCompletions);
    const maxStreak = streaks.length > 0 ? Math.max(...streaks.map(s => s.currentStreak)) : 0;
    total += Math.min(25, maxStreak * 5);
    count += 25;

    // 4. Sleep quality (0-25 pts)
    if (recent.length > 0) {
      const avgSleep = recent.reduce((s, e) => s + (e.sleepHours || 7), 0) / recent.length;
      const sleepScore = avgSleep >= 7 ? 25 : avgSleep >= 6 ? 18 : avgSleep >= 5 ? 12 : 5;
      total += sleepScore;
    } else {
      total += 15;
    }
    count += 25;

    return Math.round(Math.max(0, Math.min(100, total)));
  }, [cycleEntries, symptomEntries, habitCompletions]);

  const displayScore = score === null ? '—' : `${score}/100`;
  const label = score === null ? 'Not Assessed' : score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Attention';
  const trend = score === null ? 'Start tracking' : score >= 60 ? '↗ Improving' : score >= 40 ? '→ Stable' : '↘ Action Needed';
  const labelColor = score === null ? 'text-muted-foreground' : score >= 80 ? 'text-emerald-500' : score >= 60 ? 'text-primary' : score >= 40 ? 'text-amber-500' : 'text-destructive';
  const strokeColor = score === null ? 'stroke-muted' : score >= 80 ? 'stroke-emerald-500' : score >= 60 ? 'stroke-primary' : score >= 40 ? 'stroke-amber-500' : 'stroke-destructive';

  const circumference = 2 * Math.PI * 15.5;
  const dashoffset = score === null ? circumference : circumference * (1 - score / 100);

  return (
    <Card className="p-4 rounded-3xl border-0 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-mint/25 flex items-center justify-center">
          <Heart className="w-6 h-6 text-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground font-medium">Health Score</p>
          <h3 className="text-xl font-bold text-foreground">{displayScore}</h3>
          <p className={`text-[10px] mt-0.5 font-medium ${labelColor}`}>{label} • {trend}</p>
        </div>
        <div className="w-14 h-14 relative">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-muted" />
            <motion.circle
              cx="18" cy="18" r="15.5" fill="none" strokeWidth="3"
              className={strokeColor}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground">{score === null ? '—' : score}</span>
        </div>
      </div>
    </Card>
  );
}
