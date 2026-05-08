import React, { useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { useApp } from '../contexts/AppContext';
import { ChevronLeft, Brain, Sparkles, Activity, AlertTriangle, Bell } from 'lucide-react';
import { getCurrentCycleInfo, getCycleHistory } from '../services/cycleService';
import { generateDailyInsights, getPhaseRecommendations, getDailyTip } from '../services/insightService';
import { detectPatterns, getHormoneIntelligence, getHormoneCurveData } from '../services/hormoneEngine';
import { InsightCarousel } from './InsightCarousel';
import { HabitTrackerCard } from './HabitTrackerCard';
import { useSmartReminders } from '../hooks/useSmartReminders';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface Props {
  onBack: () => void;
}

export function CycleIntelligenceDashboard({ onBack }: Props) {
  const { cycleEntries, healthProfile, symptomEntries, insights, addInsight } = useApp();

  const cycleInfo = useMemo(() => getCurrentCycleInfo(cycleEntries, healthProfile), [cycleEntries, healthProfile]);
  const cycleHistory = useMemo(() => getCycleHistory(cycleEntries), [cycleEntries]);
  const avgCycleLength = useMemo(() => {
    if (cycleHistory.length === 0) return 28;
    return Math.round(cycleHistory.reduce((a, b) => a + b, 0) / cycleHistory.length);
  }, [cycleHistory]);

  const intelligence = useMemo(() => {
    if (!cycleInfo) return null;
    return getHormoneIntelligence(cycleInfo.cycleDay, avgCycleLength, cycleHistory, symptomEntries);
  }, [cycleInfo, avgCycleLength, cycleHistory, symptomEntries]);

  const hormoneCurveData = useMemo(() => getHormoneCurveData(avgCycleLength), [avgCycleLength]);
  const patterns = useMemo(() => detectPatterns(symptomEntries, cycleEntries), [symptomEntries, cycleEntries]);
  const reminders = useSmartReminders();

  const dailyInsights = useMemo(() => {
    if (!cycleInfo) return [];
    return generateDailyInsights(cycleInfo.cycleDay, cycleInfo.phase, cycleInfo.hormones, patterns);
  }, [cycleInfo, patterns]);

  const recommendations = useMemo(() => {
    if (!cycleInfo) return null;
    return getPhaseRecommendations(cycleInfo.phase);
  }, [cycleInfo]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (cycleInfo && !insights.find(i => i.date === today && i.type === 'daily')) {
      addInsight({
        id: Date.now().toString(),
        date: today,
        insightText: getDailyTip(cycleInfo.phase),
        phase: cycleInfo.phase,
        type: 'daily'
      });
    }
  }, [cycleInfo, insights, addInsight]);

  if (!cycleInfo) {
    return (
      <div className="h-full flex flex-col pt-12">
        <div className="px-6 flex items-center mb-6">
          <button onClick={onBack} className="w-10 h-10 rounded-full bg-card flex items-center justify-center shadow-sm">
            <ChevronLeft className="w-6 h-6 text-foreground" />
          </button>
          <h1 className="text-2xl font-bold ml-4">Hormone Intelligence</h1>
        </div>
        <div className="px-6 text-center text-muted-foreground mt-20">
          <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Please log a period first to unlock personalized hormone insights.</p>
        </div>
      </div>
    );
  }

  const getPhaseColor = (p: string) => {
    switch (p) {
      case 'menstrual': return 'border-destructive text-destructive bg-destructive/10';
      case 'follicular': return 'border-primary text-primary bg-primary/10';
      case 'ovulation': return 'border-accent text-accent bg-accent/10';
      case 'luteal': return 'border-secondary text-secondary bg-secondary/10';
      default: return 'border-muted text-muted-foreground bg-muted';
    }
  };

  const phaseTimeline = ['menstrual', 'follicular', 'ovulation', 'luteal'];

  return (
    <div className="h-full bg-background overflow-y-auto pb-32">
      <div className="px-6 pt-12 pb-4 sticky top-0 bg-background/80 backdrop-blur-xl z-10 flex items-center">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-card flex items-center justify-center shadow-sm">
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>
        <h1 className="text-2xl font-bold ml-4">Hormone Intelligence</h1>
      </div>

      <div className="px-6 space-y-6">
        {/* Phase Card with v2 data */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={`p-6 border-2 flex flex-col ${getPhaseColor(cycleInfo.phase)} rounded-3xl`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-semibold capitalize text-lg">{cycleInfo.phase} Phase</p>
                <p className="text-sm opacity-90">Cycle Day {cycleInfo.cycleDay}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
            </div>

            {intelligence && (
              <div className="space-y-3 mt-2">
                {/* Hormone levels with bar charts */}
                <div className="bg-background/40 rounded-xl p-3 space-y-2">
                  {(['estrogen', 'progesterone', 'lh', 'fsh'] as const).map(h => (
                    <div key={h} className="flex items-center gap-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider w-24">{h === 'lh' ? 'LH' : h === 'fsh' ? 'FSH' : h.charAt(0).toUpperCase() + h.slice(1)}</span>
                      <div className="flex-1 h-2 bg-background/50 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${intelligence.hormoneLevels[h]}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full rounded-full bg-current opacity-60"
                        />
                      </div>
                      <span className="text-xs font-bold w-8 text-right">{intelligence.hormoneLevels[h]}</span>
                    </div>
                  ))}
                </div>

                {/* Energy & Mood prediction */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-background/40 rounded-xl p-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1">Energy</p>
                    <p className="text-lg">{'⚡'.repeat(intelligence.predictedEnergy)}</p>
                  </div>
                  <div className="bg-background/40 rounded-xl p-3 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1">Mood</p>
                    <p className="text-lg">{'😊'.repeat(Math.min(3, intelligence.predictedMood))}</p>
                  </div>
                </div>

                {/* Fertility indicator */}
                {intelligence.cycleDay >= intelligence.fertilityWindow.start && 
                 intelligence.cycleDay <= intelligence.fertilityWindow.end && (
                  <div className="bg-green-500/15 text-green-600 rounded-xl p-3 text-center text-xs font-semibold">
                    🌟 Fertility Window Active (Day {intelligence.fertilityWindow.start}–{intelligence.fertilityWindow.end})
                  </div>
                )}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Phase Timeline */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Cycle Timeline</p>
          <div className="flex gap-1.5">
            {phaseTimeline.map(p => (
              <div
                key={p}
                className={`flex-1 h-2.5 rounded-full transition-all ${
                  p === cycleInfo.phase ? getPhaseColor(p).split(' ')[2] : 'bg-muted'
                } ${p === cycleInfo.phase ? 'ring-2 ring-offset-1 ring-current' : ''}`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1">
            {phaseTimeline.map(p => (
              <span key={p} className={`text-[9px] capitalize ${p === cycleInfo.phase ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                {p}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Hormone Curve Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
            <Activity className="w-5 h-5 text-accent" /> Hormone Curve
          </h3>
          <Card className="p-4 rounded-2xl border-0 shadow-sm bg-card">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={hormoneCurveData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradEstrogen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradProgesterone" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradLH" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" opacity={0.4} />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, fontSize: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  labelFormatter={v => `Day ${v}`}
                />
                {intelligence && (
                  <ReferenceLine x={intelligence.cycleDay} stroke="hsl(var(--foreground))" strokeDasharray="4 4" opacity={0.5} label={{ value: 'Today', position: 'top', fontSize: 10 }} />
                )}
                <Area type="monotone" dataKey="estrogen" stroke="#ec4899" fill="url(#gradEstrogen)" strokeWidth={2} name="Estrogen" />
                <Area type="monotone" dataKey="progesterone" stroke="#8b5cf6" fill="url(#gradProgesterone)" strokeWidth={2} name="Progesterone" />
                <Area type="monotone" dataKey="lh" stroke="#f59e0b" fill="url(#gradLH)" strokeWidth={1.5} name="LH" />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              <span className="text-[10px] flex items-center gap-1"><span className="w-3 h-1 rounded bg-pink-500 inline-block" /> Estrogen</span>
              <span className="text-[10px] flex items-center gap-1"><span className="w-3 h-1 rounded bg-violet-500 inline-block" /> Progesterone</span>
              <span className="text-[10px] flex items-center gap-1"><span className="w-3 h-1 rounded bg-amber-500 inline-block" /> LH</span>
            </div>
          </Card>
        </motion.div>

        {/* Smart Reminders */}
        {reminders.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-500" /> Alerts
            </h3>
            <div className="space-y-2">
              {reminders.slice(0, 3).map(r => (
                <Card
                  key={r.id}
                  className={`p-3.5 rounded-2xl border-0 shadow-sm flex items-center gap-3 ${
                    r.priority === 'high' ? 'bg-destructive/8 border-l-4 border-l-destructive' :
                    r.priority === 'medium' ? 'bg-amber-500/8 border-l-4 border-l-amber-500' :
                    'bg-card'
                  }`}
                >
                  <span className="text-xl">{r.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-foreground">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{r.message}</p>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Insight Carousel (replaces old daily insights) */}
        <InsightCarousel />

        {/* Habit Tracker */}
        <HabitTrackerCard />

        {/* Risk Indicators */}
        {intelligence && intelligence.riskIndicators.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> Health Flags
            </h3>
            <div className="space-y-2">
              {intelligence.riskIndicators.map((risk, idx) => {
                const labels: Record<string, { label: string; desc: string }> = {
                  cycle_irregular: { label: 'Cycle Irregularity', desc: 'Your cycle lengths vary significantly. Consider discussing with your doctor.' },
                  stress_streak: { label: 'Stress Pattern', desc: 'High stress logged frequently. This can affect your cycle and hormones.' },
                  sleep_deficit: { label: 'Sleep Deficit', desc: 'Consistently low sleep may impact hormonal balance and recovery.' },
                };
                const info = labels[risk] || { label: risk, desc: '' };
                return (
                  <Card key={idx} className="p-3.5 rounded-2xl border-l-4 border-l-amber-500 bg-amber-500/5 shadow-sm">
                    <p className="text-xs font-bold text-amber-600">{info.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{info.desc}</p>
                  </Card>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Phase Guide (Existing recommendations, kept) */}
        {recommendations && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent" /> Phase Guide
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <Card className="p-4 rounded-2xl bg-card border-l-4 border-l-primary shadow-sm">
                <h4 className="font-bold text-sm mb-2 text-primary">Nutrition Focus</h4>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                  {recommendations.diet.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </Card>
              <Card className="p-4 rounded-2xl bg-card border-l-4 border-l-secondary shadow-sm">
                <h4 className="font-bold text-sm mb-2 text-secondary">Movement</h4>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                  {recommendations.exercise.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </Card>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
