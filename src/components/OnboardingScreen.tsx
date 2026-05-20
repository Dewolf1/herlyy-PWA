import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingScreenProps { onComplete: () => void; }

const slides = [
  { icon: '📅', title: 'Track Your Cycle Easily', description: 'Monitor your menstrual cycle, mood, and symptoms effortlessly with our intuitive calendar.', gradient: 'from-accent via-secondary to-accent' },
  { icon: '🧬', title: 'Hormone Intelligence', description: 'See your estrogen, progesterone, and LH curves in real-time. Get predicted energy, mood, and fertility windows.', gradient: 'from-pink-500 via-purple-500 to-violet-500' },
  { icon: '✨', title: 'AI-Powered PCOS Insights', description: 'Get personalized insights and answers to your PCOS questions from Herlyy, your intelligent AI assistant.', gradient: 'from-primary via-primary/80 to-primary' },
  { icon: '🥗', title: 'Smart Habits & Lifestyle', description: 'Phase-aware daily habits, streak tracking, and personalized diet + exercise plans tailored to your cycle.', gradient: 'from-secondary via-secondary/80 to-secondary' },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) { setDirection(1); setCurrentSlide(currentSlide + 1); }
    else onComplete();
  };
  const handlePrev = () => { if (currentSlide > 0) { setDirection(-1); setCurrentSlide(currentSlide - 1); } };
  const slide = slides[currentSlide];

  return (
    <div className="fixed inset-0 bg-background">
      <div className="h-full flex flex-col">
        <div className="p-6 flex justify-between items-center">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-sm font-medium text-muted-foreground">{currentSlide + 1} / {slides.length}</motion.p>
          <button onClick={onComplete} className="text-muted-foreground hover:text-foreground transition-colors font-medium">Skip</button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-8 pb-12">
          <AnimatePresence mode="wait">
            <motion.div key={currentSlide}
              initial={{ opacity: 0, x: direction * 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 100 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className={`w-56 h-56 rounded-full bg-gradient-to-br ${slide.gradient} flex items-center justify-center mb-12 shadow-2xl`}>
                <span className="text-8xl">{slide.icon}</span>
              </motion.div>
              <h2 className="text-center mb-4 text-2xl font-bold text-foreground">{slide.title}</h2>
              <p className="text-center text-muted-foreground px-4 max-w-sm">{slide.description}</p>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-2 mt-12">
            {slides.map((_, index) => (
              <motion.div key={index}
                animate={{ width: index === currentSlide ? 32 : 8, opacity: index === currentSlide ? 1 : 0.3 }}
                className="h-2 rounded-full bg-primary" />
            ))}
          </div>
        </div>

        <div className="p-6 flex gap-4">
          {currentSlide > 0 && (
            <Button variant="outline" size="lg" onClick={handlePrev} className="rounded-full">
              <ChevronLeft className="w-5 h-5 mr-2" />Back
            </Button>
          )}
          <Button size="lg" onClick={handleNext} className="flex-1 rounded-full h-14 text-base font-semibold">
            {currentSlide === slides.length - 1 ? 'Get Started 🌸' : 'Next'}
            {currentSlide < slides.length - 1 && <ChevronRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
