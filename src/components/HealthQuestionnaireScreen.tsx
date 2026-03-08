import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { ChevronRight, ChevronLeft, Calendar, Activity, Baby, Ruler, Scale, Heart } from 'lucide-react';
import { HealthProfile } from '../contexts/AppContext';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarPicker } from './ui/calendar';
import { cn } from '@/lib/utils';

interface Props {
  onComplete: (profile: HealthProfile) => void;
  onSkip: () => void;
}

interface StepConfig {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

const steps: StepConfig[] = [
  { icon: <Calendar className="w-8 h-8" />, title: 'Last Period Date', subtitle: 'When did your last period start?' },
  { icon: <Heart className="w-8 h-8" />, title: 'PCOS Status', subtitle: 'Have you been diagnosed with PCOS?' },
  { icon: <Activity className="w-8 h-8" />, title: 'Cycle Regularity', subtitle: 'How regular are your periods?' },
  { icon: <Baby className="w-8 h-8" />, title: 'Fertility Goal', subtitle: 'Are you trying to conceive?' },
  { icon: <Scale className="w-8 h-8" />, title: 'Body Metrics', subtitle: 'Your weight and height help us personalize' },
  { icon: <Heart className="w-8 h-8" />, title: 'Your Concerns', subtitle: 'What matters most to you?' },
];

const concernOptions = ['Weight Management', 'Acne & Skin', 'Hair Loss', 'Irregular Periods', 'Fertility', 'Mood & Anxiety', 'Fatigue', 'Hormonal Balance'];

export function HealthQuestionnaireScreen({ onComplete, onSkip }: Props) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [profile, setProfile] = useState<HealthProfile>({});
  const [periodDate, setPeriodDate] = useState<Date | undefined>();

  const totalSteps = steps.length;
  const current = steps[step];

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setDirection(1);
      setStep(step + 1);
    } else {
      onComplete({ ...profile, lastPeriodDate: periodDate?.toISOString() });
    }
  };

  const handlePrev = () => {
    if (step > 0) { setDirection(-1); setStep(step - 1); }
  };

  const selectOption = (key: keyof HealthProfile, value: any) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const toggleConcern = (concern: string) => {
    setProfile(prev => {
      const current = prev.concerns || [];
      return { ...prev, concerns: current.includes(concern) ? current.filter(c => c !== concern) : [...current, concern] };
    });
  };

  const OptionButton = ({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) => (
    <motion.button whileTap={{ scale: 0.95 }} onClick={onClick}
      className={`w-full p-4 rounded-2xl text-left font-medium transition-all ${
        selected ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-foreground hover:bg-muted/80'
      }`}>
      {label}
    </motion.button>
  );

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full h-14 rounded-2xl justify-start text-left font-normal text-base", !periodDate && "text-muted-foreground")}>
                  <Calendar className="mr-3 h-5 w-5" />
                  {periodDate ? format(periodDate, 'PPP') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <CalendarPicker mode="single" selected={periodDate} onSelect={setPeriodDate}
                  disabled={(date) => date > new Date()} initialFocus className={cn("p-3 pointer-events-auto")} />
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground text-center">This helps predict your upcoming cycles</p>
          </div>
        );
      case 1:
        return (
          <div className="space-y-3">
            <OptionButton label="✅ Yes, diagnosed" selected={profile.hasPCOS === 'yes'} onClick={() => selectOption('hasPCOS', 'yes')} />
            <OptionButton label="❌ No" selected={profile.hasPCOS === 'no'} onClick={() => selectOption('hasPCOS', 'no')} />
            <OptionButton label="🤔 Not sure" selected={profile.hasPCOS === 'not_sure'} onClick={() => selectOption('hasPCOS', 'not_sure')} />
          </div>
        );
      case 2:
        return (
          <div className="space-y-3">
            <OptionButton label="📅 Regular (25-35 days)" selected={profile.cycleRegularity === 'regular'} onClick={() => selectOption('cycleRegularity', 'regular')} />
            <OptionButton label="⚡ Somewhat Irregular" selected={profile.cycleRegularity === 'irregular'} onClick={() => selectOption('cycleRegularity', 'irregular')} />
            <OptionButton label="❗ Very Irregular / Absent" selected={profile.cycleRegularity === 'very_irregular'} onClick={() => selectOption('cycleRegularity', 'very_irregular')} />
          </div>
        );
      case 3:
        return (
          <div className="space-y-3">
            <OptionButton label="👶 Yes, trying to conceive" selected={profile.fertilityGoal === 'trying'} onClick={() => selectOption('fertilityGoal', 'trying')} />
            <OptionButton label="🚫 Not right now" selected={profile.fertilityGoal === 'not_trying'} onClick={() => selectOption('fertilityGoal', 'not_trying')} />
            <OptionButton label="🤷‍♀️ Not sure yet" selected={profile.fertilityGoal === 'not_sure'} onClick={() => selectOption('fertilityGoal', 'not_sure')} />
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Weight (kg)</label>
              <Input type="number" placeholder="e.g. 60" value={profile.weight || ''} 
                onChange={e => selectOption('weight', Number(e.target.value))} className="h-14 rounded-2xl text-base" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Height (cm)</label>
              <Input type="number" placeholder="e.g. 165" value={profile.height || ''}
                onChange={e => selectOption('height', Number(e.target.value))} className="h-14 rounded-2xl text-base" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Age</label>
              <Input type="number" placeholder="e.g. 25" value={profile.age || ''}
                onChange={e => selectOption('age', Number(e.target.value))} className="h-14 rounded-2xl text-base" />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-wrap gap-2">
            {concernOptions.map(concern => (
              <motion.button key={concern} whileTap={{ scale: 0.95 }} onClick={() => toggleConcern(concern)}
                className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  profile.concerns?.includes(concern) ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                }`}>
                {concern}
              </motion.button>
            ))}
            <p className="w-full text-xs text-muted-foreground mt-2 text-center">Select all that apply</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-background via-muted to-background overflow-y-auto">
      <div className="min-h-full flex flex-col p-6">
        {/* Header */}
        <div className="flex justify-between items-center pt-4 pb-2">
          <p className="text-sm font-medium text-muted-foreground">{step + 1} / {totalSteps}</p>
          <button onClick={onSkip} className="text-muted-foreground hover:text-foreground transition-colors font-medium text-sm">
            Skip All
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-muted rounded-full mb-8">
          <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${((step + 1) / totalSteps) * 100}%` }} transition={{ duration: 0.3 }} />
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div key={step}
              initial={{ opacity: 0, x: direction * 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -direction * 80 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col">
              
              <div className="text-center mb-8">
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                  {current.icon}
                </motion.div>
                <h2 className="text-2xl font-bold text-foreground mb-2">{current.title}</h2>
                <p className="text-muted-foreground">{current.subtitle}</p>
              </div>

              <Card className="p-6 rounded-3xl border-0 shadow-xl bg-card/95 backdrop-blur-xl">
                {renderStep()}
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex gap-3 pt-6 pb-4">
          {step > 0 && (
            <Button variant="outline" size="lg" onClick={handlePrev} className="rounded-full">
              <ChevronLeft className="w-5 h-5 mr-1" />Back
            </Button>
          )}
          <Button size="lg" onClick={handleNext} className="flex-1 rounded-full h-14 text-base font-semibold">
            {step === totalSteps - 1 ? "Let's Go! 🌸" : 'Continue'}
            {step < totalSteps - 1 && <ChevronRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>

        <button onClick={onSkip} className="text-xs text-muted-foreground text-center pb-4 hover:text-foreground transition-colors">
          I'll fill this later in settings
        </button>
      </div>
    </div>
  );
}
