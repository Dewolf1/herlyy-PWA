import { CyclePhase, HormoneState, PatternResult } from './hormoneEngine';

export function generateDailyInsights(cycleDay: number, phase: CyclePhase, hormones: HormoneState, patterns: PatternResult[]): string[] {
  const insights: string[] = [];

  // Phase insight
  if (phase === 'follicular') {
    insights.push("Estrogen is rising! You might notice a steady increase in energy and mental clarity today.");
  } else if (phase === 'ovulation') {
    insights.push("Estrogen and testosterone are peaking. This is your most social, energetic, and confident time of the month.");
  } else if (phase === 'luteal') {
    insights.push("Progesterone is dominant. You might feel more introverted, and your body is naturally craving more rest and calories.");
  } else if (phase === 'menstrual') {
    insights.push("Your hormones are at their lowest point. It's totally normal to feel fatigued or need more sleep than usual.");
  }

  // Hormone insight
  if (hormones.progesterone === 'high' && hormones.estrogen === 'medium') {
    insights.push("High progesterone can sometimes slow digestion. Stay hydrated to help avoid bloating.");
  }

  // Patterns
  if (patterns.length > 0) {
    patterns.forEach(p => insights.push(p.description));
  }

  return insights;
}

export function getDailyTip(phase: CyclePhase): string {
  switch (phase) {
    case 'menstrual': return "Focus on rest and easily digestible, iron-rich foods today.";
    case 'follicular': return "Great time for high-intensity workouts and trying new things!";
    case 'ovulation': return "Your body is primed for strength training and socializing.";
    case 'luteal': return "Opt for yoga, light walking, and complex carbs to stabilize mood.";
  }
}

export function getPhaseRecommendations(phase: CyclePhase) {
  switch (phase) {
    case 'menstrual':
      return {
        diet: ['Iron-rich foods (spinach, lentils)', 'Warm, comforting meals', 'Dark chocolate (magnesium)'],
        exercise: ['Rest', 'Gentle yoga', 'Light walking'],
        wellness: ['Heating pads', 'Extra sleep', 'Journaling']
      };
    case 'follicular':
      return {
        diet: ['Fermented foods', 'Fresh salads', 'Lean proteins'],
        exercise: ['Running', 'HIIT', 'Dance'],
        wellness: ['Brainstorming', 'Learning new skills', 'Social events']
      };
    case 'ovulation':
      return {
        diet: ['Cruciferous vegetables', 'Fiber-rich foods', 'Antioxidants'],
        exercise: ['Strength training', 'Group fitness classes', 'High energy workouts'],
        wellness: ['Networking', 'Important meetings', 'Date nights']
      };
    case 'luteal':
      return {
        diet: ['Complex carbs (sweet potatoes)', 'Magnesium-rich foods', 'Root vegetables'],
        exercise: ['Pilates', 'Strength maintenance', 'Swimming'],
        wellness: ['Decluttering', 'Self-care routines', 'Quiet evenings']
      };
  }
}
