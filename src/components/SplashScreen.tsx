import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart } from 'lucide-react';

interface SplashScreenProps { onComplete: () => void; }

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 1200);
    const t3 = setTimeout(() => onComplete(), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-accent via-primary to-primary/80 flex flex-col items-center justify-center overflow-hidden">
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, scale: 0, y: '100vh' }}
            animate={{ opacity: [0, 0.4, 0], scale: [0, 1, 0.5], y: '-20vh' }}
            transition={{ duration: 4 + Math.random() * 3, delay: i * 0.15, repeat: Infinity, ease: 'easeOut' }}
            className="absolute" style={{ left: `${5 + Math.random() * 90}%` }}>
            {i % 3 === 0 ? <Heart className="w-6 h-6 text-primary-foreground/20 fill-primary-foreground/10" /> :
             i % 3 === 1 ? <Sparkles className="w-5 h-5 text-primary-foreground/15" /> :
             <div className="w-3 h-3 rounded-full bg-primary-foreground/10" />}
          </motion.div>
        ))}
      </div>

      {/* Logo & branding */}
      <motion.div className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.1 }}>

        {/* Glowing ring behind logo */}
        <motion.div className="absolute w-40 h-40 rounded-full"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ background: 'radial-gradient(circle, hsl(var(--secondary) / 0.4), transparent)' }} />

        {/* Main logo */}
        <motion.div
          animate={{ rotate: [0, 5, -5, 5, 0], scale: [1, 1.05, 1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
          className="text-8xl mb-8 filter drop-shadow-2xl relative z-10">
          🌸
        </motion.div>

        {/* App name with staggered letters */}
        <motion.div className="overflow-hidden">
          <motion.h1
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl font-display font-bold text-primary-foreground text-center mb-3 drop-shadow-lg tracking-wide">
            Herlyy
          </motion.h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="text-lg text-primary-foreground/90 text-center font-medium drop-shadow-md tracking-wider uppercase">
          Your Wellness Companion
        </motion.p>

        {/* Animated line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.2, duration: 1, ease: 'easeInOut' }}
          className="w-24 h-0.5 bg-gradient-to-r from-transparent via-primary-foreground/60 to-transparent mt-6" />

        {/* Loading dots */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          className="flex gap-2 mt-10">
          {[0, 1, 2].map((i) => (
            <motion.div key={i}
              animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
              className="w-2.5 h-2.5 rounded-full bg-primary-foreground/80" />
          ))}
        </motion.div>
      </motion.div>

      {/* Bottom wave */}
      <motion.div
        initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="absolute bottom-0 left-0 right-0 h-32 bg-primary-foreground/10 backdrop-blur-sm"
        style={{ clipPath: "polygon(0 60%, 25% 40%, 50% 55%, 75% 35%, 100% 50%, 100% 100%, 0 100%)" }} />
    </div>
  );
}
