import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Heart } from 'lucide-react';

interface WelcomeScreenProps { userName: string; onComplete: () => void; }

export function WelcomeScreen({ userName, onComplete }: WelcomeScreenProps) {
  const [show, setShow] = useState(true);
  useEffect(() => { const timer = setTimeout(() => { setShow(false); setTimeout(onComplete, 500); }, 3000); return () => clearTimeout(timer); }, [onComplete]);
  if (!show) return null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-[#FFF8F3] via-[#FFF5ED] to-[#F5DEB3]">
      <div className="text-center px-8">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(8)].map((_, i) => (<motion.div key={i} initial={{ opacity: 0, y: 100 }} animate={{ opacity: [0, 0.3, 0], y: -100 }} transition={{ duration: 3, delay: i * 0.3, repeat: Infinity, repeatDelay: 1 }} className="absolute" style={{ left: `${Math.random() * 100}%` }}><Heart className="w-6 h-6 text-[var(--primary)]/30 fill-[var(--primary)]/20" /></motion.div>))}
        </div>
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }} className="relative">
          <motion.div animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }} className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] shadow-2xl"><Sparkles className="w-12 h-12 text-white" /></motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-4xl font-display font-bold mb-2">Welcome</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-2xl font-semibold bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--primary)] bg-clip-text text-transparent">{userName} 🌸</motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-4 text-[var(--muted-foreground)]">Your wellness journey starts here</motion.p>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="mt-12">
          <div className="flex gap-2 justify-center">{[0, 1, 2].map((i) => (<motion.div key={i} animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} className="w-2 h-2 rounded-full bg-[var(--primary)]" />))}</div>
        </motion.div>
      </div>
    </motion.div>
  );
}
