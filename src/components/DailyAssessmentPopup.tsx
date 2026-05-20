import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { useApp } from '../contexts/AppContext';
import { Zap, Coffee, Battery, BatteryCharging, Brain } from 'lucide-react';
import { toast } from 'sonner';

export function DailyAssessmentPopup() {
  const { addCycleEntry } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState<string>('');
  const [energy, setEnergy] = useState<string>('');
  
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const hasAssessed = localStorage.getItem(`herlyy_daily_assessment_${today}`);
    // Also don't show it if the user just finished the questionnaire today (maybe they signed up today)
    // Optional check, but let's just show it if `hasAssessed` is false
    if (!hasAssessed) {
      // Small delay so it doesn't jar the user immediately upon opening the app
      const timer = setTimeout(() => setIsOpen(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleComplete = () => {
    const today = new Date().toISOString().split('T')[0];
    addCycleEntry({
      date: today,
      isPeriod: false, 
      mood: mood,
      notes: `Energy level: ${energy}`
    });
    localStorage.setItem(`herlyy_daily_assessment_${today}`, 'true');
    setIsOpen(false);
    toast.success('Daily check-in completed! 🌸');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-[340px] rounded-[32px] p-6 bg-card/95 backdrop-blur-xl border border-primary/10 [&>button]:hidden">
        <DialogHeader className="mb-6 text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Daily Check-in
          </DialogTitle>
          <DialogDescription className="text-sm font-medium">
            How are you feeling today?
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-center font-semibold text-foreground mb-4">Select your mood</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { emoji: '😊', label: 'Happy', val: 'Happy' },
                { emoji: '😌', label: 'Calm', val: 'Calm' },
                { emoji: '😟', label: 'Anxious', val: 'Anxious' },
                { emoji: '😤', label: 'Stressed', val: 'Stressed' },
                { emoji: '😢', label: 'Sad', val: 'Sad' },
                { emoji: '😡', label: 'Angry', val: 'Angry' },
              ].map(m => (
                <button
                  key={m.label}
                  onClick={() => setMood(m.val)}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                    mood === m.val ? 'border-primary bg-primary/5 shadow-md scale-[1.02]' : 'border-transparent bg-muted/50 hover:bg-muted'
                  }`}
                >
                  <span className="text-3xl">{m.emoji}</span>
                  <span className="text-xs font-semibold text-foreground">{m.label}</span>
                </button>
              ))}
            </div>
            <Button 
              className="w-full h-14 rounded-2xl mt-4 font-bold text-lg shadow-lg"
              disabled={!mood}
              onClick={() => setStep(2)}
            >
              Next
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-center font-semibold text-foreground mb-4">How's your energy?</h3>
            <div className="space-y-3">
              {[
                { id: 'high', label: 'High Energy', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                { id: 'normal', label: 'Normal', icon: BatteryCharging, color: 'text-green-500', bg: 'bg-green-500/10' },
                { id: 'low', label: 'Low/Tired', icon: Battery, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                { id: 'exhausted', label: 'Exhausted', icon: Coffee, color: 'text-purple-500', bg: 'bg-purple-500/10' },
              ].map(e => (
                <button
                  key={e.id}
                  onClick={() => setEnergy(e.id)}
                  className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                    energy === e.id ? 'border-primary bg-primary/5 shadow-md scale-[1.02]' : 'border-transparent bg-muted/50 hover:bg-muted'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl ${e.bg} flex items-center justify-center`}>
                    <e.icon className={`w-5 h-5 ${e.color}`} />
                  </div>
                  <span className="font-semibold text-foreground">{e.label}</span>
                </button>
              ))}
            </div>
            <Button 
              className="w-full h-14 rounded-2xl mt-4 font-bold text-lg shadow-lg"
              disabled={!energy}
              onClick={handleComplete}
            >
              Finish
            </Button>
          </div>
        )}

        <button
          onClick={() => {
            const today = new Date().toISOString().split('T')[0];
            localStorage.setItem(`herlyy_daily_assessment_${today}`, 'true');
            setIsOpen(false);
          }}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-muted/50 text-muted-foreground hover:bg-muted"
        >
          ✕
        </button>
      </DialogContent>
    </Dialog>
  );
}
