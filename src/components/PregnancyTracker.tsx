import React from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Baby, Calendar, Heart, CheckCircle2, Clock, Stethoscope } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const babySizeComparisons: Record<number, { item: string; emoji: string }> = {
  4: { item: 'poppy seed', emoji: '🌱' },
  5: { item: 'sesame seed', emoji: '🫘' },
  6: { item: 'lentil', emoji: '🫘' },
  7: { item: 'blueberry', emoji: '🫐' },
  8: { item: 'raspberry', emoji: '🍇' },
  9: { item: 'grape', emoji: '🍇' },
  10: { item: 'kumquat', emoji: '🍊' },
  11: { item: 'fig', emoji: '🍐' },
  12: { item: 'lime', emoji: '🍋' },
  13: { item: 'lemon', emoji: '🍋' },
  14: { item: 'peach', emoji: '🍑' },
  15: { item: 'apple', emoji: '🍎' },
  16: { item: 'avocado', emoji: '🥑' },
  17: { item: 'pear', emoji: '🍐' },
  18: { item: 'sweet potato', emoji: '🍠' },
  19: { item: 'mango', emoji: '🥭' },
  20: { item: 'banana', emoji: '🍌' },
  24: { item: 'corn ear', emoji: '🌽' },
  28: { item: 'eggplant', emoji: '🍆' },
  32: { item: 'coconut', emoji: '🥥' },
  36: { item: 'honeydew', emoji: '🍈' },
  40: { item: 'watermelon', emoji: '🍉' },
};

const prenatalChecklist = [
  { label: 'Folic Acid', emoji: '💊' },
  { label: 'Iron Supplement', emoji: '🩸' },
  { label: 'Prenatal Vitamin', emoji: '💊' },
  { label: 'Water (8 glasses)', emoji: '💧' },
  { label: 'Walk (30 min)', emoji: '🚶‍♀️' },
  { label: 'Rest & Sleep', emoji: '😴' },
];

function getBabySize(week: number) {
  const keys = Object.keys(babySizeComparisons).map(Number).sort((a, b) => a - b);
  let closest = keys[0];
  for (const k of keys) {
    if (k <= week) closest = k;
  }
  return babySizeComparisons[closest] || { item: 'tiny miracle', emoji: '✨' };
}

function getTrimester(week: number): number {
  if (week <= 12) return 1;
  if (week <= 27) return 2;
  return 3;
}

export function PregnancyTracker() {
  const { healthProfile } = useApp();
  const week = healthProfile.pregnancyWeek || 8;
  const trimester = getTrimester(week);
  const babySize = getBabySize(week);
  const dueWeek = 40;
  const weeksLeft = Math.max(0, dueWeek - week);
  const progress = (week / dueWeek) * 100;

  const [checkedItems, setCheckedItems] = React.useState<Set<string>>(new Set());

  const toggleCheck = (label: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Week & Baby Size Card */}
      <Card className="p-5 rounded-3xl bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 border-0 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Week {week} · Trimester {trimester}</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">Your baby is the size of a</h3>
            <p className="text-lg font-semibold text-primary">{babySize.emoji} {babySize.item}</p>
          </div>
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
            className="text-5xl">{babySize.emoji}</motion.div>
        </div>
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Week {week}</span>
            <span>{weeksLeft} weeks to go</span>
          </div>
          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-pink-400 to-purple-500 rounded-full"
              initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }} />
          </div>
        </div>
      </Card>

      {/* Due Date Countdown */}
      <Card className="p-4 rounded-2xl border-0 shadow-md bg-card flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
          <Calendar className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">Due Date Countdown</p>
          <p className="text-xs text-muted-foreground">{weeksLeft} weeks ({weeksLeft * 7} days) remaining</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-primary">{weeksLeft}</p>
          <p className="text-xs text-muted-foreground">weeks</p>
        </div>
      </Card>

      {/* Daily Prenatal Checklist */}
      <Card className="p-5 rounded-3xl border-0 shadow-md bg-card">
        <div className="flex items-center gap-2 mb-4">
          <Stethoscope className="w-5 h-5 text-primary" />
          <h4 className="font-semibold text-foreground">Daily Prenatal Checklist</h4>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {prenatalChecklist.map(item => (
            <motion.button key={item.label} whileTap={{ scale: 0.95 }} onClick={() => toggleCheck(item.label)}
              className={`flex items-center gap-2 p-3 rounded-2xl text-left transition-all ${
                checkedItems.has(item.label) ? 'bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-300' : 'bg-muted text-foreground'
              }`}>
              {checkedItems.has(item.label) ? <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" /> : <span className="text-sm">{item.emoji}</span>}
              <span className="text-xs font-medium">{item.label}</span>
            </motion.button>
          ))}
        </div>
      </Card>
    </div>
  );
}
