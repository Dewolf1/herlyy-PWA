import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, ChevronLeft, ChevronRight, X, Check, Calendar, Heart, TrendingUp, Droplets } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const moodEmojis = [
  { emoji: '😊', label: 'Happy' }, { emoji: '😢', label: 'Sad' }, { emoji: '😰', label: 'Anxious' },
  { emoji: '😴', label: 'Tired' }, { emoji: '😡', label: 'Angry' }, { emoji: '🤗', label: 'Calm' },
];

const symptomOptions = ['Cramps', 'Bloating', 'Headache', 'Fatigue', 'Acne', 'Breast tenderness', 'Back pain', 'Cravings'];

export function CycleTrackerScreen() {
  const { cycleEntries, addCycleEntry, getCycleEntry, getStats, getSymptomEntries, addSymptomEntry } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState('');
  const [weight, setWeight] = useState('');
  const [isPeriod, setIsPeriod] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [cramps, setCramps] = useState(0);
  const [cravings, setCravings] = useState(false);
  const [sleepHours, setSleepHours] = useState(8);
  const [stressLevel, setStressLevel] = useState(0);
  const [acne, setAcne] = useState(false);
  const [energyLevel, setEnergyLevel] = useState(0);
  const [notes, setNotes] = useState('');
  const [open, setOpen] = useState(false);
  const stats = getStats();

  const monthDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [currentMonth]);

  const handleDateClick = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    const entry = getCycleEntry(dateStr);
    const symptomEntry = getSymptomEntries().find(e => e.date === dateStr);

    if (entry) {
      setSelectedMood(entry.mood || '');
      setWeight(entry.weight?.toString() || '');
      setIsPeriod(entry.isPeriod);
      setSelectedSymptoms(entry.symptoms || []);
      setNotes(entry.notes || '');
    } else {
      setSelectedMood(''); setWeight(''); setIsPeriod(false); setSelectedSymptoms([]); setNotes('');
    }

    if (symptomEntry) {
      setCramps(symptomEntry.cramps || 0);
      setCravings(symptomEntry.cravings || false);
      setSleepHours(symptomEntry.sleepHours || 8);
      setStressLevel(symptomEntry.stressLevel || 0);
      setAcne(symptomEntry.acne || false);
      setEnergyLevel(symptomEntry.energyLevel || 0);
    } else {
      setCramps(0); setCravings(false); setSleepHours(8); setStressLevel(0); setAcne(false); setEnergyLevel(0);
    }
    setOpen(true);
  };

  const handleSave = () => {
    if (!selectedDate) return;
    addCycleEntry({
      date: selectedDate, isPeriod,
      mood: selectedMood || undefined,
      weight: weight ? parseFloat(weight) : undefined,
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : undefined,
      notes: notes || undefined,
    });

    const dateObj = new Date(selectedDate);
    const prevPeriods = cycleEntries.filter(e => e.isPeriod && new Date(e.date) <= dateObj).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const cycleDay = prevPeriods.length > 0 ? Math.floor((dateObj.getTime() - new Date(prevPeriods[0].date).getTime()) / (1000 * 60 * 60 * 24)) + 1 : 1;

    addSymptomEntry({
      id: selectedDate,
      date: selectedDate,
      cycleDay,
      mood: selectedMood || undefined,
      cramps,
      cravings,
      sleepHours,
      stressLevel,
      acne,
      energyLevel,
    });

    toast.success('Entry saved! 🌸');
    setOpen(false);
  };

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const getDayStatus = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = getCycleEntry(dateStr);
    return { hasPeriod: entry?.isPeriod || false, hasMood: !!entry?.mood, hasSymptoms: (entry?.symptoms?.length || 0) > 0 };
  };

  const nextPeriod = useMemo(() => {
    const lastPeriodEntry = cycleEntries.find(e => e.isPeriod);
    if (lastPeriodEntry && stats.avgCycleLength) {
      const lastDate = new Date(lastPeriodEntry.date);
      const nextDate = new Date(lastDate);
      nextDate.setDate(nextDate.getDate() + stats.avgCycleLength);
      const daysUntil = Math.floor((nextDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      const daysAgo = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      const phase = daysAgo <= 5 ? 'Period' : daysAgo <= 13 ? 'Follicular' : daysAgo <= 16 ? 'Ovulation' : 'Luteal';
      return { date: nextDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), daysUntil, phase, cycleDay: daysAgo + 1 };
    }
    return null;
  }, [cycleEntries, stats.avgCycleLength]);

  const periodDaysThisMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    return cycleEntries.filter(e => {
      const d = new Date(e.date);
      return e.isPeriod && d.getFullYear() === year && d.getMonth() === month;
    }).length;
  }, [cycleEntries, currentMonth]);

  return (
    <div className="pb-32 min-h-screen bg-background">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground">Cycle Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </motion.div>
      </div>

      <div className="px-6 space-y-5">
        {/* Phase Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-5 rounded-3xl border-0 shadow-md bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-foreground/10 rounded-full -translate-y-12 translate-x-12" />
            <div className="relative z-10">
              {nextPeriod ? (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium opacity-80">{nextPeriod.phase} Phase · Day {nextPeriod.cycleDay}</p>
                      <h3 className="text-2xl font-bold mt-0.5">{nextPeriod.daysUntil > 0 ? `${nextPeriod.daysUntil} days` : 'Due today'}</h3>
                    </div>
                    <div className="w-14 h-14 rounded-full bg-secondary-foreground/15 flex items-center justify-center text-2xl">
                      {nextPeriod.phase === 'Period' ? '🩸' : nextPeriod.phase === 'Ovulation' ? '🥚' : '🌙'}
                    </div>
                  </div>
                  <p className="text-xs opacity-80">Next period: ~{nextPeriod.date}</p>
                  <div className="w-full h-2 bg-secondary-foreground/20 rounded-full overflow-hidden mt-3">
                    <motion.div className="h-full bg-secondary-foreground/50 rounded-full"
                      animate={{ width: `${Math.min((nextPeriod.cycleDay / stats.avgCycleLength) * 100, 100)}%` }} />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8 opacity-80" />
                  <div>
                    <h3 className="text-lg font-bold">Start Tracking</h3>
                    <p className="text-xs opacity-80">Tap a date below to log your period</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Month Navigation */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            className="w-10 h-10 rounded-xl bg-card shadow-sm flex items-center justify-center">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </motion.button>
          <h3 className="text-sm font-bold text-foreground">
            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            className="w-10 h-10 rounded-xl bg-card shadow-sm flex items-center justify-center">
            <ChevronRight className="w-5 h-5 text-foreground" />
          </motion.button>
        </motion.div>

        {/* Calendar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-5 rounded-3xl border-0 shadow-sm">
            <div className="grid grid-cols-7 gap-1 mb-3">
              {daysOfWeek.map(day => (
                <div key={day} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthDays.map((day, index) => {
                if (day === null) return <div key={`empty-${index}`} className="aspect-square" />;
                const status = getDayStatus(day);
                const isToday = new Date().toDateString() === new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day).toDateString();
                return (
                  <motion.button key={day} whileTap={{ scale: 0.85 }} onClick={() => handleDateClick(day)}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all
                      ${status.hasPeriod ? 'bg-primary/25 shadow-sm' : ''}
                      ${isToday && !status.hasPeriod ? 'bg-accent/15 ring-2 ring-accent' : ''}
                      ${!status.hasPeriod && !isToday ? 'hover:bg-muted/50' : ''}`}>
                    <span className={`text-xs font-medium ${status.hasPeriod ? 'text-primary' : isToday ? 'text-accent' : 'text-foreground'}`}>{day}</span>
                    <div className="flex gap-0.5 mt-0.5">
                      {status.hasPeriod && <div className="w-1 h-1 rounded-full bg-primary" />}
                      {status.hasMood && <div className="w-1 h-1 rounded-full bg-secondary" />}
                      {status.hasSymptoms && <div className="w-1 h-1 rounded-full bg-accent" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <div className="flex gap-4 mt-4 pt-3 border-t border-border">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /><span className="text-[10px] text-muted-foreground">Period</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-secondary" /><span className="text-[10px] text-muted-foreground">Mood</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-accent" /><span className="text-[10px] text-muted-foreground">Symptoms</span></div>
            </div>
          </Card>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="grid grid-cols-3 gap-3">
            <Card className="p-3 rounded-2xl border-0 shadow-sm text-center">
              <TrendingUp className="w-4 h-4 text-primary mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{stats.avgCycleLength}</p>
              <p className="text-[9px] text-muted-foreground">Avg Cycle</p>
            </Card>
            <Card className="p-3 rounded-2xl border-0 shadow-sm text-center">
              <Calendar className="w-4 h-4 text-secondary mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{periodDaysThisMonth}</p>
              <p className="text-[9px] text-muted-foreground">Period Days</p>
            </Card>
            <Card className="p-3 rounded-2xl border-0 shadow-sm text-center">
              <Heart className="w-4 h-4 text-accent mx-auto mb-1" />
              <p className="text-lg font-bold text-foreground">{cycleEntries.length}</p>
              <p className="text-[9px] text-muted-foreground">Total Logs</p>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* FAB */}
      <motion.button whileTap={{ scale: 0.9 }}
        onClick={() => {
          const today = new Date().toISOString().split('T')[0];
          setSelectedDate(today);
          const entry = getCycleEntry(today);
          const symptomEntry = getSymptomEntries().find(e => e.date === today);

          if (entry) { setSelectedMood(entry.mood || ''); setWeight(entry.weight?.toString() || ''); setIsPeriod(entry.isPeriod); setSelectedSymptoms(entry.symptoms || []); setNotes(entry.notes || ''); }
          else { setSelectedMood(''); setWeight(''); setIsPeriod(false); setSelectedSymptoms([]); setNotes(''); }

          if (symptomEntry) {
            setCramps(symptomEntry.cramps || 0); setCravings(symptomEntry.cravings || false); setSleepHours(symptomEntry.sleepHours || 8);
            setStressLevel(symptomEntry.stressLevel || 0); setAcne(symptomEntry.acne || false); setEnergyLevel(symptomEntry.energyLevel || 0);
          } else {
            setCramps(0); setCravings(false); setSleepHours(8); setStressLevel(0); setAcne(false); setEnergyLevel(0);
          }
          setOpen(true);
        }}
        className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent shadow-lg flex items-center justify-center text-primary-foreground z-50"
        style={{ boxShadow: '0 6px 20px hsl(var(--primary) / 0.4)' }}>
        <Plus className="w-6 h-6" />
      </motion.button>

      {/* Entry Modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed inset-x-0 bottom-0 z-[201] max-w-md mx-auto">
              <div className="bg-card rounded-t-[2.5rem] p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-2xl max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Log Entry</h3>
                    <p className="text-xs text-muted-foreground">
                      {selectedDate && new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setOpen(false)}
                    className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                </div>

                <div className="space-y-5">
                  {/* Period Toggle */}
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => setIsPeriod(!isPeriod)}
                    className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all
                      ${isPeriod ? 'bg-primary/15 ring-2 ring-primary/30' : 'bg-muted/50'}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{isPeriod ? '🩸' : '⚪'}</span>
                      <span className={`font-medium text-sm ${isPeriod ? 'text-primary' : 'text-muted-foreground'}`}>
                        {isPeriod ? 'Period Day' : 'Mark as Period Day'}
                      </span>
                    </div>
                    <div className={`w-11 h-6 rounded-full transition-colors relative ${isPeriod ? 'bg-primary' : 'bg-muted'}`}>
                      <motion.div animate={{ x: isPeriod ? 20 : 0 }}
                        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-card shadow-sm" />
                    </div>
                  </motion.button>

                  {/* Mood */}
                  <div>
                    <Label className="text-sm font-bold text-foreground mb-3 block">How are you feeling?</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {moodEmojis.map(mood => (
                        <motion.button key={mood.label} whileTap={{ scale: 0.9 }}
                          onClick={() => setSelectedMood(selectedMood === mood.label ? '' : mood.label)}
                          className={`p-3 rounded-2xl text-center transition-all
                            ${selectedMood === mood.label ? 'bg-primary/15 ring-2 ring-primary/30 shadow-sm' : 'bg-muted/40'}`}>
                          <span className="text-2xl block">{mood.emoji}</span>
                          <span className="text-[10px] font-medium text-foreground mt-1 block">{mood.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Symptoms */}
                  <div>
                    <Label className="text-sm font-bold text-foreground mb-3 block">General Symptoms</Label>
                    <div className="flex flex-wrap gap-2">
                      {symptomOptions.map(s => (
                        <motion.button key={s} whileTap={{ scale: 0.9 }}
                          onClick={() => toggleSymptom(s)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                            ${selectedSymptoms.includes(s) ? 'bg-accent/20 text-accent ring-1 ring-accent/30' : 'bg-muted/50 text-muted-foreground'}`}>
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Detailed Symptoms */}
                  <div className="space-y-4 pt-4 border-t border-border">
                    <Label className="text-sm font-bold text-foreground">Detailed Logging</Label>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {/* Cramps */}
                      <div className="bg-muted/30 p-3 rounded-2xl">
                        <Label className="text-xs font-semibold mb-2 block">Cramps (1-5)</Label>
                        <input type="range" min="0" max="5" value={cramps} onChange={e => setCramps(parseInt(e.target.value))} className="w-full accent-primary" />
                        <div className="text-[10px] text-muted-foreground text-center mt-1">{cramps === 0 ? 'None' : cramps}</div>
                      </div>
                      
                      {/* Stress Level */}
                      <div className="bg-muted/30 p-3 rounded-2xl">
                        <Label className="text-xs font-semibold mb-2 block">Stress (1-5)</Label>
                        <input type="range" min="0" max="5" value={stressLevel} onChange={e => setStressLevel(parseInt(e.target.value))} className="w-full accent-primary" />
                        <div className="text-[10px] text-muted-foreground text-center mt-1">{stressLevel === 0 ? 'None' : stressLevel}</div>
                      </div>
                      
                      {/* Energy Level */}
                      <div className="bg-muted/30 p-3 rounded-2xl">
                        <Label className="text-xs font-semibold mb-2 block">Energy (1-5)</Label>
                        <input type="range" min="0" max="5" value={energyLevel} onChange={e => setEnergyLevel(parseInt(e.target.value))} className="w-full accent-primary" />
                        <div className="text-[10px] text-muted-foreground text-center mt-1">{energyLevel === 0 ? 'None' : energyLevel}</div>
                      </div>

                      {/* Sleep */}
                      <div className="bg-muted/30 p-3 rounded-2xl flex flex-col justify-center">
                        <Label className="text-xs font-semibold mb-2 block">Sleep (hrs)</Label>
                        <Input type="number" min="0" max="24" value={sleepHours === 0 ? '' : sleepHours} onChange={e => setSleepHours(parseInt(e.target.value) || 0)} className="h-8 text-center bg-background" />
                      </div>
                    </div>

                    {/* Toggles */}
                    <div className="flex gap-3">
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => setCravings(!cravings)}
                        className={`flex-1 p-3 rounded-xl text-xs font-medium transition-colors ${cravings ? 'bg-accent/20 text-accent ring-1 ring-accent' : 'bg-muted/50 text-muted-foreground'}`}>
                        🍩 Cravings
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => setAcne(!acne)}
                        className={`flex-1 p-3 rounded-xl text-xs font-medium transition-colors ${acne ? 'bg-primary/20 text-primary ring-1 ring-primary' : 'bg-muted/50 text-muted-foreground'}`}>
                        🦠 Acne
                      </motion.button>
                    </div>
                  </div>

                  {/* Weight */}
                  <div>
                    <Label className="text-sm font-bold text-foreground mb-2 block">Weight (kg)</Label>
                    <Input type="number" placeholder="e.g. 58.5" value={weight} onChange={(e) => setWeight(e.target.value)}
                      className="rounded-2xl border-border h-11 bg-muted/30" />
                  </div>

                  {/* Notes */}
                  <div>
                    <Label className="text-sm font-bold text-foreground mb-2 block">Notes</Label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How's your day going?..."
                      className="w-full h-20 bg-muted/30 rounded-2xl p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none outline-none focus:ring-2 focus:ring-primary/30 border border-border" />
                  </div>

                  {/* Save */}
                  <Button onClick={handleSave}
                    className="w-full rounded-2xl h-12 bg-gradient-to-r from-primary to-accent text-primary-foreground font-medium shadow-md">
                    <Check className="w-4 h-4 mr-2" /> Save Entry
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
