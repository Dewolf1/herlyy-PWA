import React from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';

interface QuickActionButtonProps { icon: string; label: string; onClick: () => void; }

export function QuickActionButton({ icon, label, onClick }: QuickActionButtonProps) {
  return (
    <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}>
      <Card className="p-5 rounded-3xl shadow-lg border-none bg-white cursor-pointer hover:shadow-xl transition-all" onClick={onClick}>
        <div className="flex flex-col items-center gap-3">
          <motion.div animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }} className="text-4xl">{icon}</motion.div>
          <div className="text-xs text-center font-medium">{label}</div>
        </div>
      </Card>
    </motion.div>
  );
}
