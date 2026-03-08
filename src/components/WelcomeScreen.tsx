import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Star } from 'lucide-react';

interface WelcomeScreenProps { userName: string; onComplete: () => void; }

export function WelcomeScreen({ userName, onComplete }: WelcomeScreenProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1500);
    const t3 = setTimeout(() => onComplete(), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-background via-muted to-background overflow-hidden">

      {/* Floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 200, rotate: 0 }}
            animate={{ opacity: [0, 0.3, 0], y: -200, rotate: 360 }}
            transition={{ duration: 4, delay: i * 0.3, repeat: Infinity }}
            className="absolute"
            style={{ left: `${Math.random() * 100}%`, top: `${50 + Math.random() * 50}%` }}>
            {i % 3 === 0 ? <Heart className="w-5 h-5 text-primary/30 fill-primary/15" /> :
             i % 3 === 1 ? <Sparkles className="w-4 h-4 text-secondary/30" /> :
             <Star className="w-4 h-4 text-accent/30" />}
          </motion.div>
        ))}
      </div>

      <div className="text-center px-8 relative z-10">
        {/* Animated icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
          className="mb-8 inline-flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-primary to-secondary shadow-2xl">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}>
            <Sparkles className="w-14 h-14 text-primary-foreground" />
          </motion.div>
        </motion.div>

        {/* Welcome text */}
        <motion.div className="overflow-hidden">
          <motion.h1
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl font-display font-bold text-foreground mb-3">
            Welcome to Herlyy
          </motion.h1>
        </motion.div>

        <motion.div className="overflow-hidden">
          <motion.p
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="text-2xl font-semibold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            {userName} 🌸
          </motion.p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-4 text-muted-foreground text-lg">
          Your personalized wellness journey begins now
        </motion.p>

        {/* Progress ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.8 }}
          className="mt-10 inline-flex">
          <svg width="48" height="48" viewBox="0 0 48 48" className="animate-spin" style={{ animationDuration: '3s' }}>
            <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
            <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--primary))" strokeWidth="3"
              strokeDasharray="126" strokeDashoffset="90" strokeLinecap="round" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  );
}
