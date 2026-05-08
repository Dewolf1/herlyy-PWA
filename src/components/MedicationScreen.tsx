import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Pill, Plus, Clock, Check, X, Bell, Calendar,
  ChevronRight, Trash2, Edit2, AlertCircle
} from 'lucide-react';
import { TopBar } from './TopBar';
import { toast } from 'sonner';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  time: string[];
  notes?: string;
  color: string;
  takenToday: boolean[];
  streak: number;
  startDate: string;
}

const colorOptions = [
  'bg-primary/20 text-primary',
  'bg-secondary/20 text-secondary',
  'bg-accent/20 text-accent',
  'bg-mint/30 text-foreground',
  'bg-lavender/20 text-secondary',
];

export function MedicationScreen() {
  const [medications, setMedications] = useState<Medication[]>([
    {
      id: '1', name: 'Metformin', dosage: '500mg', frequency: 'Twice daily',
      time: ['8:00 AM', '8:00 PM'], color: colorOptions[0],
      takenToday: [true, false], streak: 14, startDate: '2024-10-01',
      notes: 'Take with food'
    },
    {
      id: '2', name: 'Inositol', dosage: '2g', frequency: 'Once daily',
      time: ['9:00 AM'], color: colorOptions[1],
      takenToday: [false], streak: 7, startDate: '2024-11-01',
    },
    {
      id: '3', name: 'Vitamin D3', dosage: '60,000 IU', frequency: 'Weekly',
      time: ['10:00 AM'], color: colorOptions[2],
      takenToday: [true], streak: 4, startDate: '2024-09-15',
      notes: 'Every Sunday'
    },
  ]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: 'Once daily', time: '8:00 AM', notes: '' });

  const totalDoses = medications.reduce((sum, m) => sum + m.takenToday.length, 0);
  const takenDoses = medications.reduce((sum, m) => sum + m.takenToday.filter(Boolean).length, 0);
  const adherencePercent = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0;

  const toggleDose = (medId: string, doseIndex: number) => {
    setMedications(prev => prev.map(m => {
      if (m.id !== medId) return m;
      const newTaken = [...m.takenToday];
      newTaken[doseIndex] = !newTaken[doseIndex];
      const newStreak = newTaken[doseIndex] ? m.streak + 1 : Math.max(0, m.streak - 1);
      return { ...m, takenToday: newTaken, streak: newStreak };
    }));
    toast.success('Dose logged! 💊');
  };

  const deleteMed = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
    toast('Medication removed');
  };

  const addMedication = () => {
    if (!newMed.name || !newMed.dosage) {
      toast.error('Please fill in name and dosage');
      return;
    }
    const med: Medication = {
      id: Date.now().toString(),
      name: newMed.name,
      dosage: newMed.dosage,
      frequency: newMed.frequency,
      time: [newMed.time],
      notes: newMed.notes || undefined,
      color: colorOptions[medications.length % colorOptions.length],
      takenToday: [false],
      streak: 0,
      startDate: new Date().toISOString().split('T')[0],
    };
    setMedications(prev => [...prev, med]);
    setNewMed({ name: '', dosage: '', frequency: 'Once daily', time: '8:00 AM', notes: '' });
    setShowAddModal(false);
    toast.success('Medication added! 💊');
  };

  return (
    <div className="pb-24 min-h-screen bg-background">
      <TopBar title="Medications" subtitle="Track your daily medications" />

      <div className="px-6 space-y-5">
        {/* Adherence Overview */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-5 rounded-3xl border-0 shadow-md bg-gradient-to-br from-primary/15 to-secondary/10 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full -translate-y-10 translate-x-10" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Today's Adherence</p>
                  <h3 className="text-3xl font-bold text-foreground mt-0.5">{adherencePercent}%</h3>
                </div>
                <div className="w-16 h-16 relative">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-muted" />
                    <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-primary"
                      strokeDasharray="97.4" strokeDashoffset={97.4 * (1 - adherencePercent / 100)} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-foreground">
                    {takenDoses}/{totalDoses}
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{takenDoses} of {totalDoses} doses taken</p>
            </div>
          </Card>
        </motion.div>

        {/* Upcoming Doses */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Today's Schedule
            </h3>
            <span className="text-xs text-muted-foreground">{takenDoses}/{totalDoses} done</span>
          </div>

          <div className="space-y-3">
            {medications.map((med, mi) => (
              <motion.div key={med.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + mi * 0.05 }}>
                <Card className="p-4 rounded-2xl border-0 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl ${med.color} flex items-center justify-center`}>
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-foreground">{med.name}</h4>
                        <p className="text-xs text-muted-foreground">{med.dosage} · {med.frequency}</p>
                        {med.notes && <p className="text-[10px] text-muted-foreground mt-0.5 italic">{med.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-primary font-semibold bg-primary/10 px-2 py-0.5 rounded-full">
                        🔥 {med.streak} days
                      </span>
                      <motion.button whileTap={{ scale: 0.8 }} onClick={() => deleteMed(med.id)}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {med.time.map((t, ti) => (
                      <motion.button key={ti} whileTap={{ scale: 0.92 }}
                        onClick={() => toggleDose(med.id, ti)}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all
                          ${med.takenToday[ti]
                            ? 'bg-primary/15 text-primary shadow-sm'
                            : 'bg-muted/50 text-muted-foreground hover:bg-muted/80'
                          }`}>
                        {med.takenToday[ti] ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {t}
                      </motion.button>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Add Medication Button */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Button onClick={() => setShowAddModal(true)}
            className="w-full rounded-2xl bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90 h-12">
            <Plus className="w-4 h-4 mr-2" /> Add Medication
          </Button>
        </motion.div>

        {/* Weekly Adherence */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="p-4 rounded-2xl border-0 shadow-sm">
            <h4 className="text-sm font-bold text-foreground mb-3">Weekly Adherence</h4>
            <div className="flex justify-between">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                const today = new Date().getDay();
                const adjustedDay = today === 0 ? 6 : today - 1;
                const isPast = i < adjustedDay;
                const isToday = i === adjustedDay;
                const adherence = isPast ? (Math.random() > 0.2 ? 'full' : 'partial') : isToday ? (adherencePercent === 100 ? 'full' : adherencePercent > 0 ? 'partial' : 'none') : 'none';
                return (
                  <div key={day} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium">{day}</span>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                      ${adherence === 'full' ? 'bg-primary/20 text-primary' :
                        adherence === 'partial' ? 'bg-accent/20 text-accent' :
                        isToday ? 'bg-muted ring-2 ring-primary/30 text-foreground' : 'bg-muted/50 text-muted-foreground'}`}>
                      {adherence === 'full' ? '✓' : adherence === 'partial' ? '~' : '·'}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>

        {/* Reminder Tip */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-4 rounded-2xl border-0 shadow-sm bg-accent/10">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-foreground">Set Reminders</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Enable notifications in Settings to get medicine reminders at scheduled times
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Add Medication Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={() => setShowAddModal(false)} />
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
              className="fixed inset-x-0 bottom-0 z-[201] max-w-md mx-auto">
              <Card className="rounded-t-3xl border-0 shadow-2xl p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] bg-card">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold text-foreground">Add Medication</h3>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowAddModal(false)}
                    className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Medication Name</label>
                    <input value={newMed.name} onChange={e => setNewMed(p => ({ ...p, name: e.target.value }))}
                      placeholder="e.g., Metformin" className="w-full px-4 py-3 rounded-xl bg-muted/50 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-foreground mb-1.5 block">Dosage</label>
                      <input value={newMed.dosage} onChange={e => setNewMed(p => ({ ...p, dosage: e.target.value }))}
                        placeholder="e.g., 500mg" className="w-full px-4 py-3 rounded-xl bg-muted/50 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-foreground mb-1.5 block">Time</label>
                      <input value={newMed.time} onChange={e => setNewMed(p => ({ ...p, time: e.target.value }))}
                        placeholder="e.g., 8:00 AM" className="w-full px-4 py-3 rounded-xl bg-muted/50 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Frequency</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Once daily', 'Twice daily', 'Weekly'].map(f => (
                        <motion.button key={f} whileTap={{ scale: 0.95 }}
                          onClick={() => setNewMed(p => ({ ...p, frequency: f }))}
                          className={`py-2.5 rounded-xl text-xs font-medium transition-all
                            ${newMed.frequency === f ? 'bg-primary/15 text-primary shadow-sm' : 'bg-muted/50 text-muted-foreground'}`}>
                          {f}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Notes (optional)</label>
                    <input value={newMed.notes} onChange={e => setNewMed(p => ({ ...p, notes: e.target.value }))}
                      placeholder="e.g., Take with food" className="w-full px-4 py-3 rounded-xl bg-muted/50 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                  <Button onClick={addMedication}
                    className="w-full rounded-2xl bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90 h-12 mt-2">
                    <Plus className="w-4 h-4 mr-2" /> Add Medication
                  </Button>
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
