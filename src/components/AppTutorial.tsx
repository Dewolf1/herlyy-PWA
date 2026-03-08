import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, X } from 'lucide-react';
import { Button } from './ui/button';

interface TutorialStep {
  selector: string;
  emoji: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'center';
}

const tutorialSteps: TutorialStep[] = [
  {
    selector: '[data-tutorial="health-score"]',
    emoji: '💖',
    title: 'Health Score',
    description: 'Your overall wellness score based on daily habits, cycle tracking, and lifestyle data.',
    position: 'bottom',
  },
  {
    selector: '[data-tutorial="streak"]',
    emoji: '🔥',
    title: 'Your Streak',
    description: 'Track your daily health logging streak. Consistency is key to better insights!',
    position: 'bottom',
  },
  {
    selector: '[data-tutorial="daily-trackers"]',
    emoji: '📊',
    title: 'Daily Trackers',
    description: 'Log water, sleep, steps, and calories. Tap any tracker to update your daily progress.',
    position: 'bottom',
  },
  {
    selector: '[data-tutorial="cycle-card"]',
    emoji: '📅',
    title: 'Cycle Tracker',
    description: 'View cycle predictions and tap to log periods, symptoms, and mood.',
    position: 'top',
  },
  {
    selector: '[data-tutorial="risk-score"]',
    emoji: '🩺',
    title: 'Risk Assessment',
    description: 'Take PCOS & Fertility assessments. Get a detailed report and consult specialists.',
    position: 'top',
  },
  {
    selector: '[data-tutorial="ai-card"]',
    emoji: '🤖',
    title: 'Herlyy AI Assistant',
    description: 'Ask any health question and get instant, personalized answers 24/7.',
    position: 'top',
  },
  {
    selector: '[data-tutorial="lifestyle-grid"]',
    emoji: '🥗',
    title: 'Lifestyle & Wellness',
    description: 'Access diet plans, workouts, medications, doctor consultations, reports and more.',
    position: 'top',
  },
  {
    selector: '[data-tutorial="bottom-nav"]',
    emoji: '🧭',
    title: 'Navigation Bar',
    description: 'Quickly switch between Home, Doctors, AI Chat, Lifestyle, and Community.',
    position: 'top',
  },
];

interface AppTutorialProps {
  onComplete: () => void;
}

export function AppTutorial({ onComplete }: AppTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [direction, setDirection] = useState(1);
  const step = tutorialSteps[currentStep];
  const isLast = currentStep === tutorialSteps.length - 1;

  const [mounted, setMounted] = useState(false);

  // Delay mount to let home screen render
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const findAndScrollToElement = useCallback(() => {
    if (!mounted) return;
    const el = document.querySelector(step.selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        const rect = el.getBoundingClientRect();
        setTargetRect(rect);
      }, 400);
    } else {
      setTargetRect(null);
    }
  }, [step.selector, mounted]);

  useEffect(() => {
    if (!mounted) return;
    // Retry a few times in case elements are still animating in
    const retries = [0, 300, 800];
    const timers = retries.map(delay =>
      setTimeout(() => findAndScrollToElement(), delay)
    );
    const handleResize = () => findAndScrollToElement();
    window.addEventListener('resize', handleResize);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('resize', handleResize);
    };
  }, [currentStep, findAndScrollToElement, mounted]);

  const goNext = () => {
    if (isLast) { onComplete(); return; }
    setDirection(1);
    setCurrentStep(prev => prev + 1);
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  // Spotlight cutout dimensions with padding
  const pad = 12;
  const spotX = targetRect ? targetRect.left - pad : 0;
  const spotY = targetRect ? targetRect.top - pad : 0;
  const spotW = targetRect ? targetRect.width + pad * 2 : 0;
  const spotH = targetRect ? targetRect.height + pad * 2 : 0;
  const spotR = 20;

  const tooltipOnTop = step.position === 'top' || (targetRect && targetRect.top > window.innerHeight * 0.5);

  return (
    <div className="fixed inset-0 z-[300] pointer-events-none">
      {/* Overlay with spotlight cutout */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto" onClick={(e) => e.stopPropagation()}>
        <defs>
          <mask id="tutorial-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={spotX} y={spotY}
                width={spotW} height={spotH}
                rx={spotR} ry={spotR}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0" y="0" width="100%" height="100%"
          fill="rgba(0,0,0,0.7)"
          mask="url(#tutorial-mask)"
        />
      </svg>

      {/* Pulsing ring around target */}
      {targetRect && (
        <motion.div
          key={`ring-${currentStep}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute pointer-events-none"
          style={{
            left: spotX - 3,
            top: spotY - 3,
            width: spotW + 6,
            height: spotH + 6,
            borderRadius: spotR + 3,
            border: '2px solid hsl(var(--primary))',
            boxShadow: '0 0 20px hsl(var(--primary) / 0.4)',
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-[inherit] border-2 border-primary"
          />
        </motion.div>
      )}

      {/* Skip button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onComplete}
        className="absolute top-12 right-5 z-10 pointer-events-auto flex items-center gap-1 px-3 py-1.5 rounded-full bg-card/90 backdrop-blur-sm text-xs font-semibold text-muted-foreground shadow-lg border border-border/50"
      >
        Skip <X className="w-3.5 h-3.5" />
      </motion.button>

      {/* Step counter */}
      <div className="absolute top-12 left-5 z-10 pointer-events-none">
        <span className="px-3 py-1.5 rounded-full bg-card/90 backdrop-blur-sm text-xs font-semibold text-foreground shadow-lg border border-border/50">
          {currentStep + 1} / {tutorialSteps.length}
        </span>
      </div>

      {/* Tooltip card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: direction * 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -direction * 20 }}
          transition={{ duration: 0.25 }}
          className="absolute left-4 right-4 pointer-events-auto z-10"
          style={{
            ...(tooltipOnTop
              ? { top: targetRect ? Math.max(spotY - 180, 70) : '30%' }
              : { top: targetRect ? spotY + spotH + 16 : '50%' }),
            maxWidth: 380,
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          <div className="bg-card/95 backdrop-blur-xl rounded-3xl p-5 shadow-2xl border border-border/50">
            {/* Emoji + Title */}
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{step.emoji}</span>
              <h3 className="text-base font-bold text-foreground">{step.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">{step.description}</p>

            {/* Progress dots */}
            <div className="flex justify-center gap-1.5 mb-4">
              {tutorialSteps.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentStep ? 'w-5 bg-primary' : 'w-1.5 bg-muted-foreground/30'
                  }`}
                />
              ))}
            </div>

            {/* Nav buttons */}
            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <button
                  onClick={goPrev}
                  className="flex items-center gap-1 text-xs font-medium text-muted-foreground px-3 py-2.5 rounded-xl hover:bg-muted transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Back
                </button>
              )}
              <Button
                onClick={goNext}
                className="flex-1 rounded-2xl h-11 bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 text-sm font-semibold shadow-lg"
              >
                {isLast ? "Got it! 🚀" : 'Next'}
                {!isLast && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
