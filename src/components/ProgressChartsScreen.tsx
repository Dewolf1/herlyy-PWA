import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { TopBar } from './TopBar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useApp } from '../contexts/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';
import { TrendingUp, Scale, Heart, Smile, Droplets, Moon } from 'lucide-react';

export function ProgressChartsScreen() {
  const { weightEntries, cycleEntries } = useApp();
  const [activeTab, setActiveTab] = useState('weight');

  // Weight chart data
  const weightData = useMemo(() => {
    return [...weightEntries].reverse().slice(-14).map(e => ({
      date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weight: e.weight,
    }));
  }, [weightEntries]);

  // Mood chart data (last 14 days)
  const moodData = useMemo(() => {
    const moodMap: Record<string, number> = { '😊': 5, '😌': 4, '😐': 3, '😢': 2, '😠': 1, '😴': 3 };
    const last14 = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = cycleEntries.find(e => e.date === dateStr);
      last14.push({
        date: d.toLocaleDateString('en-US', { weekday: 'short' }),
        mood: entry?.mood ? (moodMap[entry.mood] || 3) : 0,
        moodEmoji: entry?.mood || '',
      });
    }
    return last14;
  }, [cycleEntries]);

  // Symptoms frequency
  const symptomData = useMemo(() => {
    const freq: Record<string, number> = {};
    cycleEntries.forEach(e => {
      e.symptoms?.forEach(s => { freq[s] = (freq[s] || 0) + 1; });
    });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count }));
  }, [cycleEntries]);

  // Cycle length history
  const cycleData = useMemo(() => {
    const periodDates = cycleEntries.filter(e => e.isPeriod).map(e => new Date(e.date)).sort((a, b) => a.getTime() - b.getTime());
    const cycles = [];
    for (let i = 1; i < periodDates.length; i++) {
      const diff = Math.floor((periodDates[i].getTime() - periodDates[i - 1].getTime()) / (1000 * 60 * 60 * 24));
      if (diff > 15 && diff < 60) {
        cycles.push({
          cycle: `Cycle ${i}`,
          length: diff,
        });
      }
    }
    return cycles;
  }, [cycleEntries]);

  const hasWeightData = weightData.length > 0;
  const hasMoodData = moodData.some(d => d.mood > 0);
  const hasSymptomData = symptomData.length > 0;
  const hasCycleData = cycleData.length > 0;

  const EmptyChart = ({ message }: { message: string }) => (
    <div className="h-48 flex flex-col items-center justify-center text-center">
      <TrendingUp className="w-8 h-8 text-muted-foreground mb-3" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <p className="text-xs text-muted-foreground mt-1">Start tracking to see your trends</p>
    </div>
  );

  return (
    <div className="pb-32 min-h-screen bg-background">
      <TopBar title="Progress" subtitle="Your health trends & insights" />

      <div className="px-5 space-y-5">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 border-0 shadow-md rounded-2xl">
            <Scale className="w-5 h-5 text-primary mb-2" />
            <p className="text-xs text-muted-foreground">Current Weight</p>
            <p className="text-xl font-bold text-foreground">{weightEntries[0]?.weight || '—'} <span className="text-xs font-normal text-muted-foreground">kg</span></p>
          </Card>
          <Card className="p-4 border-0 shadow-md rounded-2xl">
            <Heart className="w-5 h-5 text-secondary mb-2" />
            <p className="text-xs text-muted-foreground">Days Tracked</p>
            <p className="text-xl font-bold text-foreground">{cycleEntries.length}</p>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-4 h-11 bg-muted/50 rounded-2xl p-1">
            <TabsTrigger value="weight" className="rounded-xl text-[10px] font-medium">
              <Scale className="w-3 h-3 mr-1" />Weight
            </TabsTrigger>
            <TabsTrigger value="mood" className="rounded-xl text-[10px] font-medium">
              <Smile className="w-3 h-3 mr-1" />Mood
            </TabsTrigger>
            <TabsTrigger value="symptoms" className="rounded-xl text-[10px] font-medium">
              <Droplets className="w-3 h-3 mr-1" />Symptoms
            </TabsTrigger>
            <TabsTrigger value="cycle" className="rounded-xl text-[10px] font-medium">
              <Moon className="w-3 h-3 mr-1" />Cycle
            </TabsTrigger>
          </TabsList>

          {/* Weight Chart */}
          <TabsContent value="weight" className="mt-5">
            <Card className="p-4 border-0 shadow-md rounded-2xl">
              <h4 className="font-bold text-foreground text-sm mb-4">Weight Trend</h4>
              {hasWeightData ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={weightData}>
                    <defs>
                      <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#weightGrad)" dot={{ fill: 'hsl(var(--primary))', r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No weight data yet" />}
            </Card>
          </TabsContent>

          {/* Mood Chart */}
          <TabsContent value="mood" className="mt-5">
            <Card className="p-4 border-0 shadow-md rounded-2xl">
              <h4 className="font-bold text-foreground text-sm mb-4">Mood Tracker (Last 14 Days)</h4>
              {hasMoodData ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={moodData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }}
                      formatter={(value: number) => [['', '😠', '😢', '😐', '😌', '😊'][value] || '—', 'Mood']} />
                    <Bar dataKey="mood" fill="hsl(var(--secondary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No mood data yet" />}
            </Card>
          </TabsContent>

          {/* Symptoms Chart */}
          <TabsContent value="symptoms" className="mt-5">
            <Card className="p-4 border-0 shadow-md rounded-2xl">
              <h4 className="font-bold text-foreground text-sm mb-4">Most Common Symptoms</h4>
              {hasSymptomData ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={symptomData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" width={80} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Bar dataKey="count" fill="hsl(var(--accent))" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No symptom data yet" />}
            </Card>
          </TabsContent>

          {/* Cycle Chart */}
          <TabsContent value="cycle" className="mt-5">
            <Card className="p-4 border-0 shadow-md rounded-2xl">
              <h4 className="font-bold text-foreground text-sm mb-4">Cycle Length History</h4>
              {hasCycleData ? (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={cycleData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="cycle" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Line type="monotone" dataKey="length" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ fill: 'hsl(var(--primary))', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="Need at least 2 period entries" />}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
