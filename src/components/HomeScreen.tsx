import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import {
  Sparkles, Bell, Calendar, Heart, TrendingUp, Activity,
  Sun, Apple, Dumbbell, Brain, ChevronRight, Zap, Flower2,
  Stethoscope, BookOpen, ShoppingBag, Smile, Music, Leaf, Pill
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { MotivationalNudge } from './MotivationalNudge';
import { DailyTrackers } from './DailyTrackers';
import { StreakTracker } from './StreakTracker';
import { HealthScoreWidget } from './HealthScoreWidget';
import { NotificationCenter } from './NotificationCenter';
import { PeriodConfirmationDialog } from './PeriodConfirmationDialog';
import { DailyAssessmentPopup } from './DailyAssessmentPopup';
import { PregnancyTracker } from './PregnancyTracker';
import { PCOSDashboard } from './PCOSDashboard';
import { initializeWellnessReminders } from '../utils/wellnessReminders';
import { toast } from 'sonner';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

function getPersonalizedTips(healthProfile: any) {
  const tips: { emoji: string; title: string; desc: string }[] = [];
  if (healthProfile?.hasPCOS === 'yes') {
    tips.push({ emoji: '🫘', title: 'Inositol Power', desc: 'Myo-inositol may help regulate insulin & ovulation' });
    tips.push({ emoji: '🏋️', title: 'Strength Training', desc: 'Resistance exercise helps with insulin resistance' });
  }
  if (healthProfile?.hasPCOS === 'not_sure') {
    tips.push({ emoji: '🩺', title: 'Get Checked', desc: 'Book a doctor to confirm PCOS diagnosis' });
  }
  if (healthProfile?.concerns?.includes('Weight Management')) {
    tips.push({ emoji: '🥗', title: 'Low GI Foods', desc: 'Choose whole grains, legumes & fiber-rich meals' });
  }
  if (healthProfile?.concerns?.includes('Acne & Skin')) {
    tips.push({ emoji: '✨', title: 'Skin Care Tip', desc: 'Zinc & spearmint tea may help hormonal acne' });
  }
  if (healthProfile?.concerns?.includes('Hair Loss')) {
    tips.push({ emoji: '💇', title: 'Hair Health', desc: 'Iron, biotin & omega-3 support hair growth' });
  }
  if (healthProfile?.concerns?.includes('Mood & Anxiety')) {
    tips.push({ emoji: '🧘', title: 'Mindfulness', desc: '10 min meditation reduces cortisol levels' });
  }
  if (healthProfile?.concerns?.includes('Fatigue')) {
    tips.push({ emoji: '⚡', title: 'Energy Boost', desc: 'Check vitamin D & B12 levels with your doctor' });
  }
  if (healthProfile?.concerns?.includes('Hormonal Balance')) {
    tips.push({ emoji: '🌿', title: 'Herbal Support', desc: 'Ashwagandha & shatavari may balance hormones' });
  }
  if (healthProfile?.fertilityGoal === 'trying') {
    tips.push({ emoji: '🌡️', title: 'Track Ovulation', desc: 'Monitor BBT & cervical mucus for fertile days' });
  }
  if (healthProfile?.cycleRegularity === 'very_irregular') {
    tips.push({ emoji: '📅', title: 'Regulate Cycles', desc: 'Consistent sleep & exercise help regulate periods' });
  }
  if (tips.length < 3) {
    tips.push({ emoji: '🥗', title: 'Anti-inflammatory Foods', desc: 'Add turmeric & leafy greens' });
    tips.push({ emoji: '💤', title: 'Sleep Hygiene', desc: 'Consistent 10pm bedtime' });
    tips.push({ emoji: '💧', title: 'Stay Hydrated', desc: 'Drink 8+ glasses of water daily' });
  }
  return tips.slice(0, 5);
}

function PersonalizedInsight({ healthProfile, onNavigate }: { healthProfile: any; onNavigate: (s: string) => void }) {
  if (!healthProfile || Object.keys(healthProfile).length === 0) return null;
  let message = '', emoji = '💡', action = '', screen = 'lifestyle';
  if (healthProfile.hasPCOS === 'yes' && healthProfile.concerns?.includes('Weight Management')) {
    message = 'PCOS + weight management: Try a low-GI diet with 30 min walks daily';
    emoji = '🎯'; action = 'View Diet Plans'; screen = 'plans';
  } else if (healthProfile.fertilityGoal === 'trying') {
    message = 'Track your ovulation window for best conception chances';
    emoji = '🌸'; action = 'Track Cycle'; screen = 'tracker';
  } else if (healthProfile.cycleRegularity === 'very_irregular') {
    message = 'Irregular cycles? Consistent lifestyle habits can help regulate';
    emoji = '📋'; action = 'See Lifestyle Tips'; screen = 'lifestyle';
  } else if (healthProfile.hasPCOS === 'yes') {
    message = 'Managing PCOS: Focus on anti-inflammatory foods & regular exercise';
    emoji = '💪'; action = 'Explore Plans'; screen = 'plans';
  } else { return null; }

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
      whileTap={{ scale: 0.98 }} className="cursor-pointer" onClick={() => onNavigate(screen)}>
      <Card className="p-4 bg-gradient-to-r from-primary/15 via-accent/10 to-secondary/15 border-0 rounded-2xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-lg flex-shrink-0">{emoji}</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground mb-0.5">For You</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{message}</p>
            <p className="text-[10px] font-semibold text-primary mt-1.5">{action} →</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { user, cycleEntries, weightEntries, getStats, getLatestAssessment, settings, healthProfile } = useApp();
  const stats = getStats();
  const latestAssessment = getLatestAssessment();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifCenter, setShowNotifCenter] = useState(false);

  useEffect(() => {
    if (cycleEntries.length === 0 && weightEntries.length === 0) {
      const hasShownWelcome = localStorage.getItem('herlyy_welcome_shown');
      if (!hasShownWelcome) {
        setTimeout(() => {
          toast.success('Welcome to Herlyy! Start by tracking your cycle or weight 🌸');
          localStorage.setItem('herlyy_welcome_shown', 'true');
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
    if (healthProfile?.lastPeriodDate) {
      const lastDate = new Date(healthProfile.lastPeriodDate);
      const cycleLen = stats.avgCycleLength || 28;
      const nextDate = new Date(lastDate);
      nextDate.setDate(nextDate.getDate() + cycleLen);
      const daysUntil = Math.floor((nextDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return { date: nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), daysUntil };
    }
    return null;
  }, [lastPeriod, stats.avgCycleLength, healthProfile]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const personalizedTips = useMemo(() => getPersonalizedTips(healthProfile), [healthProfile]);

  const bmi = useMemo(() => {
    const w = healthProfile?.weight || stats.currentWeight;
    const h = healthProfile?.height;
    if (w && h) {
      const val = w / ((h / 100) ** 2);
      const category = val < 18.5 ? 'Underweight' : val < 25 ? 'Normal' : val < 30 ? 'Overweight' : 'Obese';
      return { value: val.toFixed(1), category };
    }
    return null;
  }, [healthProfile, stats.currentWeight]);

  return (
    <div className="pb-32 min-h-screen bg-background">
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-5">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            whileTap={{ scale: 0.98 }} onClick={() => setShowProfileModal(true)} className="cursor-pointer flex items-center gap-3">
            <motion.div whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold shadow-lg">
              {user?.name?.charAt(0) || '👤'}
            </motion.div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">{greeting()}</p>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-1.5">
                {user?.name || 'Bestie'} <Flower2 className="w-5 h-5 text-primary" />
              </h1>
            </div>
          </motion.div>
          <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.9 }} onClick={() => setShowNotifCenter(true)}
            className="w-11 h-11 rounded-2xl bg-card shadow-md flex items-center justify-center relative">
            <Bell className="w-5 h-5 text-foreground" />
            {settings.notifications && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full" />
            )}
          </motion.button>
        </div>
        {settings.motivationalNudges && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <MotivationalNudge />
          </motion.div>
        )}
      </div>

      {/* Notification Center */}
      <NotificationCenter open={showNotifCenter} onClose={() => setShowNotifCenter(false)} />

      {/* Period Confirmation Popup */}
      <PeriodConfirmationDialog />
      
      {/* Daily Assessment Popup */}
      <DailyAssessmentPopup />

      <div className="px-6 space-y-5">
        {/* Personalized Insight Banner */}
        <PersonalizedInsight healthProfile={healthProfile} onNavigate={onNavigate} />

        {/* Pregnancy Tracker - shown for pregnant users */}
        {healthProfile?.userCategory === 'pregnant' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
            <PregnancyTracker />
          </motion.div>
        )}

        {/* PCOS Dashboard - shown for PCOS users */}
        {(healthProfile?.userCategory === 'pcos' || (healthProfile?.hasPCOS === 'yes' && healthProfile?.userCategory !== 'pregnant')) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
            <PCOSDashboard />
          </motion.div>
        )}

        {/* Streak & Health Score */}
        <motion.div data-tutorial="streak" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}><StreakTracker /></motion.div>
        <motion.div data-tutorial="health-score" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}><HealthScoreWidget /></motion.div>

        {/* Daily Trackers */}
        <motion.div data-tutorial="daily-trackers" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}><DailyTrackers /></motion.div>

        {/* Cycle Card */}
        <motion.div data-tutorial="cycle-card" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, type: "spring" }}
          whileTap={{ scale: 0.98 }} className="cursor-pointer" onClick={() => onNavigate('tracker')}>
          <Card className="p-5 bg-gradient-to-br from-secondary to-secondary/80 text-secondary-foreground border-0 shadow-xl overflow-hidden relative rounded-3xl">
            <div className="absolute top-0 right-0 w-28 h-28 bg-secondary-foreground/10 rounded-full -translate-y-14 translate-x-14" />
            <div className="absolute bottom-0 left-0 w-20 h-20 bg-secondary-foreground/10 rounded-full translate-y-10 -translate-x-10" />
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-secondary-foreground/20 flex items-center justify-center"><Calendar className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-medium opacity-90">Your Cycle</p>
                    <h3 className="text-xl font-bold mt-0.5">{nextPeriod ? `${nextPeriod.daysUntil} days` : 'Track now'}</h3>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 opacity-75" />
              </div>
              <p className="text-xs opacity-90">{nextPeriod ? `Next period: ${nextPeriod.date}` : 'Start tracking your cycle'}</p>
            </div>
          </Card>
        </motion.div>

        {/* Intelligence Card */}
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
          whileTap={{ scale: 0.98 }} className="cursor-pointer" onClick={() => onNavigate('intelligence')}>
          <Card className="p-4 bg-gradient-to-r from-accent/20 to-primary/20 text-foreground border border-accent/30 shadow-sm rounded-3xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                <Brain className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Hormone Intelligence</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Deep insights on your cycle phase</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 opacity-50" />
          </Card>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Heart, label: 'Risk Score', value: latestAssessment ? latestAssessment.riskLevel.charAt(0).toUpperCase() + latestAssessment.riskLevel.slice(1) : 'Not Assessed', sub: latestAssessment ? `${Math.round(latestAssessment.percentage)}% risk` : 'Take assessment', screen: 'assessment', bg: 'bg-primary/15', iconColor: 'text-primary', tutorialId: 'risk-score' },
            { icon: Activity, label: 'Cycle Length', value: `${stats.avgCycleLength || '—'} days`, sub: 'Average cycle', screen: 'tracker', bg: 'bg-secondary/15', iconColor: 'text-secondary' },
            { icon: TrendingUp, label: 'Weight', value: `${healthProfile?.weight || stats.currentWeight || '—'} kg`, sub: healthProfile?.height ? `Height: ${healthProfile.height}cm` : 'Track weight', screen: 'weight', bg: 'bg-primary/10', iconColor: 'text-foreground' },
            { icon: Smile, label: "Today's Mood", value: todayMood === 'Not logged' ? '😊' : todayMood, sub: todayMood === 'Not logged' ? 'Log your mood' : 'Feeling good', screen: 'tracker', bg: 'bg-accent/15', iconColor: 'text-accent' },
          ].map((item, i) => (
            <motion.div key={item.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }} whileTap={{ scale: 0.96 }} className="cursor-pointer" onClick={() => onNavigate(item.screen)}
              {...((item as any).tutorialId ? { 'data-tutorial': (item as any).tutorialId } : {})}>
              <Card className="p-4 border-0 shadow-md rounded-2xl h-full">
                <div className="flex flex-col h-full">
                  <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mb-2.5`}>
                    <item.icon className={`w-5 h-5 ${item.iconColor}`} />
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">{item.label}</p>
                  <h3 className="text-lg font-bold text-foreground mt-0.5">{item.value}</h3>
                  <p className="text-[10px] text-muted-foreground mt-auto pt-1">{item.sub}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* BMI Card */}
        {bmi && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <Card className="p-4 border-0 shadow-md rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-secondary/15 flex items-center justify-center">
                <Activity className="w-6 h-6 text-secondary" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground font-medium">Your BMI</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-bold text-foreground">{bmi.value}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    bmi.category === 'Normal' ? 'bg-secondary/15 text-secondary' : 'bg-accent/15 text-accent-foreground'
                  }`}>{bmi.category}</span>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* AI Assistant Card */}
        <motion.div data-tutorial="ai-card" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          whileTap={{ scale: 0.98 }} className="cursor-pointer" onClick={() => onNavigate('ai')}>
          <Card className="p-5 bg-gradient-to-br from-primary to-accent border-0 shadow-lg overflow-hidden relative rounded-3xl">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary-foreground/10 rounded-full -translate-y-10 translate-x-10" />
            <div className="relative z-10 flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-primary-foreground text-sm">Herlyy AI Assistant</h3>
                  <ChevronRight className="w-4 h-4 text-primary-foreground/80" />
                </div>
                <p className="text-xs text-primary-foreground/90 leading-relaxed">
                  {healthProfile?.hasPCOS === 'yes' ? 'Ask me anything about managing your PCOS' : 'Personalized health insights powered by AI'}
                </p>
                <div className="flex items-center gap-1.5 mt-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
                  <span className="text-[10px] font-medium text-primary-foreground">Available 24/7</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Lifestyle Section */}
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <h3 className="font-bold text-foreground mb-3 text-sm">Lifestyle & Wellness</h3>
          <div data-tutorial="lifestyle-grid" className="grid grid-cols-4 gap-2.5">
            {[
              { icon: Apple, label: 'Diet Plan', screen: 'plans', bg: 'bg-primary/10', iconColor: 'text-foreground' },
              { icon: Dumbbell, label: 'Workout', screen: 'plans', bg: 'bg-primary/15', iconColor: 'text-primary' },
              { icon: Pill, label: 'Meds', screen: 'medications', bg: 'bg-accent/15', iconColor: 'text-accent' },
              { icon: Music, label: 'Meditate', screen: 'plans', bg: 'bg-secondary/15', iconColor: 'text-secondary' },
              { icon: Stethoscope, label: 'Doctors', screen: 'doctors', bg: 'bg-primary/10', iconColor: 'text-foreground' },
              { icon: BookOpen, label: 'Learn', screen: 'community', bg: 'bg-primary/15', iconColor: 'text-primary' },
              { icon: ShoppingBag, label: 'Shop', screen: 'doctors', bg: 'bg-secondary/15', iconColor: 'text-secondary' },
              { icon: TrendingUp, label: 'Reports', screen: 'reports', bg: 'bg-accent/15', iconColor: 'text-accent' },
            ].map((action) => (
              <motion.button key={action.label} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }}
                onClick={() => onNavigate(action.screen)}
                className="flex flex-col items-center gap-1.5 p-3 bg-card rounded-2xl shadow-sm">
                <div className={`w-10 h-10 rounded-xl ${action.bg} flex items-center justify-center`}>
                  <action.icon className={`w-5 h-5 ${action.iconColor}`} />
                </div>
                <span className="text-[10px] font-medium text-foreground text-center leading-tight">{action.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Personalized Tips */}
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
          <h3 className="font-bold text-foreground mb-3 text-sm">
            {healthProfile && Object.keys(healthProfile).length > 0 ? '✨ Tips For You' : 'Quick Tips'}
          </h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {personalizedTips.map((tip, i) => (
              <Card key={i} className="p-4 border-0 shadow-sm rounded-2xl min-w-[160px] flex-shrink-0">
                <span className="text-2xl">{tip.emoji}</span>
                <p className="text-xs font-bold text-foreground mt-2">{tip.title}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{tip.desc}</p>
              </Card>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Profile Modal */}
      <AnimatePresence>
        {showProfileModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[100]" onClick={() => setShowProfileModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="fixed inset-x-0 bottom-0 z-[100] max-w-md mx-auto">
              <div className="bg-card/95 backdrop-blur-xl rounded-t-[2.5rem] p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] shadow-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-foreground">My Profile</h2>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowProfileModal(false)}
                    className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground">✕</motion.button>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-primary/15 to-accent/15 rounded-3xl mb-5">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-lg">
                    {user?.name?.charAt(0) || '👤'}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{user?.name || 'User'}</h3>
                    <p className="text-sm text-muted-foreground">{user?.email || 'user@herlyy.com'}</p>
                    {healthProfile?.hasPCOS === 'yes' && <span className="text-[10px] bg-primary/15 text-primary font-semibold px-2 py-0.5 rounded-full mt-1 inline-block">PCOS Warrior 💪</span>}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  <Card className="p-3 bg-primary/10 border-0 text-center rounded-2xl"><Calendar className="w-4 h-4 text-primary mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{cycleEntries.length}</p><p className="text-[10px] text-muted-foreground">Days</p></Card>
                  <Card className="p-3 bg-secondary/10 border-0 text-center rounded-2xl"><TrendingUp className="w-4 h-4 text-secondary mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{weightEntries.length}</p><p className="text-[10px] text-muted-foreground">Weights</p></Card>
                  <Card className="p-3 bg-accent/10 border-0 text-center rounded-2xl"><Heart className="w-4 h-4 text-accent mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{stats.avgCycleLength || 0}</p><p className="text-[10px] text-muted-foreground">Avg Cycle</p></Card>
                </div>
                <div className="space-y-2">
                  {[
                    { label: 'Premium Plan', sub: 'Manage subscription', screen: 'subscription', icon: Sparkles },
                    { label: 'Settings', sub: 'Preferences & privacy', screen: 'profile', icon: Bell },
                  ].map(item => (
                    <motion.div key={item.label} whileTap={{ scale: 0.98 }}
                      onClick={() => { setShowProfileModal(false); onNavigate(item.screen); }}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-muted/50 cursor-pointer">
                      <item.icon className="w-5 h-5 text-foreground" />
                      <div className="flex-1"><p className="text-sm font-medium text-foreground">{item.label}</p><p className="text-[10px] text-muted-foreground">{item.sub}</p></div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
