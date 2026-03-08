import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, Calendar, Activity, Sparkles, Heart, Stethoscope,
  Apple, Pill, TrendingUp, Users, ChevronRight, ChevronLeft, X
} from 'lucide-react';
import { Button } from './ui/button';

interface TutorialStep {
  icon: React.ReactNode;
  emoji: string;
  title: string;
  description: string;
  tip: string;
  bg: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    icon: <Home className="w-8 h-8" />,
    emoji: '🏠',
    title: 'Your Home Dashboard',
    description: 'See your health overview at a glance — cycle predictions, streaks, health score, and personalized tips all in one place.',
    tip: 'Tap any card to dive deeper into that feature!',
    bg: 'from-primary/20 to-secondary/10',
  },
  {
    icon: <Calendar className="w-8 h-8" />,
    emoji: '📅',
    title: 'Cycle Tracker',
    description: 'Log your period, track symptoms, mood, and get accurate cycle predictions based on your data.',
    tip: 'The more you log, the smarter your predictions become.',
    bg: 'from-secondary/20 to-accent/10',
  },
  {
    icon: <Activity className="w-8 h-8" />,
    emoji: '⚖️',
    title: 'Weight Tracker',
    description: 'Monitor weight trends over time with beautiful charts. Log morning and evening weights for accuracy.',
    tip: 'Weigh yourself at the same time daily for best results.',
    bg: 'from-primary/15 to-mint/20',
  },
  {
    icon: <Sparkles className="w-8 h-8" />,
    emoji: '🤖',
    title: 'Herlyy AI Assistant',
    description: 'Ask any health question and get personalized answers powered by AI. Your 24/7 wellness companion.',
    tip: 'Try asking "What foods help with PCOS?"',
    bg: 'from-accent/15 to-primary/15',
  },
  {
    icon: <Apple className="w-8 h-8" />,
    emoji: '🥗',
    title: 'Diet & Workout Plans',
    description: 'Get AI-curated meal plans and workout routines tailored for your health goals and PCOS management.',
    tip: 'Tap "Regenerate" to get a fresh diet plan anytime!',
    bg: 'from-mint/20 to-secondary/10',
  },
  {
    icon: <Pill className="w-8 h-8" />,
    emoji: '💊',
    title: 'Medication Reminders',
    description: 'Never miss a dose! Track all your medications, log adherence, and build streaks.',
    tip: 'Add your meds and tap the time buttons to log doses.',
    bg: 'from-accent/20 to-primary/10',
  },
  {
    icon: <Heart className="w-8 h-8" />,
    emoji: '🧘',
    title: 'Lifestyle & Wellness',
    description: 'Track water, sleep, steps, calories, mood, and daily habits. Build healthy routines with streak tracking.',
    tip: 'Complete all daily habits to maintain your streak!',
    bg: 'from-primary/20 to-lavender/20',
  },
  {
    icon: <Stethoscope className="w-8 h-8" />,
    emoji: '👩‍⚕️',
    title: 'Doctor Consultations',
    description: 'Browse specialists, book video/audio/clinic consultations, manage prescriptions, and track appointments.',
    tip: 'Check the "Bookings" tab to see upcoming appointments.',
    bg: 'from-secondary/15 to-mint/15',
  },
  {
    icon: <TrendingUp className="w-8 h-8" />,
    emoji: '📊',
    title: 'Reports & Progress',
    description: 'Upload blood reports, view AI summaries, track health trends with charts, and export your complete health data.',
    tip: 'Download your health report to share with your doctor!',
    bg: 'from-primary/10 to-accent/15',
  },
  {
    icon: <Users className="w-8 h-8" />,
    emoji: '👥',
    title: 'Community Support',
    description: 'Connect with other women on similar journeys. Share experiences, read stories, and find support.',
    tip: 'Save helpful posts and join trending discussions!',
    bg: 'from-lavender/20 to-secondary/15',
  },
];

interface AppTutorialProps {
  onComplete: () => void;
}

export function AppTutorial({ onComplete }: AppTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const step = tutorialSteps[currentStep];
  const isLast = currentStep === tutorialSteps.length - 1;

  const goNext = () => {
    if (isLast) {
      onComplete();
      return;
    }
    setDirection(1);
    setCurrentStep(prev => prev + 1);
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] bg-background">
      <div className="h-full flex flex-col max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-12 pb-4">
          <span className="text-xs font-medium text-muted-foreground">
            {currentStep + 1} / {tutorialSteps.length}
          </span>
          <motion.button whileTap={{ scale: 0.9 }} onClick={onComplete}
            className="text-sm font-semibold text-primary">
            Skip Tutorial
          </motion.button>
        </div>

        {/* Progress bar */}
        <div className="px-6 mb-8">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
              animate={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-6 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: direction * 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 60 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="w-full text-center"
            >
              {/* Icon Circle */}
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className={`w-28 h-28 rounded-full bg-gradient-to-br ${step.bg} flex items-center justify-center mx-auto mb-6 shadow-lg`}
              >
                <span className="text-5xl">{step.emoji}</span>
              </motion.div>

              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-2xl font-bold text-foreground mb-3"
              >
                {step.title}
              </motion.h2>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto mb-6"
              >
                {step.description}
              </motion.p>

              {/* Tip Card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-primary/10 rounded-2xl p-4 max-w-xs mx-auto"
              >
                <p className="text-xs font-medium text-foreground flex items-center justify-center gap-1.5">
                  💡 <span className="text-primary font-semibold">Pro Tip:</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">{step.tip}</p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="px-6 pb-12">
          {/* Dots */}
          <div className="flex justify-center gap-1.5 mb-6">
            {tutorialSteps.map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  width: i === currentStep ? 24 : 8,
                  backgroundColor: i === currentStep ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
                }}
                className="h-2 rounded-full cursor-pointer"
                onClick={() => { setDirection(i > currentStep ? 1 : -1); setCurrentStep(i); }}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {currentStep > 0 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileTap={{ scale: 0.95 }}
                onClick={goPrev}
                className="flex items-center gap-1 text-sm font-medium text-muted-foreground px-4 py-3"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </motion.button>
            )}
            <Button
              onClick={goNext}
              className="flex-1 rounded-2xl h-14 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 text-base font-semibold shadow-lg"
            >
              {isLast ? "Let's Go! 🚀" : 'Next'}
              {!isLast && <ChevronRight className="w-5 h-5 ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
