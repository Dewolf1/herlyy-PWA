import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { ChevronRight, ChevronLeft, Calendar, Activity, Baby, Scale, Heart, Clock, Droplets, AlertCircle } from 'lucide-react';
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
  { icon: <Clock className="w-8 h-8" />, title: 'Average Cycle Length', subtitle: 'How many days is your typical cycle?' },
  { icon: <Droplets className="w-8 h-8" />, title: 'Period Duration', subtitle: 'How many days does your period usually last?' },
  { icon: <Heart className="w-8 h-8" />, title: 'PCOS Status', subtitle: 'Have you been diagnosed with PCOS?' },
  { icon: <Baby className="w-8 h-8" />, title: 'Pregnancy Status', subtitle: 'Are you currently pregnant?' },
  { icon: <Activity className="w-8 h-8" />, title: 'Cycle Regularity', subtitle: 'How regular are your periods?' },
  { icon: <Baby className="w-8 h-8" />, title: 'Fertility Goal', subtitle: 'Are you trying to conceive?' },
  { icon: <Scale className="w-8 h-8" />, title: 'Body Metrics', subtitle: 'Your weight and height help us personalize' },
  { icon: <Heart className="w-8 h-8" />, title: 'Your Concerns', subtitle: 'What matters most to you?' },
];

const concernOptions = ['Weight Management', 'Acne & Skin', 'Hair Loss', 'Irregular Periods', 'Fertility', 'Mood & Anxiety', 'Fatigue', 'Hormonal Balance', 'PCOS Symptoms', 'Pregnancy Care'];

const cycleLengthOptions = [21, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 38, 40, 45];

const pcosSymptomOptions = ['Irregular Periods', 'Weight Gain', 'Acne', 'Excess Hair Growth', 'Hair Thinning', 'Dark Patches', 'Mood Swings', 'Fatigue', 'Insulin Resistance', 'Cysts on Ovaries'];

export function HealthQuestionnaireScreen({ onComplete, onSkip }: Props) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [profile, setProfile] = useState<HealthProfile>({});
  const [periodDate, setPeriodDate] = useState<Date | undefined>();
  const [customCycleLength, setCustomCycleLength] = useState('');
  const [showCustomCycle, setShowCustomCycle] = useState(false);

  const totalSteps = steps.length;
  const current = steps[step];

  const deriveUserCategory = (p: HealthProfile): HealthProfile['userCategory'] => {
    if (p.isPregnant === 'yes') return 'pregnant';
    if (p.hasPCOS === 'yes') return 'pcos';
    if (p.fertilityGoal === 'trying') return 'fertility';
    return 'regular';
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      // Skip pregnancy-related sub-questions if not pregnant
      if (step === 4 && profile.isPregnant !== 'yes') {
        setDirection(1);
        setStep(step + 1);
        return;
      }
      setDirection(1);
      setStep(step + 1);
    } else {
      const finalProfile = {
        ...profile,
        lastPeriodDate: periodDate?.toISOString(),
        userCategory: deriveUserCategory(profile),
      };
      onComplete(finalProfile);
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

  const togglePcosSymptom = (symptom: string) => {
    setProfile(prev => {
      const current = prev.pcosSymptoms || [];
      return { ...prev, pcosSymptoms: current.includes(symptom) ? current.filter(s => s !== symptom) : [...current, symptom] };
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
      case 0: // Last Period Date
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

      case 1: // Average Cycle Length
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {cycleLengthOptions.map(days => (
                <motion.button key={days} whileTap={{ scale: 0.95 }} onClick={() => { selectOption('averageCycleLength', days); setShowCustomCycle(false); }}
                  className={`p-3 rounded-xl text-center font-semibold transition-all ${
                    profile.averageCycleLength === days && !showCustomCycle
                      ? 'bg-primary text-primary-foreground shadow-lg'
                      : 'bg-muted text-foreground hover:bg-muted/80'
                  }`}>
                  {days}
                </motion.button>
              ))}
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowCustomCycle(true)}
                className={`p-3 rounded-xl text-center font-semibold transition-all ${
                  showCustomCycle ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-foreground hover:bg-muted/80'
                }`}>
                Other
              </motion.button>
            </div>
            {showCustomCycle && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <Input type="number" placeholder="Enter days (e.g. 34)" value={customCycleLength}
                  onChange={e => { setCustomCycleLength(e.target.value); selectOption('averageCycleLength', Number(e.target.value)); }}
                  className="h-14 rounded-2xl text-base" min={15} max={60} />
              </motion.div>
            )}
            <p className="text-xs text-muted-foreground text-center">
              {profile.averageCycleLength ? `Selected: ${profile.averageCycleLength} days` : 'Most cycles are 25-35 days'}
            </p>
          </div>
        );

      case 2: // Period Duration
        return (
          <div className="space-y-3">
            <OptionButton label="💧 2-3 days (Light)" selected={profile.averagePeriodDuration === 3} onClick={() => { selectOption('averagePeriodDuration', 3); selectOption('menstrualFlow', 'light'); }} />
            <OptionButton label="🩸 4-5 days (Moderate)" selected={profile.averagePeriodDuration === 5} onClick={() => { selectOption('averagePeriodDuration', 5); selectOption('menstrualFlow', 'moderate'); }} />
            <OptionButton label="🔴 6-7 days (Heavy)" selected={profile.averagePeriodDuration === 7} onClick={() => { selectOption('averagePeriodDuration', 7); selectOption('menstrualFlow', 'heavy'); }} />
            <OptionButton label="⚠️ 7+ days (Very Heavy)" selected={profile.averagePeriodDuration === 8} onClick={() => { selectOption('averagePeriodDuration', 8); selectOption('menstrualFlow', 'heavy'); }} />
          </div>
        );

      case 3: // PCOS Status
        return (
          <div className="space-y-3">
            <OptionButton label="✅ Yes, diagnosed" selected={profile.hasPCOS === 'yes'} onClick={() => selectOption('hasPCOS', 'yes')} />
            <OptionButton label="❌ No" selected={profile.hasPCOS === 'no'} onClick={() => selectOption('hasPCOS', 'no')} />
            <OptionButton label="🤔 Not sure" selected={profile.hasPCOS === 'not_sure'} onClick={() => selectOption('hasPCOS', 'not_sure')} />
            {profile.hasPCOS === 'yes' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-4 space-y-2">
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-primary" /> Select your PCOS symptoms:
                </p>
                <div className="flex flex-wrap gap-2">
                  {pcosSymptomOptions.map(symptom => (
                    <motion.button key={symptom} whileTap={{ scale: 0.95 }} onClick={() => togglePcosSymptom(symptom)}
                      className={`px-3 py-2 rounded-full text-xs font-medium transition-all ${
                        profile.pcosSymptoms?.includes(symptom) ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                      }`}>
                      {symptom}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        );

      case 4: // Pregnancy Status
        return (
          <div className="space-y-3">
            <OptionButton label="🤰 Yes, I'm pregnant" selected={profile.isPregnant === 'yes'} onClick={() => selectOption('isPregnant', 'yes')} />
            <OptionButton label="❌ No" selected={profile.isPregnant === 'no'} onClick={() => selectOption('isPregnant', 'no')} />
            <OptionButton label="🤔 Not sure" selected={profile.isPregnant === 'not_sure'} onClick={() => selectOption('isPregnant', 'not_sure')} />
            {profile.isPregnant === 'yes' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-4 space-y-2">
                <label className="text-sm font-medium text-foreground">How many weeks pregnant?</label>
                <Input type="number" placeholder="e.g. 12" value={profile.pregnancyWeek || ''}
                  onChange={e => selectOption('pregnancyWeek', Number(e.target.value))}
                  className="h-14 rounded-2xl text-base" min={1} max={42} />
              </motion.div>
            )}
          </div>
        );

      case 5: // Cycle Regularity
        return (
          <div className="space-y-3">
            <OptionButton label="📅 Regular (25-35 days)" selected={profile.cycleRegularity === 'regular'} onClick={() => selectOption('cycleRegularity', 'regular')} />
            <OptionButton label="⚡ Somewhat Irregular" selected={profile.cycleRegularity === 'irregular'} onClick={() => selectOption('cycleRegularity', 'irregular')} />
            <OptionButton label="❗ Very Irregular / Absent" selected={profile.cycleRegularity === 'very_irregular'} onClick={() => selectOption('cycleRegularity', 'very_irregular')} />
          </div>
        );

      case 6: // Fertility Goal
        return (
          <div className="space-y-3">
            <OptionButton label="👶 Yes, trying to conceive" selected={profile.fertilityGoal === 'trying'} onClick={() => selectOption('fertilityGoal', 'trying')} />
            <OptionButton label="🚫 Not right now" selected={profile.fertilityGoal === 'not_trying'} onClick={() => selectOption('fertilityGoal', 'not_trying')} />
            <OptionButton label="🤷‍♀️ Not sure yet" selected={profile.fertilityGoal === 'not_sure'} onClick={() => selectOption('fertilityGoal', 'not_sure')} />
          </div>
        );

      case 7: // Body Metrics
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

      case 8: // Concerns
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
