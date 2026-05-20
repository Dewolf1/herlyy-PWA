import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import {
  Footprints, Flame, Moon, Droplets, Apple, Dumbbell, Leaf, Music,
  Plus, Minus, Check, X, Timer, Heart, Smile, Frown, Meh, Calendar,
  Sun, Cloud, Zap, BookOpen, ChevronRight, Trophy, Star, Target,
  Play, Pause, Volume2, VolumeX
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../contexts/AppContext';

function getIconComponent(iconName: string, className?: string) {
  switch (iconName) {
    case 'footprints': return <Footprints className={className} />;
    case 'leaf': return <Leaf className={className} />;
    case 'apple': return <Apple className={className} />;
    case 'book': return <BookOpen className={className} />;
    case 'star': return <Star className={className} />;
    case 'target': return <Target className={className} />;
    default: return <Target className={className} />;
  }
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
  const { cycleEntries, getStats, userHabits, getTodayEntry, updateWellnessEntry, addUserHabit, toggleHabitCompletion } = useApp();
  const stats = getStats();
  const todayEntry = getTodayEntry();

  const [activeTab, setActiveTab] = useState('overview');
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [newHabitName, setNewHabitName] = useState('');
  
  // Local state for forms and temporary interactions
  const [meditationMinutes, setMeditationMinutes] = useState(0);
  const [meditationRunning, setMeditationRunning] = useState(false);
  const [journalText, setJournalText] = useState('');
  
  // Initialize journal text from today's entry when the component mounts or today's entry changes
  useEffect(() => {
    setJournalText(todayEntry.journalEntry || '');
  }, [todayEntry.journalEntry]);

  // Derived state from global context
  const steps = todayEntry.steps;
  const calories = todayEntry.calories;
  const waterCups = todayEntry.waterCups;
  const sleepHours = todayEntry.sleepHours;
  const mealsEaten = todayEntry.mealsEaten;
  const mood = todayEntry.mood;
  const habits = userHabits;

  const stepsGoal = 10000;
  const caloriesGoal = 2000;
  const waterGoal = 8;

  const toggleHabit = (id: string) => {
    toggleHabitCompletion(id, todayEntry.date);
    toast.success('Habit updated! 💪');
  };

  const completedHabits = habits.filter(h => todayEntry.completedHabits.includes(h.id)).length;

  const moodOptions = [
    { emoji: '😊', label: 'Happy', color: 'bg-mint/30' },
    { emoji: '😌', label: 'Calm', color: 'bg-lavender/20' },
    { emoji: '😐', label: 'Okay', color: 'bg-muted' },
    { emoji: '😔', label: 'Low', color: 'bg-primary/15' },
    { emoji: '😤', label: 'Stressed', color: 'bg-accent/15' },
    { emoji: '🥰', label: 'Loved', color: 'bg-primary/20' },
  ];

  const [meditationDuration, setMeditationDuration] = useState(5);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [selectedSound, setSelectedSound] = useState<string>('rain');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const ambientSounds = [
    { id: 'rain', label: 'Rain', emoji: '🌧️' },
    { id: 'ocean', label: 'Ocean', emoji: '🌊' },
    { id: 'forest', label: 'Forest', emoji: '🌲' },
    { id: 'singing_bowl', label: 'Bowl', emoji: '🔔' },
  ];

  useEffect(() => {
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startMeditation = () => {
    setMeditationRunning(true);
    setMeditationMinutes(0);
    toast('🧘 Meditation started. Close your eyes and breathe deeply.', { duration: 3000 });

    // Create oscillator-based ambient sound (works offline)
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = selectedSound === 'singing_bowl' ? 'sine' : 'triangle';
      osc.frequency.value = selectedSound === 'rain' ? 200 : selectedSound === 'ocean' ? 120 : selectedSound === 'forest' ? 280 : 432;
      gain.gain.value = 0.05;
      // Add gentle LFO for natural feel
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.15;
      lfoGain.gain.value = 30;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setIsAudioPlaying(true);

      const endTime = Date.now() + meditationDuration * 60 * 1000;
      timerRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 60000));
        setMeditationMinutes(meditationDuration - remaining);
        if (Date.now() >= endTime) {
          osc.stop();
          lfo.stop();
          ctx.close();
          clearInterval(timerRef.current!);
          setMeditationRunning(false);
          setIsAudioPlaying(false);
          setMeditationMinutes(meditationDuration);
          toast.success(`🙏 Great session! ${meditationDuration} minutes completed.`);
        }
      }, 1000);

      // Store cleanup ref
      audioRef.current = { pause: () => { osc.stop(); lfo.stop(); ctx.close(); }, src: '' } as any;
    } catch {
      // Fallback: timer only
      const endTime = Date.now() + meditationDuration * 60 * 1000;
      timerRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 60000));
        setMeditationMinutes(meditationDuration - remaining);
        if (Date.now() >= endTime) {
          clearInterval(timerRef.current!);
          setMeditationRunning(false);
          setMeditationMinutes(meditationDuration);
          toast.success(`🙏 Great session! ${meditationDuration} minutes completed.`);
        }
      }, 1000);
    }
  };

  const stopMeditation = () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setMeditationRunning(false);
    setIsAudioPlaying(false);
    toast('Meditation paused 🧘');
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
                  <h3 className="text-2xl font-bold mt-0.5">{habits.length > 0 ? Math.round(((completedHabits / habits.length) * 100)) : 0}%</h3>
                </div>
                <div className="w-14 h-14 rounded-full bg-secondary-foreground/15 flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
              </div>
              <div className="w-full h-2 bg-secondary-foreground/20 rounded-full overflow-hidden">
                <motion.div className="h-full bg-secondary-foreground/60 rounded-full"
                  animate={{ width: `${habits.length > 0 ? (completedHabits / habits.length) * 100 : 0}%` }} transition={{ duration: 0.8 }} />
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
                      onClick={() => { 
                        const newMealsCount = i < mealsEaten ? i : i + 1;
                        updateWellnessEntry(todayEntry.date, { mealsEaten: newMealsCount }); 
                        if (newMealsCount > mealsEaten) toast.success(`${meal.split(' ')[1]} logged!`); 
                      }}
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
                      onClick={() => { 
                        updateWellnessEntry(todayEntry.date, { mood: m.label }); 
                        toast(`Mood: ${m.emoji} ${m.label}`); 
                      }}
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
                {habits.map((habit, i) => {
                  const isCompleted = todayEntry.completedHabits.includes(habit.id);
                  return (
                    <motion.div key={habit.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }} whileTap={{ scale: 0.98 }} onClick={() => toggleHabit(habit.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all
                        ${isCompleted ? 'bg-mint/20 shadow-sm' : 'bg-muted/40 hover:bg-muted/60'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center
                          ${isCompleted ? 'bg-mint/40 text-foreground' : 'bg-muted text-muted-foreground'}`}>
                          {isCompleted ? <Check className="w-4 h-4" /> : getIconComponent(habit.iconName, "w-4 h-4")}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${isCompleted ? 'text-foreground line-through opacity-70' : 'text-foreground'}`}>{habit.label}</p>
                          <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Flame className="w-3 h-3 text-accent" /> {habit.streak} day streak
                          </p>
                        </div>
                      </div>
                      {isCompleted && <span className="text-xs text-primary font-medium">✓</span>}
                    </motion.div>
                  );
                })}
                {habits.length === 0 && (
                  <div className="text-center py-6 text-sm text-muted-foreground">
                    No habits yet. Add one below to get started!
                  </div>
                )}
              </div>
            </Card>

            {/* Add Habit placeholder */}
            <motion.button whileTap={{ scale: 0.97 }}
              onClick={() => setActiveModal('addHabit')}
              className="w-full p-4 rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center gap-2 text-sm text-primary font-medium">
              <Plus className="w-4 h-4" /> Add New Habit
            </motion.button>
          </TabsContent>

          {/* WELLNESS TAB */}
          <TabsContent value="wellness" className="space-y-4">
            {/* Meditation with Music */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm bg-gradient-to-br from-lavender/20 to-primary/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-lavender/30 flex items-center justify-center">
                  <Music className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Meditation & Music</h4>
                  <p className="text-xs text-muted-foreground">
                    {meditationRunning ? `${meditationMinutes}/${meditationDuration} min` : `${meditationMinutes} min today`}
                  </p>
                </div>
              </div>

              {/* Sound Selection */}
              <div className="mb-3">
                <p className="text-[10px] text-muted-foreground mb-2 font-medium">Ambient Sound</p>
                <div className="grid grid-cols-4 gap-2">
                  {ambientSounds.map(sound => (
                    <motion.button key={sound.id} whileTap={{ scale: 0.92 }}
                      onClick={() => setSelectedSound(sound.id)}
                      className={`py-2.5 rounded-xl text-center transition-all ${
                        selectedSound === sound.id
                          ? 'bg-secondary/25 ring-2 ring-secondary/40 shadow-sm'
                          : 'bg-card/80 hover:bg-card'
                      }`}>
                      <span className="text-lg block">{sound.emoji}</span>
                      <span className="text-[9px] font-medium text-foreground mt-0.5 block">{sound.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Duration Selection */}
              <div className="mb-3">
                <p className="text-[10px] text-muted-foreground mb-2 font-medium">Duration</p>
                <div className="flex gap-2">
                  {[3, 5, 10, 15].map(min => (
                    <motion.button key={min} whileTap={{ scale: 0.95 }}
                      onClick={() => !meditationRunning && setMeditationDuration(min)}
                      className={`flex-1 py-2.5 rounded-xl text-center text-xs font-medium transition-all ${
                        meditationDuration === min
                          ? 'bg-secondary text-secondary-foreground shadow-sm'
                          : 'bg-card/80 text-foreground'
                      }`}>
                      {min} min
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              {meditationRunning && (
                <div className="mb-3">
                  <div className="w-full h-2 bg-card rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-secondary to-primary rounded-full"
                      animate={{ width: `${(meditationMinutes / meditationDuration) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-muted-foreground">{meditationMinutes} min</span>
                    <span className="text-[10px] text-muted-foreground">{meditationDuration} min</span>
                  </div>
                </div>
              )}

              {/* Start / Stop Button */}
              <motion.button whileTap={{ scale: 0.97 }}
                onClick={meditationRunning ? stopMeditation : startMeditation}
                className={`w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                  meditationRunning
                    ? 'bg-accent/20 text-accent-foreground'
                    : 'bg-secondary text-secondary-foreground'
                }`}>
                {meditationRunning ? (
                  <><Pause className="w-4 h-4" /> Pause Session</>
                ) : (
                  <><Play className="w-4 h-4" /> Start {meditationDuration} Min Session</>
                )}
              </motion.button>

              {isAudioPlaying && (
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Volume2 className="w-3 h-3 text-secondary animate-pulse" />
                  <span className="text-[10px] text-secondary font-medium">Playing {ambientSounds.find(s => s.id === selectedSound)?.label} sounds</span>
                </div>
              )}
            </Card>

            {/* Yoga Poses with Visual Cards */}
            <Card className="p-5 rounded-2xl border-0 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-mint/25 flex items-center justify-center">
                    <Leaf className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">Yoga Poses</h4>
                    <p className="text-xs text-muted-foreground">Hormone-balancing routines</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { name: 'Butterfly Pose', emoji: '🦋', duration: '3 min', benefit: 'Improves pelvic blood flow', color: 'from-primary/15 to-primary/5', steps: 'Sit, join soles of feet, flap knees gently' },
                  { name: 'Bridge Pose', emoji: '🌉', duration: '2 min', benefit: 'Strengthens core & hips', color: 'from-secondary/15 to-secondary/5', steps: 'Lie back, bend knees, lift hips up' },
                  { name: 'Cobra Pose', emoji: '🐍', duration: '2 min', benefit: 'Reduces stress hormones', color: 'from-accent/15 to-accent/5', steps: 'Lie face down, press up through arms' },
                  { name: 'Child\'s Pose', emoji: '🧒', duration: '3 min', benefit: 'Calms nervous system', color: 'from-lavender/20 to-lavender/5', steps: 'Kneel, fold forward, arms extended' },
                  { name: 'Cat-Cow', emoji: '🐱', duration: '2 min', benefit: 'Spine flexibility & flow', color: 'from-mint/20 to-mint/5', steps: 'On all fours, arch & round spine' },
                  { name: 'Legs Up Wall', emoji: '🦵', duration: '5 min', benefit: 'Reduces bloating & fatigue', color: 'from-primary/10 to-accent/5', steps: 'Lie back, rest legs up against wall' },
                ].map((pose, i) => (
                  <motion.div key={pose.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }} whileTap={{ scale: 0.96 }}
                    className="cursor-pointer">
                    <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${pose.color} relative overflow-hidden`}>
                      <span className="text-3xl block mb-2">{pose.emoji}</span>
                      <p className="text-xs font-bold text-foreground leading-tight">{pose.name}</p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 leading-snug">{pose.steps}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] text-muted-foreground">{pose.benefit}</span>
                      </div>
                      <span className="absolute top-2 right-2 text-[9px] text-primary font-bold bg-primary/10 px-1.5 py-0.5 rounded-md">{pose.duration}</span>
                    </div>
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
                    onClick={() => { 
                      updateWellnessEntry(todayEntry.date, { calories: calories + parseInt(w.cal) }); 
                      toast.success(`${w.name} logged! ${w.cal} burned 🔥`); 
                    }}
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
                value={journalText}
                onChange={(e) => setJournalText(e.target.value)}
                placeholder="How was your day today?..."
                className="w-full h-32 bg-muted/40 rounded-2xl p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] text-muted-foreground">{journalText.length} characters</span>
                <motion.button whileTap={{ scale: 0.95 }}
                  onClick={() => { 
                    if (journalText.trim() !== todayEntry.journalEntry) { 
                      updateWellnessEntry(todayEntry.date, { journalEntry: journalText.trim() });
                      toast.success('Journal saved! 📝'); 
                    } 
                  }}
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
                    onClick={() => {
                      const newJournalText = journalText ? `${journalText}\nSymptom: ${symptom}` : `Symptom: ${symptom}`;
                      setJournalText(newJournalText);
                      updateWellnessEntry(todayEntry.date, { journalEntry: newJournalText });
                      toast.success(`${symptom} logged`);
                    }}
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
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { waterCups: Math.max(0, waterCups - 1) })}
              className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center"><Minus className="w-6 h-6 text-primary" /></motion.button>
            <div>
              <motion.p key={waterCups} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-5xl font-bold text-foreground">{waterCups}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">of {waterGoal} cups</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { waterCups: Math.min(12, waterCups + 1) })}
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
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { sleepHours: Math.max(0, +(sleepHours - 0.5).toFixed(1)) })}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center"><Minus className="w-6 h-6 text-secondary" /></motion.button>
            <div>
              <motion.p key={sleepHours} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="text-5xl font-bold text-foreground">{sleepHours}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">hours</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { sleepHours: Math.min(14, +(sleepHours + 0.5).toFixed(1)) })}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center"><Plus className="w-6 h-6 text-secondary" /></motion.button>
          </div>
        </div>
      </TrackerModal>

      {/* Steps Modal */}
      <TrackerModal open={activeModal === 'steps'} onClose={() => setActiveModal(null)} title="Steps"
        icon={<div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Footprints className="w-5 h-5 text-primary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-6 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { steps: Math.max(0, steps - 500) })}
              className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><Minus className="w-5 h-5 text-primary" /></motion.button>
            <div>
              <motion.p key={steps} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="text-4xl font-bold text-foreground">{steps.toLocaleString()}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">of {stepsGoal.toLocaleString()}</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateWellnessEntry(todayEntry.date, { steps: steps + 500 })}
              className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"><Plus className="w-5 h-5 text-primary" /></motion.button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1000, 2000, 5000].map(val => (
              <motion.button key={val} whileTap={{ scale: 0.9 }} onClick={() => updateWellnessEntry(todayEntry.date, { steps: steps + val })}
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
              <motion.button key={val} whileTap={{ scale: 0.9 }} onClick={() => updateWellnessEntry(todayEntry.date, { calories: calories + val })}
                className="py-3 rounded-xl bg-muted/50 text-sm font-medium text-foreground">+{val} kcal</motion.button>
            ))}
          </div>
        </div>
      </TrackerModal>

      {/* Add Habit Modal */}
      <TrackerModal open={activeModal === 'addHabit'} onClose={() => { setActiveModal(null); setNewHabitName(''); }} title="New Habit"
        icon={<div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Target className="w-5 h-5 text-primary" /></div>}>
        <div className="space-y-4 my-2">
          <p className="text-sm text-muted-foreground text-center">What habit would you like to start tracking?</p>
          <input 
            type="text" 
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="e.g. Drink green tea"
            className="w-full px-4 py-3 rounded-xl bg-muted border-0 focus:ring-2 focus:ring-primary/50 text-sm outline-none"
            autoFocus
          />
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (newHabitName.trim()) {
                addUserHabit({
                  id: Date.now().toString(),
                  label: newHabitName.trim(),
                  iconName: 'target',
                  streak: 0,
                  createdAt: new Date().toISOString(),
                  isCustom: true
                });
                toast.success('Habit added! 🌟');
                setActiveModal(null);
                setNewHabitName('');
              }
            }}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold shadow-sm"
          >
            Add Habit
          </motion.button>
        </div>
      </TrackerModal>
    </div>
  );
}

