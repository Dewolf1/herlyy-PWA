import React from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Activity, TrendingUp, Pill, Sun, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const pcosSpecificTips = [
  { emoji: '🥗', tip: 'Try anti-inflammatory foods: turmeric, ginger, leafy greens' },
  { emoji: '🏃‍♀️', tip: '30 min moderate exercise helps insulin sensitivity' },
  { emoji: '😴', tip: 'Aim for 7-9 hours sleep for hormonal balance' },
  { emoji: '💧', tip: 'Stay hydrated — 8-10 glasses of water daily' },
  { emoji: '🧘‍♀️', tip: 'Stress management reduces cortisol and androgen levels' },
  { emoji: '🐟', tip: 'Omega-3 fatty acids help reduce inflammation' },
  { emoji: '🌿', tip: 'Spearmint tea may help reduce excess androgens' },
  { emoji: '🍠', tip: 'Complex carbs over simple sugars for stable blood sugar' },
];

const supplementTracker = [
  { name: 'Inositol', dosage: '2000mg', emoji: '💊', info: 'Helps insulin sensitivity & ovulation' },
  { name: 'Vitamin D', dosage: '2000 IU', emoji: '☀️', info: 'Supports hormone regulation' },
  { name: 'Omega-3', dosage: '1000mg', emoji: '🐟', info: 'Anti-inflammatory benefits' },
  { name: 'Berberine', dosage: '500mg', emoji: '🌿', info: 'Blood sugar management' },
  { name: 'Zinc', dosage: '15mg', emoji: '💎', info: 'Helps with acne & hair health' },
  { name: 'Magnesium', dosage: '400mg', emoji: '🧲', info: 'Reduces cramps & anxiety' },
];

export function PCOSDashboard() {
  const { healthProfile, symptomEntries } = useApp();
  const pcosSymptoms = healthProfile.pcosSymptoms || [];
  const [checkedSupplements, setCheckedSupplements] = React.useState<Set<string>>(new Set());
  const [tipIndex, setTipIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % pcosSpecificTips.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const toggleSupplement = (name: string) => {
    setCheckedSupplements(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  // Calculate symptom severity for last 7 days
  const last7Days = symptomEntries.slice(0, 7);
  const avgCramps = last7Days.length > 0 ? last7Days.reduce((sum, s) => sum + s.cramps, 0) / last7Days.length : 0;
  const avgStress = last7Days.length > 0 ? last7Days.reduce((sum, s) => sum + s.stressLevel, 0) / last7Days.length : 0;
  const avgEnergy = last7Days.length > 0 ? last7Days.reduce((sum, s) => sum + s.energyLevel, 0) / last7Days.length : 0;
  const acneCount = last7Days.filter(s => s.acne).length;

  const currentTip = pcosSpecificTips[tipIndex];

  return (
    <div className="space-y-4">
      {/* PCOS Tip Carousel */}
      <Card className="p-5 rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 border-0 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wide">PCOS Daily Tip</span>
        </div>
        <motion.div key={tipIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="flex items-start gap-3">
          <span className="text-3xl">{currentTip.emoji}</span>
          <p className="text-sm font-medium text-foreground leading-relaxed">{currentTip.tip}</p>
        </motion.div>
        <div className="flex gap-1 mt-3 justify-center">
          {pcosSpecificTips.map((_, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === tipIndex ? 'bg-violet-500 w-4' : 'bg-violet-200 dark:bg-violet-800'}`} />
          ))}
        </div>
      </Card>

      {/* Symptom Severity Overview */}
      {last7Days.length > 0 && (
        <Card className="p-5 rounded-3xl border-0 shadow-md bg-card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h4 className="font-semibold text-foreground">7-Day Symptom Trend</h4>
          </div>
          <div className="space-y-3">
            <SymptomBar label="Cramps" value={avgCramps} max={5} color="bg-red-400" />
            <SymptomBar label="Stress" value={avgStress} max={5} color="bg-amber-400" />
            <SymptomBar label="Energy" value={avgEnergy} max={5} color="bg-green-400" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Acne flare-ups</span>
              <span className="text-sm font-semibold text-foreground">{acneCount}/{last7Days.length} days</span>
            </div>
          </div>
        </Card>
      )}

      {/* Active PCOS Symptoms */}
      {pcosSymptoms.length > 0 && (
        <Card className="p-4 rounded-2xl border-0 shadow-md bg-card">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-foreground">Your PCOS Symptoms</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {pcosSymptoms.map(symptom => (
              <span key={symptom} className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-xs font-medium">
                {symptom}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Supplement Tracker */}
      <Card className="p-5 rounded-3xl border-0 shadow-md bg-card">
        <div className="flex items-center gap-2 mb-4">
          <Pill className="w-5 h-5 text-primary" />
          <h4 className="font-semibold text-foreground">Supplement Tracker</h4>
          <span className="ml-auto text-xs text-muted-foreground">{checkedSupplements.size}/{supplementTracker.length}</span>
        </div>
        <div className="space-y-2">
          {supplementTracker.map(supp => (
            <motion.button key={supp.name} whileTap={{ scale: 0.98 }} onClick={() => toggleSupplement(supp.name)}
              className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${
                checkedSupplements.has(supp.name) ? 'bg-green-50 dark:bg-green-950/30' : 'bg-muted'
              }`}>
              {checkedSupplements.has(supp.name) ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" /> : <span className="text-lg">{supp.emoji}</span>}
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-foreground">{supp.name}</p>
                <p className="text-xs text-muted-foreground">{supp.info}</p>
              </div>
              <span className="text-xs font-mono text-muted-foreground">{supp.dosage}</span>
            </motion.button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SymptomBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const percentage = (value / max) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">{value.toFixed(1)}/{max}</span>
      </div>
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <motion.div className={`h-full ${color} rounded-full`}
          initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 0.8 }} />
      </div>
    </div>
  );
}
