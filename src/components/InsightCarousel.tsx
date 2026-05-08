import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { ChevronLeft, ChevronRight, Utensils, Brain, Activity, Calendar } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getCurrentCycleInfo } from '../services/cycleService';
import { getHormoneIntelligence } from '../services/hormoneEngine';
import { getPersonalizationProfile, getPersonalizedInsightTopics } from '../services/personalizationEngine';
import { getCycleHistory } from '../services/cycleService';

interface InsightCard {
  id: string;
  icon: React.ReactNode;
  title: string;
  content: string;
  gradient: string;
  emoji: string;
}

export function InsightCarousel() {
  const { cycleEntries, healthProfile, symptomEntries } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const profile = useMemo(() => getPersonalizationProfile(healthProfile, symptomEntries), [healthProfile, symptomEntries]);
  const topics = useMemo(() => {
    if (!cycleInfo) return [];
    return getPersonalizedInsightTopics(profile.archetype, cycleInfo.phase);
  }, [profile, cycleInfo]);

  const cards = useMemo((): InsightCard[] => {
    if (!cycleInfo || !intelligence) return [];

    const phase = cycleInfo.phase;

    const dietTips: Record<string, string> = {
      menstrual: 'Focus on iron-rich foods like spinach, lentils, and dark chocolate. Warm, comforting soups are ideal right now.',
      follicular: 'Your metabolism is revving up! Load up on fermented foods, fresh salads, and lean proteins for energy.',
      ovulation: 'Cruciferous vegetables and fiber help metabolize peak estrogen. Add broccoli and flaxseeds to meals.',
      luteal: 'Complex carbs like sweet potatoes and oats boost serotonin. Magnesium-rich foods help with PMS.',
    };

    const moodInsights: Record<string, string> = {
      menstrual: 'Hormones are at their lowest. Feeling fatigued is completely normal. Be extra gentle with yourself today.',
      follicular: 'Estrogen is climbing and so is your mood! This is a great time for creative projects and brainstorming.',
      ovulation: 'Estrogen and testosterone peak together. You\'re at your most confident and socially energized window.',
      luteal: 'Progesterone rises, which can bring calm but also irritability. Journaling and light exercise help stabilize mood.',
    };

    const exerciseTips: Record<string, string> = {
      menstrual: 'Your body needs rest. Gentle yoga, stretching, or a slow walk is perfect. Skip intense workouts.',
      follicular: 'Energy is building fast! HIIT, running, dance, or trying new workout styles — your body is ready.',
      ovulation: 'Peak strength window! Lift heavy, do group workouts, or push for personal bests.',
      luteal: 'Dial it back to Pilates, swimming, or moderate strength. Your body is winding down naturally.',
    };

    return [
      {
        id: 'diet',
        icon: <Utensils className="w-5 h-5" />,
        title: 'Nutrition Focus',
        content: dietTips[phase],
        gradient: 'from-emerald-500/20 to-teal-500/20',
        emoji: '🥗',
      },
      {
        id: 'mood',
        icon: <Brain className="w-5 h-5" />,
        title: 'Mood & Mind',
        content: moodInsights[phase],
        gradient: 'from-purple-500/20 to-pink-500/20',
        emoji: '🧠',
      },
      {
        id: 'exercise',
        icon: <Activity className="w-5 h-5" />,
        title: 'Movement Guide',
        content: exerciseTips[phase],
        gradient: 'from-blue-500/20 to-cyan-500/20',
        emoji: '💪',
      },
      {
        id: 'cycle',
        icon: <Calendar className="w-5 h-5" />,
        title: 'Cycle Prediction',
        content: intelligence.daysUntilPeriod <= 3
          ? `⚡ Your period may start in ${intelligence.daysUntilPeriod} day${intelligence.daysUntilPeriod !== 1 ? 's' : ''}. Stock up on iron-rich snacks and heating pads!`
          : intelligence.cycleDay >= intelligence.fertilityWindow.start && intelligence.cycleDay <= intelligence.fertilityWindow.end
            ? `🌟 You're in your fertility window (Day ${intelligence.fertilityWindow.start}–${intelligence.fertilityWindow.end}). Peak day is Day ${intelligence.fertilityWindow.peak}.`
            : `You're on Day ${intelligence.cycleDay} of your cycle. Predicted energy: ${'⚡'.repeat(intelligence.predictedEnergy)}, Mood: ${'😊'.repeat(Math.min(3, intelligence.predictedMood))}`,
        gradient: 'from-orange-500/20 to-amber-500/20',
        emoji: '📅',
      },
    ];
  }, [cycleInfo, intelligence]);

  if (cards.length === 0) return null;

  const next = () => setCurrentIndex(i => (i + 1) % cards.length);
  const prev = () => setCurrentIndex(i => (i - 1 + cards.length) % cards.length);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" /> Daily Insights
        </h3>
        <div className="flex gap-1">
          <button onClick={prev} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={next} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className={`p-5 rounded-2xl border-0 shadow-sm bg-gradient-to-br ${cards[currentIndex].gradient}`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{cards[currentIndex].emoji}</span>
                <h4 className="font-bold text-sm text-foreground">{cards[currentIndex].title}</h4>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{cards[currentIndex].content}</p>
              {topics.length > 0 && currentIndex === 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {topics.map((t, i) => (
                    <span key={i} className="text-[10px] font-medium bg-background/60 px-2 py-0.5 rounded-full text-foreground/70">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="flex justify-center gap-1.5 mt-3">
          {cards.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentIndex ? 'bg-primary w-5' : 'bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
