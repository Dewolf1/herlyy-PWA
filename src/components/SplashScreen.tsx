import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Heart } from 'lucide-react';

interface SplashScreenProps { onComplete: () => void; }

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => { const timer = setTimeout(() => onComplete(), 2500); return () => clearTimeout(timer); }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#E07856] via-[#6B1C1C] to-[#4A0E0E] flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 0.3, 0], scale: [0, 1.5, 0] }} transition={{ duration: 3, delay: i * 0.2, repeat: Infinity, repeatDelay: 1 }} className="absolute" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}>
            {i % 2 === 0 ? <Heart className="w-8 h-8 text-white/20 fill-white/10" /> : <Sparkles className="w-6 h-6 text-white/20" />}
          </motion.div>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }} className="relative z-10 flex flex-col items-center">
        <motion.div animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }} className="text-8xl mb-6 filter drop-shadow-2xl">🌸</motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-5xl font-display font-bold text-white text-center mb-3 drop-shadow-lg">Sakhi</motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-xl text-white/95 text-center font-medium drop-shadow-md">Your PCOS Companion</motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="flex gap-2 mt-12">
          {[0, 1, 2].map((i) => (<motion.div key={i} animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} className="w-2.5 h-2.5 rounded-full bg-white/80" />))}
        </motion.div>
      </motion.div>
      <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.8 }} className="absolute bottom-0 left-0 right-0 h-32 bg-white/10 backdrop-blur-sm" style={{ clipPath: "polygon(0 50%, 100% 30%, 100% 100%, 0 100%)" }} />
    </div>
  );
}
