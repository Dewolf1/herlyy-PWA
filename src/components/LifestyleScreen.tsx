import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import {
  Footprints, Flame, Moon, Droplets, Apple, Dumbbell, Leaf, Music,
  Plus, Minus, Check, X, Timer, Heart, Smile, Frown, Meh, Calendar,
  Sun, Cloud, Zap, BookOpen, ChevronRight, Trophy, Star, Target
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../contexts/AppContext';

interface HabitItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  completed: boolean;
  streak: number;
}

function TrackerModal({ open, onClose, title, icon, children }: {
  open: boolean; onClose: () => void; title: string; icon: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[201] max-w-sm mx-auto">
            <Card className="p-6 rounded-3xl border-0 shadow-2xl bg-card">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">{icon}<h3 className="text-lg font-bold text-foreground">{title}</h3></div>
                <motion.button whileTap={{ scale: 0.9 }} onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <X className="w-4 h-4 text-muted-foreground" />
                </motion.button>
              </div>
              {children}
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function PeriodMiniWidget({ cycleEntries, avgCycleLength, onTap }: { cycleEntries: any[]; avgCycleLength: number; onTap: () => void }) {
  const periodInfo = useMemo(() => {
    const periodEntry = cycleEntries.find(e => e.isPeriod);
    if (!periodEntry) return null;
    const lastDate = new Date(periodEntry.date);
    const now = new Date();
    const daysAgo = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + avgCycleLength);
    const daysUntil = Math.floor((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const phase = daysAgo <= 5 ? 'Period' : daysAgo <= 13 ? 'Follicular' : daysAgo <= 16 ? 'Ovulation' : 'Luteal';
    const phaseEmoji = daysAgo <= 5 ? '🩸' : daysAgo <= 13 ? '🌱' : daysAgo <= 16 ? '🥚' : '🌙';
    return {
      lastDate: lastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      daysAgo, daysUntil: Math.max(0, daysUntil),
      nextDate: nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      phase, phaseEmoji,
      cycleDay: daysAgo + 1,
    };
  }, [cycleEntries, avgCycleLength]);

  if (!periodInfo) {
    return (
      <motion.div whileTap={{ scale: 0.97 }} onClick={onTap} className="cursor-pointer">
        <Card className="p-4 rounded-2xl border-0 shadow-sm bg-primary/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Start tracking your cycle</p>
              <p className="text-[10px] text-muted-foreground">Tap to log your period & get predictions</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div whileTap={{ scale: 0.97 }} onClick={onTap} className="cursor-pointer">
    <Card className="p-4 rounded-2xl border-0 shadow-sm overflow-hidden relative">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <span className="text-xl">{periodInfo.phaseEmoji}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-foreground">{periodInfo.phase} Phase</p>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-lavender/20 text-secondary font-medium">
                Day {periodInfo.cycleDay}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Last: {periodInfo.lastDate} · Next: ~{periodInfo.nextDate}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-primary">{periodInfo.daysUntil}</p>
          <p className="text-[9px] text-muted-foreground">days to go</p>
        </div>
      </div>
      {/* Mini cycle bar */}
      <div className="mt-3 w-full h-1.5 bg-muted rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
          animate={{ width: `${Math.min((periodInfo.cycleDay / avgCycleLength) * 100, 100)}%` }}
          transition={{ duration: 0.8 }} />
      </div>
    </Card>
    </motion.div>
  );
}

export function LifestyleScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const { cycleEntries, getStats } = useApp();
  const stats = getStats();
  const [activeTab, setActiveTab] = useState('overview');
  const [steps, setSteps] = useState(6420);
  const [calories, setCalories] = useState(1850);
  const [waterCups, setWaterCups] = useState(5);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [mealsEaten, setMealsEaten] = useState(2);
  const [mood, setMood] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [meditationMinutes, setMeditationMinutes] = useState(0);
  const [meditationRunning, setMeditationRunning] = useState(false);
  const [journalEntry, setJournalEntry] = useState('');
  const [habits, setHabits] = useState<HabitItem[]>([
    { id: '1', label: 'Morning walk', icon: <Footprints className="w-4 h-4" />, completed: false, streak: 5 },
    { id: '2', label: 'Take supplements', icon: <Leaf className="w-4 h-4" />, completed: true, streak: 12 },
    { id: '3', label: 'No sugar', icon: <Apple className="w-4 h-4" />, completed: false, streak: 3 },
    { id: '4', label: 'Read 15 min', icon: <BookOpen className="w-4 h-4" />, completed: true, streak: 8 },
    { id: '5', label: 'Skincare routine', icon: <Star className="w-4 h-4" />, completed: false, streak: 14 },
    { id: '6', label: 'Drink green tea', icon: <Leaf className="w-4 h-4" />, completed: false, streak: 7 },
  ]);

  const stepsGoal = 10000;
  const caloriesGoal = 2000;
  const waterGoal = 8;

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completed: !h.completed, streak: !h.completed ? h.streak + 1 : h.streak - 1 } : h));
    toast.success('Habit updated! 💪');
  };

  const completedHabits = habits.filter(h => h.completed).length;

  const moodOptions = [
    { emoji: '😊', label: 'Happy', color: 'bg-mint/30' },
    { emoji: '😌', label: 'Calm', color: 'bg-lavender/20' },
    { emoji: '😐', label: 'Okay', color: 'bg-muted' },
    { emoji: '😔', label: 'Low', color: 'bg-primary/15' },
    { emoji: '😤', label: 'Stressed', color: 'bg-accent/15' },
    { emoji: '🥰', label: 'Loved', color: 'bg-primary/20' },
  ];

  const startMeditation = () => {
    setMeditationRunning(true);
    toast('🧘 Meditation started. Close your eyes and breathe deeply.', { duration: 3000 });
    const interval = setInterval(() => {
      setMeditationMinutes(prev => {
        const next = prev + 1;
        if (next >= 15) {
          clearInterval(interval);
          setMeditationRunning(false);
          toast.success('🙏 Great session! 15 minutes completed.');
        }
        return next;
      });
    }, 60000); // real minute
  };

  return (
    <div className="pb-32 min-h-screen bg-background">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground">Lifestyle</h1>
          <p className="text-sm text-muted-foreground mt-1">Track your daily wellness journey</p>
        </motion.div>
      </div>

      {/* Daily Progress Overview */}
      <div className="px-6 mb-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-5 rounded-3xl border-0 shadow-md bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-foreground/10 rounded-full -translate-y-12 translate-x-12" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs font-medium opacity-80">Today's Progress</p>
                  <h3 className="text-2xl font-bold mt-0.5">{Math.round(((completedHabits / habits.length) * 100))}%</h3>
                </div>
                <div className="w-14 h-14 rounded-full bg-secondary-foreground/15 flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
              </div>
              <div className="w-full h-2 bg-secondary-foreground/20 rounded-full overflow-hidden">
                <motion.div className="h-full bg-secondary-foreground/60 rounded-full"
                  animate={{ width: `${(completedHabits / habits.length) * 100}%` }} transition={{ duration: 0.8 }} />
              </div>
              <p className="text-xs opacity-80 mt-2">{completedHabits} of {habits.length} habits completed</p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Period Tracker Mini Widget */}
      <div className="px-6 mb-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <PeriodMiniWidget cycleEntries={cycleEntries} avgCycleLength={stats.avgCycleLength} onTap={() => onNavigate?.('tracker')} />
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="px-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-4 h-11 bg-muted/50 rounded-2xl p-1 mb-5">
            <TabsTrigger value="overview" className="rounded-xl text-xs">Overview</TabsTrigger>
            <TabsTrigger value="habits" className="rounded-xl text-xs">Habits</TabsTrigger>
            <TabsTrigger value="wellness" className="rounded-xl text-xs">Wellness</TabsTrigger>
            <TabsTrigger value="journal" className="rounded-xl text-xs">Journal</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-4">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Footprints, label: 'Steps', value: steps.toLocaleString(), goal: stepsGoal.toLocaleString(), progress: (steps / stepsGoal) * 100, bg: 'bg-primary/15', iconColor: 'text-primary', onClick: () => setActiveModal('steps') },
                { icon: Flame, label: 'Calories', value: `${calories}`, goal: `${caloriesGoal}`, progress: (calories / caloriesGoal) * 100, bg: 'bg-accent/15', iconColor: 'text-accent', onClick: () => setActiveModal('calories') },
                { icon: Droplets, label: 'Water', value: `${waterCups} cups`, goal: `${waterGoal}`, progress: (waterCups / waterGoal) * 100, bg: 'bg-primary/10', iconColor: 'text-primary', onClick: () => setActiveModal('water') },
                { icon: Moon, label: 'Sleep', value: `${sleepHours} hrs`, goal: '8', progress: (sleepHours / 8) * 100, bg: 'bg-lavender/20', iconColor: 'text-secondary', onClick: () => setActiveModal('sleep') },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }} whileTap={{ scale: 0.96 }} onClick={stat.onClick}>
                  <Card className="p-4 rounded-2xl border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center`}>
                        <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
                      </div>
                      <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
                    </div>
                    <p className="text-lg font-bold text-foreground">{stat.value}</p>
                    <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                      <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${Math.min(stat.progress, 100)}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">Goal: {stat.goal}</p>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Meals */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Card className="p-4 rounded-2xl border-0 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Apple className="w-4 h-4 text-primary" /> Meals
                  </h4>
                  <span className="text-xs text-muted-foreground">{mealsEaten}/3 logged</span>
                </div>
                <div className="flex gap-2">
                  {['🌅 Breakfast', '☀️ Lunch', '🌙 Dinner'].map((meal, i) => (
                    <motion.button key={meal} whileTap={{ scale: 0.95 }}
                      onClick={() => { setMealsEaten(prev => i < prev ? i : i + 1); toast.success(`${meal.split(' ')[1]} logged!`); }}
                      className={`flex-1 py-3 rounded-xl text-center text-xs font-medium transition-all
                        ${i < mealsEaten ? 'bg-mint/25 text-foreground shadow-sm' : 'bg-muted/50 text-muted-foreground'}`}>
                      <span className="text-lg block mb-1">{meal.split(' ')[0]}</span>
                      {meal.split(' ')[1]}
                      {i < mealsEaten && <Check className="w-3 h-3 mx-auto mt-1 text-primary" />}
                    </motion.button>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Mood Check */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <Card className="p-4 rounded-2xl border-0 shadow-sm">
                <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Smile className="w-4 h-4 text-accent" /> How are you feeling?
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {moodOptions.map(m => (
                    <motion.button key={m.label} whileTap={{ scale: 0.92 }}
                      onClick={() => { setMood(m.label); toast(`Mood: ${m.emoji} ${m.label}`); }}
                      className={`py-3 rounded-xl text-center transition-all ${mood === m.label ? `${m.color} shadow-sm ring-2 ring-primary/30` : 'bg-muted/40'}`}>
                      <span className="text-xl block">{m.emoji}</span>
                      <span className="text-[10px] font-medium text-foreground mt-1 block">{m.label}</span>
                    </motion.button>
                  ))}
                </div>
              </Card>
            </motion.div>
          </TabsContent>

          {/* HABITS TAB */}
          <TabsContent value="habits" className="space-y-4">
            <Card className="p-4 rounded-2xl border-0 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-foreground">Daily Habits</h4>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Target className="w-3.5 h-3.5" /> {completedHabits}/{habits.length}
                </div>
              </div>
              <div className="space-y-2.5">
                {habits.map((habit, i) => (
                  <motion.div key={habit.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.98 }} onClick={() => toggleHabit(habit.id)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all
                      ${habit.completed ? 'bg-mint/20 shadow-sm' : 'bg-muted/40 hover:bg-muted/60'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center
                        ${habit.completed ? 'bg-mint/40 text-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {habit.completed ? <Check className="w-4 h-4" /> : habit.icon}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${habit.completed ? 'text-foreground line-through opacity-70' : 'text-foreground'}`}>{habit.label}</p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Flame className="w-3 h-3 text-accent" /> {habit.streak} day streak
                        </p>
                      </div>
                    </div>
                    {habit.completed && <span className="text-xs text-primary font-medium">✓</span>}
                  </motion.div>
                ))}
              </div>
            </Card>

            {/* Add Habit placeholder */}
            <motion.button whileTap={{ scale: 0.97 }}
              onClick={() => toast.info('Custom habits coming soon! 🌟')}
              className="w-full p-4 rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center gap-2 text-sm text-primary font-medium">
              <Plus className="w-4 h-4" /> Add New Habit
            </motion.button>
          </TabsContent>

          {/* WELLNESS TAB */}
          <TabsContent value="wellness" className="space-y-4">
            {/* Meditation */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm bg-gradient-to-br from-lavender/20 to-primary/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-lavender/30 flex items-center justify-center">
                  <Music className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Meditation</h4>
                  <p className="text-xs text-muted-foreground">{meditationMinutes} min today</p>
                </div>
              </div>
              <div className="flex gap-2">
                {[5, 10, 15].map(min => (
                  <motion.button key={min} whileTap={{ scale: 0.95 }}
                    onClick={() => { setMeditationMinutes(min); toast.success(`${min} min meditation logged 🧘`); }}
                    className="flex-1 py-3 rounded-xl bg-card/80 text-center text-xs font-medium text-foreground shadow-sm">
                    {min} min
                  </motion.button>
                ))}
              </div>
              <motion.button whileTap={{ scale: 0.97 }}
                onClick={startMeditation} disabled={meditationRunning}
                className="w-full mt-3 py-3 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium disabled:opacity-50">
                {meditationRunning ? '🧘 In Progress...' : '▶ Start Session'}
              </motion.button>
            </Card>

            {/* Yoga */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-mint/25 flex items-center justify-center">
                    <Leaf className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">Yoga for PCOS</h4>
                    <p className="text-xs text-muted-foreground">Recommended poses</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { name: 'Butterfly Pose', duration: '3 min', benefit: 'Improves pelvic blood flow' },
                  { name: 'Bridge Pose', duration: '2 min', benefit: 'Strengthens core & hips' },
                  { name: 'Cobra Pose', duration: '2 min', benefit: 'Reduces stress hormones' },
                  { name: 'Child\'s Pose', duration: '3 min', benefit: 'Calms nervous system' },
                ].map((pose, i) => (
                  <motion.div key={pose.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 bg-muted/40 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-foreground">{pose.name}</p>
                      <p className="text-[10px] text-muted-foreground">{pose.benefit}</p>
                    </div>
                    <span className="text-xs text-primary font-medium bg-primary/10 px-2 py-1 rounded-lg">{pose.duration}</span>
                  </motion.div>
                ))}
              </div>
            </Card>

            {/* Quick Workout */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-accent/15 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Quick Workouts</h4>
                  <p className="text-xs text-muted-foreground">PCOS-friendly routines</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: '15 Min Walk', emoji: '🚶‍♀️', cal: '80 cal' },
                  { name: 'Core Strength', emoji: '💪', cal: '120 cal' },
                  { name: 'Stretching', emoji: '🤸', cal: '50 cal' },
                  { name: 'Dance', emoji: '💃', cal: '150 cal' },
                ].map(w => (
                  <motion.button key={w.name} whileTap={{ scale: 0.95 }}
                    onClick={() => { setCalories(prev => prev + parseInt(w.cal)); toast.success(`${w.name} logged! ${w.cal} burned 🔥`); }}
                    className="p-3 rounded-xl bg-muted/40 hover:bg-muted/60 text-center transition-all">
                    <span className="text-2xl block mb-1">{w.emoji}</span>
                    <p className="text-xs font-medium text-foreground">{w.name}</p>
                    <p className="text-[10px] text-muted-foreground">{w.cal}</p>
                  </motion.button>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* JOURNAL TAB */}
          <TabsContent value="journal" className="space-y-4">
            <Card className="p-5 rounded-2xl border-0 shadow-sm">
              <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> Daily Journal
              </h4>
              <p className="text-xs text-muted-foreground mb-3">
                Write about your day, symptoms, feelings, or gratitude 💖
              </p>
              <textarea
                value={journalEntry}
                onChange={(e) => setJournalEntry(e.target.value)}
                placeholder="How was your day today?..."
                className="w-full h-32 bg-muted/40 rounded-2xl p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] text-muted-foreground">{journalEntry.length} characters</span>
                <motion.button whileTap={{ scale: 0.95 }}
                  onClick={() => { if (journalEntry.trim()) { toast.success('Journal saved! 📝'); setJournalEntry(''); } }}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium">
                  Save Entry
                </motion.button>
              </div>
            </Card>

            {/* Gratitude */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm bg-gradient-to-br from-primary/10 to-accent/10">
              <h4 className="text-sm font-bold text-foreground mb-3">✨ Gratitude Prompts</h4>
              <div className="space-y-2">
                {[
                  'What made you smile today?',
                  'Name 3 things you\'re grateful for',
                  'What\'s one kind thing you did for yourself?',
                ].map((prompt, i) => (
                  <div key={i} className="p-3 bg-card/80 rounded-xl text-xs text-muted-foreground">{prompt}</div>
                ))}
              </div>
            </Card>

            {/* Symptom Log */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm">
              <h4 className="text-sm font-bold text-foreground mb-3">🩺 Quick Symptom Log</h4>
              <div className="flex flex-wrap gap-2">
                {['Bloating', 'Cramps', 'Headache', 'Fatigue', 'Acne', 'Hair loss', 'Cravings', 'Mood swings', 'Insomnia', 'Hot flashes'].map(symptom => (
                  <motion.button key={symptom} whileTap={{ scale: 0.9 }}
                    onClick={() => toast.success(`${symptom} logged`)}
                    className="px-3 py-1.5 rounded-full bg-muted/50 text-xs text-foreground font-medium hover:bg-primary/15 transition-colors">
                    {symptom}
                  </motion.button>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Water Modal */}
      <TrackerModal open={activeModal === 'water'} onClose={() => setActiveModal(null)} title="Water Intake"
        icon={<div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Droplets className="w-5 h-5 text-primary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-8 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setWaterCups(Math.max(0, waterCups - 1))}
              className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center"><Minus className="w-6 h-6 text-primary" /></motion.button>
            <div>
              <motion.p key={waterCups} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-5xl font-bold text-foreground">{waterCups}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">of {waterGoal} cups</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setWaterCups(Math.min(12, waterCups + 1))}
              className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center"><Plus className="w-6 h-6 text-primary" /></motion.button>
          </div>
          {waterCups >= waterGoal && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 text-sm font-medium text-primary"><Check className="w-4 h-4" /> Goal reached! 🎉</motion.div>
          )}
        </div>
      </TrackerModal>

      {/* Sleep Modal */}
      <TrackerModal open={activeModal === 'sleep'} onClose={() => setActiveModal(null)} title="Sleep"
        icon={<div className="w-10 h-10 rounded-full bg-lavender/30 flex items-center justify-center"><Moon className="w-5 h-5 text-secondary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-8 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSleepHours(Math.max(0, +(sleepHours - 0.5).toFixed(1)))}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center"><Minus className="w-6 h-6 text-secondary" /></motion.button>
            <div>
              <motion.p key={sleepHours} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-5xl font-bold text-foreground">{sleepHours}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">hours</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSleepHours(Math.min(14, +(sleepHours + 0.5).toFixed(1)))}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center"><Plus className="w-6 h-6 text-secondary" /></motion.button>
          </div>
        </div>
      </TrackerModal>

      {/* Steps Modal */}
      <TrackerModal open={activeModal === 'steps'} onClose={() => setActiveModal(null)} title="Steps"
        icon={<div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Footprints className="w-5 h-5 text-primary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-6 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSteps(Math.max(0, steps - 500))}
              className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><Minus className="w-5 h-5 text-primary" /></motion.button>
            <div>
              <motion.p key={steps} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="text-4xl font-bold text-foreground">{steps.toLocaleString()}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">of {stepsGoal.toLocaleString()}</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSteps(steps + 500)}
              className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><Plus className="w-5 h-5 text-primary" /></motion.button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1000, 2000, 5000].map(val => (
              <motion.button key={val} whileTap={{ scale: 0.9 }} onClick={() => setSteps(prev => prev + val)}
                className="py-2 rounded-xl bg-muted/50 text-xs font-medium text-foreground">+{val.toLocaleString()}</motion.button>
            ))}
          </div>
        </div>
      </TrackerModal>

      {/* Calories Modal */}
      <TrackerModal open={activeModal === 'calories'} onClose={() => setActiveModal(null)} title="Calories"
        icon={<div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center"><Flame className="w-5 h-5 text-accent" /></div>}>
        <div className="text-center">
          <motion.p key={calories} initial={{ scale: 1.2 }} animate={{ scale: 1 }}
            className="text-4xl font-bold text-foreground my-6">{calories} <span className="text-lg font-normal text-muted-foreground">kcal</span></motion.p>
          <div className="grid grid-cols-2 gap-2">
            {[100, 200, 300, 500].map(val => (
              <motion.button key={val} whileTap={{ scale: 0.9 }} onClick={() => setCalories(prev => prev + val)}
                className="py-3 rounded-xl bg-muted/50 text-sm font-medium text-foreground">+{val} kcal</motion.button>
            ))}
          </div>
        </div>
      </TrackerModal>
    </div>
  );
}
