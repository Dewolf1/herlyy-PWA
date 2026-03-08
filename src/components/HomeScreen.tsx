import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import {
  Sparkles, Bell, Calendar, Heart, TrendingUp, Activity,
  Sun, Apple, Dumbbell, Brain, ChevronRight, Zap
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { TopBar } from './TopBar';
import { MotivationalNudge } from './MotivationalNudge';
import { DailyTrackers } from './DailyTrackers';
import { StreakTracker } from './StreakTracker';
import { HealthScoreWidget } from './HealthScoreWidget';
import { initializeWellnessReminders } from '../utils/wellnessReminders';
import { toast } from 'sonner';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { user, cycleEntries, weightEntries, getStats, getLatestAssessment, settings } = useApp();
  const stats = getStats();
  const latestAssessment = getLatestAssessment();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    if (cycleEntries.length === 0 && weightEntries.length === 0) {
      const hasShownWelcome = localStorage.getItem('sakhi_welcome_shown');
      if (!hasShownWelcome) {
        setTimeout(() => {
          toast.success('Welcome to Sakhi! Start by tracking your cycle or weight 🌸');
          localStorage.setItem('sakhi_welcome_shown', 'true');
        }, 1000);
      }
    }
  }, [cycleEntries.length, weightEntries.length]);

  useEffect(() => {
    if (settings.notifications && settings.wellnessReminders) {
      const cleanup = initializeWellnessReminders(settings.wellnessReminders, (reminder) => {
        toast(reminder.message, { icon: reminder.icon, duration: 5000 });
      });
      return cleanup;
    }
  }, [settings.notifications, settings.wellnessReminders]);

  const lastPeriod = useMemo(() => {
    const periodEntry = cycleEntries.find(e => e.isPeriod);
    if (periodEntry) {
      const date = new Date(periodEntry.date);
      const now = new Date();
      const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      return { daysAgo: diff, date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) };
    }
    return null;
  }, [cycleEntries]);

  const todayMood = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const entry = cycleEntries.find(e => e.date === today);
    return entry?.mood || 'Not logged';
  }, [cycleEntries]);

  const nextPeriod = useMemo(() => {
    if (lastPeriod && stats.avgCycleLength) {
      const lastDate = new Date(lastPeriod.date);
      const nextDate = new Date(lastDate);
      nextDate.setDate(nextDate.getDate() + stats.avgCycleLength);
      const daysUntil = Math.floor((nextDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return { date: nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), daysUntil };
    }
    return null;
  }, [lastPeriod, stats.avgCycleLength]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="pb-32 bg-gradient-to-br from-[hsl(var(--background))] via-[hsl(var(--muted))] to-[hsl(var(--background))] min-h-screen">
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            whileTap={{ scale: 0.98 }} onClick={() => setShowProfileModal(true)}
            className="cursor-pointer flex items-center gap-3"
          >
            <motion.div whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-xl font-bold shadow-lg">
              {user?.name?.charAt(0) || '👤'}
            </motion.div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{greeting()}</p>
              <h1 className="text-2xl font-bold text-foreground mt-0.5 flex items-center gap-2">
                {user?.name || 'Namaste'} 🌸
              </h1>
            </div>
          </motion.div>
          <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.9 }} onClick={() => setShowNotifications(!showNotifications)}
            className="w-12 h-12 rounded-2xl bg-card/90 backdrop-blur-xl shadow-lg flex items-center justify-center transition-all hover:shadow-xl relative group">
            <Bell className="w-5 h-5 text-foreground group-hover:text-primary transition-colors" />
            {settings.notifications && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 right-2 w-2.5 h-2.5 bg-primary rounded-full" />
            )}
          </motion.button>
        </div>
        {settings.motivationalNudges && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <MotivationalNudge />
          </motion.div>
        )}
      </div>

      {showNotifications && (
        <motion.div initial={{ opacity: 0, y: -10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          className="fixed top-24 right-6 w-80 max-w-[calc(100vw-3rem)] bg-card/95 backdrop-blur-xl border border-border rounded-3xl shadow-2xl z-50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-foreground">Notifications</h3>
            <button onClick={() => setShowNotifications(false)} className="text-muted-foreground hover:text-foreground transition-colors">✕</button>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-primary/10 rounded-2xl"><p className="text-sm font-medium text-foreground">🎉 New AI tip available!</p><p className="text-xs text-muted-foreground mt-1">2 minutes ago</p></div>
            <div className="p-4 bg-accent/20 rounded-2xl"><p className="text-sm font-medium text-foreground">📅 Period expected in 3 days</p><p className="text-xs text-muted-foreground mt-1">Today</p></div>
            <div className="p-4 bg-muted/50 rounded-2xl"><p className="text-sm font-medium text-foreground">💪 Time for your workout!</p><p className="text-xs text-muted-foreground mt-1">1 hour ago</p></div>
          </div>
        </motion.div>
      )}

      <div className="px-6 space-y-5">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}><StreakTracker /></motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}><HealthScoreWidget /></motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.41 }}><DailyTrackers /></motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, type: "spring" }}
          whileHover={{ scale: 1.02 }} className="cursor-pointer" onClick={() => onNavigate('tracker')}>
          <Card className="p-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-foreground/10 rounded-full -translate-y-16 translate-x-16" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-foreground/10 rounded-full translate-y-12 -translate-x-12" />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-foreground/20 backdrop-blur-xl flex items-center justify-center"><Calendar className="w-6 h-6" /></div>
                  <div>
                    <p className="text-sm font-medium opacity-90">Your Cycle</p>
                    <h3 className="text-2xl font-bold mt-1">{nextPeriod ? `${nextPeriod.daysUntil} days` : 'Track now'}</h3>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 opacity-75" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm opacity-90">{nextPeriod ? `Next period: ${nextPeriod.date}` : 'Start tracking your cycle'}</p>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center"><Sparkles className="w-4 h-4" /></motion.div>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05, rotate: 1 }} className="cursor-pointer" onClick={() => onNavigate('assessment')}>
            <Card className="p-5 bg-card border-0 shadow-lg h-full">
              <div className="flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mb-3"><Heart className="w-6 h-6 text-primary" /></div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Risk Score</p>
                <h3 className="text-xl font-bold text-foreground mb-1">{latestAssessment ? latestAssessment.riskLevel.charAt(0).toUpperCase() + latestAssessment.riskLevel.slice(1) : 'Not Assessed'}</h3>
                <p className="text-xs text-muted-foreground mt-auto">{latestAssessment ? `${Math.round(latestAssessment.percentage)}% risk` : 'Take assessment'}</p>
              </div>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.05, rotate: -1 }} className="cursor-pointer" onClick={() => onNavigate('tracker')}>
            <Card className="p-5 bg-card border-0 shadow-lg h-full">
              <div className="flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center mb-3"><Activity className="w-6 h-6 text-secondary" /></div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Cycle Length</p>
                <h3 className="text-xl font-bold text-foreground mb-1">{stats.avgCycleLength || '—'} days</h3>
                <p className="text-xs text-muted-foreground mt-auto">Average cycle</p>
              </div>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}
            whileHover={{ scale: 1.05, rotate: 1 }} className="cursor-pointer" onClick={() => onNavigate('weight')}>
            <Card className="p-5 bg-card border-0 shadow-lg h-full">
              <div className="flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center mb-3"><TrendingUp className="w-6 h-6 text-accent-foreground" /></div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Weight</p>
                <h3 className="text-xl font-bold text-foreground mb-1">{stats.currentWeight || '—'} kg</h3>
                <p className="text-xs text-muted-foreground mt-auto">Track weight</p>
              </div>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }}
            whileHover={{ scale: 1.05, rotate: -1 }} className="cursor-pointer" onClick={() => onNavigate('tracker')}>
            <Card className="p-5 bg-card border-0 shadow-lg h-full">
              <div className="flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-accent/30 flex items-center justify-center mb-3"><Sun className="w-6 h-6 text-accent-foreground" /></div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Today's Mood</p>
                <h3 className="text-xl font-bold text-foreground mb-1">{todayMood === 'Not logged' ? '😊' : todayMood}</h3>
                <p className="text-xs text-muted-foreground mt-auto">{todayMood === 'Not logged' ? 'Log your mood' : 'Feeling good'}</p>
              </div>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          whileHover={{ scale: 1.02 }} className="cursor-pointer" onClick={() => onNavigate('ai')}>
          <Card className="p-6 bg-gradient-to-br from-secondary to-secondary/80 border-0 shadow-lg overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-foreground/10 rounded-full -translate-y-12 translate-x-12" />
            <div className="relative z-10 flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-secondary-foreground/20 backdrop-blur-xl flex items-center justify-center flex-shrink-0">
                <Brain className="w-7 h-7 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-secondary-foreground">AI Health Assistant</h3>
                  <ChevronRight className="w-5 h-5 text-secondary-foreground/80" />
                </div>
                <p className="text-sm text-secondary-foreground/90 leading-relaxed">Get personalized health insights and recommendations powered by AI</p>
                <div className="flex items-center gap-2 mt-3">
                  <Sparkles className="w-4 h-4 text-secondary-foreground" />
                  <span className="text-xs font-medium text-secondary-foreground">Available 24/7</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>
          <h3 className="font-bold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: Calendar, label: 'Track', screen: 'tracker', colors: 'from-primary/10 to-secondary/10', iconColor: 'text-primary' },
              { icon: Apple, label: 'Diet', screen: 'plans', colors: 'from-secondary/20 to-secondary/10', iconColor: 'text-secondary' },
              { icon: Dumbbell, label: 'Exercise', screen: 'plans', colors: 'from-secondary/20 to-secondary/10', iconColor: 'text-secondary' },
              { icon: TrendingUp, label: 'Reports', screen: 'reports', colors: 'from-accent/20 to-accent/10', iconColor: 'text-accent-foreground' },
            ].map((action) => (
              <motion.button key={action.label} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={() => onNavigate(action.screen)}
                className="flex flex-col items-center gap-2 p-4 bg-card rounded-2xl shadow-md">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.colors} flex items-center justify-center`}>
                  <action.icon className={`w-6 h-6 ${action.iconColor}`} />
                </div>
                <span className="text-xs font-medium text-foreground text-center">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {showProfileModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]" onClick={() => setShowProfileModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="fixed inset-x-0 bottom-0 z-[100] max-w-md mx-auto">
              <div className="bg-card/95 backdrop-blur-xl rounded-t-[2.5rem] p-6 shadow-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-foreground">My Profile</h2>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowProfileModal(false)}
                    className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center">✕</motion.button>
                </div>
                <div className="flex items-center gap-4 p-5 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl mb-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-lg">
                    {user?.name?.charAt(0) || '👤'}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-foreground mb-1">{user?.name || 'User'}</h3>
                    <p className="text-sm text-muted-foreground">{user?.email || 'user@sakhi.com'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <Card className="p-4 bg-primary/10 border-0 text-center"><Calendar className="w-5 h-5 text-primary mx-auto mb-2" /><p className="text-2xl font-bold text-foreground">{cycleEntries.length}</p><p className="text-xs text-muted-foreground">Days Tracked</p></Card>
                  <Card className="p-4 bg-secondary/20 border-0 text-center"><TrendingUp className="w-5 h-5 text-secondary mx-auto mb-2" /><p className="text-2xl font-bold text-foreground">{weightEntries.length}</p><p className="text-xs text-muted-foreground">Weight Logs</p></Card>
                  <Card className="p-4 bg-primary/20 border-0 text-center"><Heart className="w-5 h-5 text-primary mx-auto mb-2" /><p className="text-2xl font-bold text-foreground">{stats.avgCycleLength || 0}</p><p className="text-xs text-muted-foreground">Avg Cycle</p></Card>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Premium Plan', sub: 'Manage subscription', screen: 'subscription', icon: Sparkles },
                    { label: 'Settings', sub: 'Preferences & privacy', screen: 'profile', icon: Bell },
                  ].map(item => (
                    <motion.div key={item.label} whileTap={{ scale: 0.98 }}
                      onClick={() => { setShowProfileModal(false); onNavigate(item.screen); }}
                      className="flex items-center justify-between p-4 bg-card rounded-2xl shadow-md cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><item.icon className="w-5 h-5 text-primary" /></div>
                        <div><p className="font-medium text-foreground">{item.label}</p><p className="text-xs text-muted-foreground">{item.sub}</p></div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </motion.div>
                  ))}
                </div>
                <motion.button whileTap={{ scale: 0.95 }}
                  onClick={() => { setShowProfileModal(false); onNavigate('profile'); }}
                  className="w-full mt-6 py-4 rounded-2xl bg-destructive/10 text-destructive font-medium flex items-center justify-center gap-2 shadow-md">
                  <span>View Full Profile</span><ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
