import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Droplets, Moon, Apple, Plus, Minus, X, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface TrackerModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function TrackerModal({ open, onClose, title, icon, children }: TrackerModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[200]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[201] max-w-sm mx-auto"
          >
            <Card className="p-6 rounded-3xl border-0 shadow-2xl bg-card">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  {icon}
                  <h3 className="text-lg font-bold text-foreground">{title}</h3>
                </div>
                <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                  className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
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

export function DailyTrackers() {
  const { getTodayEntry, updateWellnessEntry } = useApp();
  const todayEntry = getTodayEntry();
  
  const waterCups = todayEntry.waterCups;
  const sleepHours = todayEntry.sleepHours;
  const mealsEaten = todayEntry.mealsEaten;

  const setWaterCups = (val: number) => {
    updateWellnessEntry(todayEntry.date, { waterCups: val });
  };
  const setSleepHours = (val: number) => {
    updateWellnessEntry(todayEntry.date, { sleepHours: val });
  };
  const setMealsEaten = (val: number | ((prev: number) => number)) => {
    const newVal = typeof val === 'function' ? val(mealsEaten) : val;
    updateWellnessEntry(todayEntry.date, { mealsEaten: newVal });
  };

  const [activeModal, setActiveModal] = useState<'water' | 'sleep' | 'meals' | null>(null);

  const waterGoal = 8;
  const mealsGoal = 3;

  return (
    <>
      <div>
        <h3 className="font-bold text-foreground mb-3 text-sm">Daily Trackers</h3>
        <div className="grid grid-cols-3 gap-3">
          <motion.div whileTap={{ scale: 0.95 }} onClick={() => setActiveModal('water')}>
            <Card className="p-4 rounded-2xl border-0 shadow-sm text-center cursor-pointer hover:shadow-md transition-shadow bg-primary/10">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
                <Droplets className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">Water</p>
              <p className="text-sm font-bold text-foreground">{waterCups}/{waterGoal}</p>
              <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(waterCups / waterGoal) * 100}%` }} />
              </div>
            </Card>
          </motion.div>

          <motion.div whileTap={{ scale: 0.95 }} onClick={() => setActiveModal('sleep')}>
            <Card className="p-4 rounded-2xl border-0 shadow-sm text-center cursor-pointer hover:shadow-md transition-shadow bg-lavender/20">
              <div className="w-10 h-10 rounded-full bg-lavender/30 flex items-center justify-center mx-auto mb-2">
                <Moon className="w-5 h-5 text-secondary" />
              </div>
              <p className="text-xs text-muted-foreground">Sleep</p>
              <p className="text-sm font-bold text-foreground">{sleepHours} hrs</p>
              <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                <motion.div className="h-full bg-lavender rounded-full" animate={{ width: `${Math.min((sleepHours / 8) * 100, 100)}%` }} />
              </div>
            </Card>
          </motion.div>

          <motion.div whileTap={{ scale: 0.95 }} onClick={() => setActiveModal('meals')}>
            <Card className="p-4 rounded-2xl border-0 shadow-sm text-center cursor-pointer hover:shadow-md transition-shadow bg-mint/20">
              <div className="w-10 h-10 rounded-full bg-mint/30 flex items-center justify-center mx-auto mb-2">
                <Apple className="w-5 h-5 text-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">Meals</p>
              <p className="text-sm font-bold text-foreground">{mealsEaten}/{mealsGoal}</p>
              <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                <motion.div className="h-full bg-mint rounded-full" animate={{ width: `${(mealsEaten / mealsGoal) * 100}%` }} />
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Water Modal */}
      <TrackerModal open={activeModal === 'water'} onClose={() => setActiveModal(null)} title="Water Intake"
        icon={<div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Droplets className="w-5 h-5 text-primary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-8 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setWaterCups(Math.max(0, waterCups - 1))}
              className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Minus className="w-6 h-6 text-primary" />
            </motion.button>
            <div>
              <motion.p key={waterCups} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                className="text-5xl font-bold text-foreground">{waterCups}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">of {waterGoal} cups</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setWaterCups(Math.min(waterGoal + 4, waterCups + 1))}
              className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <Plus className="w-6 h-6 text-primary" />
            </motion.button>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {Array.from({ length: waterGoal }, (_, i) => (
              <motion.div key={i} animate={{ scale: i < waterCups ? 1 : 0.8, opacity: i < waterCups ? 1 : 0.3 }}
                className={`h-10 rounded-xl flex items-center justify-center ${i < waterCups ? 'bg-primary/30' : 'bg-muted'}`}>
                <Droplets className={`w-4 h-4 ${i < waterCups ? 'text-primary' : 'text-muted-foreground'}`} />
              </motion.div>
            ))}
          </div>
          {waterCups >= waterGoal && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 text-sm font-medium text-primary mt-2">
              <Check className="w-4 h-4" /> Goal reached! 🎉
            </motion.div>
          )}
        </div>
      </TrackerModal>

      {/* Sleep Modal */}
      <TrackerModal open={activeModal === 'sleep'} onClose={() => setActiveModal(null)} title="Sleep Tracker"
        icon={<div className="w-10 h-10 rounded-full bg-lavender/30 flex items-center justify-center"><Moon className="w-5 h-5 text-secondary" /></div>}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-8 my-6">
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSleepHours(Math.max(0, +(sleepHours - 0.5).toFixed(1)))}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center">
              <Minus className="w-6 h-6 text-secondary" />
            </motion.button>
            <div>
              <motion.p key={sleepHours} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                className="text-5xl font-bold text-foreground">{sleepHours}</motion.p>
              <p className="text-sm text-muted-foreground mt-1">hours</p>
            </div>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => setSleepHours(Math.min(14, +(sleepHours + 0.5).toFixed(1)))}
              className="w-14 h-14 rounded-full bg-lavender/20 flex items-center justify-center">
              <Plus className="w-6 h-6 text-secondary" />
            </motion.button>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Poor', range: '< 5 hrs', active: sleepHours < 5 },
              { label: 'Fair', range: '5-6 hrs', active: sleepHours >= 5 && sleepHours < 7 },
              { label: 'Good', range: '7-8 hrs', active: sleepHours >= 7 && sleepHours <= 8 },
              { label: 'Excellent', range: '8+ hrs', active: sleepHours > 8 },
            ].map(item => (
              <div key={item.label} className={`flex items-center justify-between p-3 rounded-xl transition-colors ${item.active ? 'bg-lavender/20' : 'bg-muted/50'}`}>
                <span className={`text-sm font-medium ${item.active ? 'text-secondary' : 'text-muted-foreground'}`}>{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.range}</span>
              </div>
            ))}
          </div>
        </div>
      </TrackerModal>

      {/* Meals Modal */}
      <TrackerModal open={activeModal === 'meals'} onClose={() => setActiveModal(null)} title="Meal Tracker"
        icon={<div className="w-10 h-10 rounded-full bg-mint/30 flex items-center justify-center"><Apple className="w-5 h-5 text-foreground" /></div>}>
        <div className="space-y-3">
          {['Breakfast', 'Lunch', 'Dinner'].map((meal, i) => (
            <motion.button key={meal} whileTap={{ scale: 0.97 }}
              onClick={() => setMealsEaten(prev => i < prev ? prev - 1 : prev + 1)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${i < mealsEaten ? 'bg-mint/25 shadow-sm' : 'bg-muted/50'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${i < mealsEaten ? 'bg-mint/40' : 'bg-muted'}`}>
                  {i < mealsEaten ? <Check className="w-5 h-5 text-foreground" /> : <Plus className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div className="text-left">
                  <p className={`font-medium ${i < mealsEaten ? 'text-foreground' : 'text-muted-foreground'}`}>{meal}</p>
                  <p className="text-xs text-muted-foreground">{i === 0 ? '7-9 AM' : i === 1 ? '12-2 PM' : '7-9 PM'}</p>
                </div>
              </div>
              {i < mealsEaten && <span className="text-xs font-medium text-primary">✓ Done</span>}
            </motion.button>
          ))}
          {mealsEaten >= mealsGoal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center text-sm font-medium text-primary mt-2">
              All meals logged! Great job 🌟
            </motion.div>
          )}
        </div>
      </TrackerModal>
    </>
  );
}
