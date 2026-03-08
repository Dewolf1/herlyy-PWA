import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';

const nudges = [
  { text: "You're doing amazing! Every step counts on your health journey 🌸", emoji: '💪' },
  { text: "Remember: consistency beats perfection. Keep going! ✨", emoji: '🌟' },
  { text: "Your body is strong and resilient. Trust the process 🧘‍♀️", emoji: '💖' },
  { text: "Small changes lead to big results. You've got this! 🎯", emoji: '🔥' },
  { text: "Take a moment to breathe. You're worthy of care and love 🌺", emoji: '🌈' },
];

export function MotivationalNudge() {
  const [nudge] = useState(() => nudges[Math.floor(Math.random() * nudges.length)]);

  return (
    <Card className="p-4 rounded-2xl border-none bg-gradient-to-r from-primary/10 to-secondary/10 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{nudge.emoji}</span>
        <p className="text-sm text-foreground leading-relaxed flex-1">{nudge.text}</p>
      </div>
    </Card>
  );
}
