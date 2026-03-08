import React, { useState, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { ChevronDown, Sparkles, RefreshCw, Leaf, AlertCircle } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { TopBar } from './TopBar';
import { generateDietPlan } from '../utils/dietPlanGenerator';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';

const workoutPlan = [
  { day: 'Monday', type: 'Strength Training', duration: '45 mins', exercises: ['Squats - 3x12', 'Lunges - 3x10', 'Push-ups - 3x8', 'Plank - 3x30s'] },
  { day: 'Tuesday', type: 'Cardio & Yoga', duration: '40 mins', exercises: ['Brisk walking - 20 mins', 'Sun Salutation - 5 rounds', 'Pranayama - 10 mins'] },
  { day: 'Wednesday', type: 'HIIT Workout', duration: '30 mins', exercises: ['Burpees - 3x10', 'Mountain climbers - 3x15', 'Jump squats - 3x12'] },
  { day: 'Thursday', type: 'Yoga & Stretching', duration: '35 mins', exercises: ['Butterfly pose - 3x1min', 'Cat-cow stretch - 10 reps', 'Child\'s pose - 3x1min'] },
  { day: 'Friday', type: 'Strength Training', duration: '45 mins', exercises: ['Deadlifts - 3x10', 'Shoulder press - 3x12', 'Glute bridges - 3x15'] },
];

export function PlansScreen() {
  const { healthProfile } = useApp();
  const [dietPlan, setDietPlan] = useState(() => generateDietPlan());
  const [openDays, setOpenDays] = useState<string[]>(['Monday']);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const toggleDay = (day: string) => setOpenDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => { setDietPlan(generateDietPlan(new Date())); setIsRegenerating(false); toast.success('New diet plan generated! 🥗'); }, 1000);
  };

  // Personalized diet tips based on health profile
  const dietTips = useMemo(() => {
    const tips: { emoji: string; text: string }[] = [];
    if (healthProfile?.hasPCOS === 'yes') {
      tips.push({ emoji: '🫘', text: 'Focus on low-GI foods to manage insulin resistance' });
      tips.push({ emoji: '🥑', text: 'Include healthy fats like avocado, nuts & olive oil' });
    }
    if (healthProfile?.concerns?.includes('Weight Management')) {
      tips.push({ emoji: '🍽️', text: 'Practice portion control — use smaller plates' });
      tips.push({ emoji: '⏰', text: 'Try 14:10 intermittent fasting if doctor approves' });
    }
    if (healthProfile?.concerns?.includes('Hormonal Balance')) {
      tips.push({ emoji: '🌿', text: 'Add flaxseeds & turmeric for hormone support' });
    }
    if (tips.length === 0) {
      tips.push({ emoji: '🥗', text: 'Eat a rainbow — include 5 servings of fruits & veggies' });
      tips.push({ emoji: '💧', text: 'Drink water 30 min before meals for better digestion' });
    }
    return tips;
  }, [healthProfile]);

  return (
    <div className="pb-24">
      <TopBar title="Personalized Plans" subtitle="AI-curated diet and workout plans" />
      <div className="px-6 space-y-6">
        <Card className="p-5 rounded-3xl border-none bg-gradient-to-br from-primary/10 to-secondary/10 shadow-sm overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="flex-1"><div className="flex items-center gap-2 mb-2"><Sparkles className="w-5 h-5 text-primary" /><h3 className="text-foreground font-semibold">Your Plans</h3></div>
              <p className="text-sm text-muted-foreground">Tailored for PCOS management and your lifestyle</p></div>
            <ImageWithFallback src="https://images.unsplash.com/photo-1642339800099-921df1a0a958?w=200" alt="Healthy food" className="w-20 h-20 rounded-2xl object-cover" />
          </div>
        </Card>
        <Tabs defaultValue="diet" className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-12 bg-muted/50 rounded-2xl p-1">
            <TabsTrigger value="diet" className="rounded-xl">🥗 Diet Plan</TabsTrigger>
            <TabsTrigger value="workout" className="rounded-xl">💪 Workout Plan</TabsTrigger>
          </TabsList>
          <TabsContent value="diet" className="mt-6 space-y-4">
            {/* Personalized Diet Tips */}
            {dietTips.length > 0 && (
              <Card className="p-4 rounded-2xl border-0 shadow-sm bg-mint/10">
                <div className="flex items-center gap-2 mb-2">
                  <Leaf className="w-4 h-4 text-primary" />
                  <h4 className="text-xs font-bold text-foreground">Personalized Tips</h4>
                </div>
                <div className="space-y-1.5">
                  {dietTips.map((tip, i) => (
                    <p key={i} className="text-[11px] text-muted-foreground">
                      {tip.emoji} {tip.text}
                    </p>
                  ))}
                </div>
              </Card>
            )}
            {dietPlan.map(dayPlan => (
              <Collapsible key={dayPlan.day} open={openDays.includes(dayPlan.day)} onOpenChange={() => toggleDay(dayPlan.day)}>
                <Card className="rounded-3xl border-none shadow-sm overflow-hidden">
                  <CollapsibleTrigger className="w-full p-5 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center"><span className="text-xl">🍽️</span></div>
                      <div className="text-left"><h4 className="text-foreground font-medium">{dayPlan.day}</h4><p className="text-xs text-muted-foreground">3 meals planned</p></div></div>
                    <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${openDays.includes(dayPlan.day) ? 'rotate-180' : ''}`} />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-5 pb-5 space-y-4">
                      {[{ label: '🌅 Breakfast', items: dayPlan.meals.breakfast }, { label: '☀️ Lunch', items: dayPlan.meals.lunch }, { label: '🌙 Dinner', items: dayPlan.meals.dinner }].map(meal => (
                        <div key={meal.label} className="bg-muted/30 rounded-2xl p-4">
                          <p className="mb-2 flex items-center gap-2 text-foreground font-medium">{meal.label}</p>
                          <ul className="space-y-1">{meal.items.map((item, i) => <li key={i} className="text-sm text-muted-foreground pl-4">• {item}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
            <Button onClick={handleRegenerate} disabled={isRegenerating} className="w-full rounded-2xl bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90 h-12">
              <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />{isRegenerating ? 'Generating...' : 'Regenerate Diet Plan'}
            </Button>
          </TabsContent>
          <TabsContent value="workout" className="mt-6 space-y-4">
            {workoutPlan.map(dayPlan => (
              <Card key={dayPlan.day} className="p-5 rounded-3xl border-none shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center flex-shrink-0"><span className="text-2xl">💪</span></div>
                  <div className="flex-1"><h4 className="text-foreground font-medium">{dayPlan.day}</h4><p className="text-sm text-muted-foreground">{dayPlan.type}</p><p className="text-xs text-muted-foreground mt-1">⏱️ {dayPlan.duration}</p></div>
                </div>
                <div className="bg-muted/30 rounded-2xl p-4"><p className="text-sm mb-3 text-foreground font-medium">Exercises</p>
                  <ul className="space-y-2">{dayPlan.exercises.map((ex, i) => <li key={i} className="text-sm text-muted-foreground flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />{ex}</li>)}</ul>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
