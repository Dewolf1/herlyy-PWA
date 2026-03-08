import React, { useState } from 'react';
import { TopBar } from './TopBar';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { CheckCircle2, Circle, AlertCircle, Brain, TrendingUp, Activity } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { predictPCOSRisk } from '../utils/randomForest';

interface Question {
  id: string;
  question: string;
  category: 'menstrual' | 'physical' | 'metabolic' | 'lifestyle';
  type: 'single' | 'multiple';
  options: Array<{ value: string; label: string; score: number }>;
}

const questions: Question[] = [
  { id: 'q1', question: 'How regular is your menstrual cycle?', category: 'menstrual', type: 'single', options: [{ value: 'regular', label: 'Very regular (every 21-35 days)', score: 0 }, { value: 'irregular', label: 'Somewhat irregular (varies by 7+ days)', score: 2 }, { value: 'very-irregular', label: 'Very irregular or absent for 3+ months', score: 4 }] },
  { id: 'q2', question: 'Have you experienced absence of periods for 3+ months?', category: 'menstrual', type: 'single', options: [{ value: 'no', label: 'No, never', score: 0 }, { value: 'once', label: 'Yes, once or twice', score: 2 }, { value: 'frequent', label: 'Yes, frequently', score: 4 }] },
  { id: 'q3', question: 'Do you experience excessive hair growth (hirsutism)?', category: 'physical', type: 'single', options: [{ value: 'no', label: 'No unusual hair growth', score: 0 }, { value: 'mild', label: 'Mild (upper lip, chin)', score: 2 }, { value: 'moderate', label: 'Moderate to severe (face, chest, back)', score: 4 }] },
  { id: 'q4', question: 'Do you struggle with acne or oily skin?', category: 'physical', type: 'single', options: [{ value: 'no', label: 'No, clear skin', score: 0 }, { value: 'occasional', label: 'Occasional breakouts', score: 1 }, { value: 'persistent', label: 'Persistent acne', score: 3 }] },
  { id: 'q5', question: 'Have you experienced unexplained weight gain?', category: 'metabolic', type: 'single', options: [{ value: 'no', label: 'No significant weight changes', score: 0 }, { value: 'some', label: 'Some weight gain (2-5 kg)', score: 2 }, { value: 'significant', label: 'Significant weight gain (5+ kg)', score: 3 }] },
  { id: 'q6', question: 'Do you experience hair thinning or hair loss?', category: 'physical', type: 'single', options: [{ value: 'no', label: 'No hair thinning', score: 0 }, { value: 'mild', label: 'Mild thinning', score: 2 }, { value: 'noticeable', label: 'Noticeable hair loss', score: 3 }] },
  { id: 'q7', question: 'Do you have darkened skin patches?', category: 'physical', type: 'single', options: [{ value: 'no', label: 'No dark patches', score: 0 }, { value: 'yes', label: 'Yes, on neck, armpits, or groin', score: 3 }] },
  { id: 'q8', question: 'Have you been diagnosed with insulin resistance?', category: 'metabolic', type: 'single', options: [{ value: 'no', label: 'No', score: 0 }, { value: 'suspected', label: 'Suspected but not confirmed', score: 2 }, { value: 'diagnosed', label: 'Yes, diagnosed', score: 4 }] },
  { id: 'q9', question: 'Family history of PCOS, diabetes, or thyroid issues?', category: 'metabolic', type: 'single', options: [{ value: 'no', label: 'No family history', score: 0 }, { value: 'distant', label: 'Distant relatives', score: 1 }, { value: 'immediate', label: 'Immediate family', score: 3 }] },
  { id: 'q10', question: 'How would you describe your stress levels?', category: 'lifestyle', type: 'single', options: [{ value: 'low', label: 'Low, well-managed', score: 0 }, { value: 'moderate', label: 'Moderate', score: 1 }, { value: 'high', label: 'High, constantly stressed', score: 2 }] },
  { id: 'q11', question: 'How often do you exercise?', category: 'lifestyle', type: 'single', options: [{ value: 'regular', label: '3+ times per week', score: 0 }, { value: 'occasional', label: '1-2 times per week', score: 1 }, { value: 'sedentary', label: 'Rarely or never', score: 2 }] },
  { id: 'q12', question: 'How would you describe your diet?', category: 'lifestyle', type: 'single', options: [{ value: 'healthy', label: 'Balanced, whole foods', score: 0 }, { value: 'moderate', label: 'Mix of healthy and processed', score: 1 }, { value: 'unhealthy', label: 'Frequent processed foods', score: 2 }] },
];

export function AssessmentScreen() {
  const { saveAssessment } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const totalQuestions = questions.length;
  const progress = ((currentStep + 1) / totalQuestions) * 100;

  const handleAnswer = (questionId: string, value: string) => { setAnswers(prev => ({ ...prev, [questionId]: value })); };
  const handleNext = () => {
    if (!answers[questions[currentStep].id]) { toast.error('Please select an answer'); return; }
    if (currentStep < totalQuestions - 1) setCurrentStep(prev => prev + 1);
    else calculateResults();
  };
  const handlePrevious = () => { if (currentStep > 0) setCurrentStep(prev => prev - 1); };

  const calculateResults = () => {
    const prediction = predictPCOSRisk(answers, questions);
    saveAssessment({ date: new Date().toISOString(), score: Math.round(prediction.riskScore), maxScore: 100, percentage: prediction.riskScore, riskLevel: prediction.riskLevel, answers });
    setShowResults(true);
    toast.success(`Assessment completed with ${Math.round(prediction.confidence)}% confidence! 🎯`);
  };

  const getRecommendations = () => {
    const recs = [];
    const score = questions.reduce((sum, q) => { const a = answers[q.id]; const o = q.options.find(o => o.value === a); return sum + (o?.score || 0); }, 0);
    if (score > 20) recs.push({ icon: '🏥', title: 'Consult a Healthcare Provider', description: 'Based on your symptoms, we recommend consulting with a specialist.' });
    if (answers.q11 === 'sedentary') recs.push({ icon: '💪', title: 'Increase Physical Activity', description: 'Aim for 150 minutes of moderate exercise per week.' });
    if (answers.q10 === 'high') recs.push({ icon: '🧘‍♀️', title: 'Manage Stress', description: 'Practice yoga, meditation, or deep breathing.' });
    recs.push({ icon: '📊', title: 'Track Your Symptoms', description: 'Use Sakhi to consistently track your cycle and symptoms.' });
    return recs;
  };

  if (showResults) {
    const score = questions.reduce((sum, q) => { const a = answers[q.id]; const o = q.options.find(o => o.value === a); return sum + (o?.score || 0); }, 0);
    const maxScore = questions.reduce((sum, q) => sum + Math.max(...q.options.map(o => o.score)), 0);
    const pct = (score / maxScore) * 100;
    const riskLevel = pct <= 30 ? 'Low Risk' : pct <= 60 ? 'Moderate Risk' : 'High Risk';
    const riskColor = pct <= 30 ? 'text-green-600' : pct <= 60 ? 'text-orange-500' : 'text-destructive';
    const riskEmoji = pct <= 30 ? '✅' : pct <= 60 ? '⚠️' : '🔴';

    return (
      <div className="pb-24">
        <TopBar title="Assessment Results" backButton />
        <div className="px-6 space-y-6 pt-6">
          <Card className="p-8 rounded-3xl border-none shadow-lg text-center bg-gradient-to-br from-primary/10 to-secondary/10">
            <div className="w-20 h-20 rounded-full bg-card mx-auto mb-4 flex items-center justify-center shadow-md"><span className="text-4xl">{riskEmoji}</span></div>
            <h2 className="mb-2 text-foreground">Your PCOS Risk Assessment</h2>
            <p className={`${riskColor} mb-4 font-semibold`}>{riskLevel}</p>
            <div className="mb-6"><div className="text-5xl text-foreground mb-2">{Math.round(pct)}%</div><p className="text-sm text-muted-foreground">Risk Score: {score} / {maxScore}</p></div>
          </Card>
          <div>
            <h3 className="mb-4 text-foreground font-semibold">Recommendations</h3>
            <div className="space-y-3">
              {getRecommendations().map((rec, i) => (
                <Card key={i} className="p-4 rounded-2xl border-none shadow-sm">
                  <div className="flex gap-3"><div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><span className="text-xl">{rec.icon}</span></div>
                    <div><h4 className="mb-1 text-foreground font-medium">{rec.title}</h4><p className="text-sm text-muted-foreground">{rec.description}</p></div></div>
                </Card>
              ))}
            </div>
          </div>
          <Card className="p-4 rounded-2xl border-none bg-muted/50">
            <div className="flex gap-3"><AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">This assessment is for informational purposes only and does not replace professional medical advice.</p></div>
          </Card>
          <Button className="w-full rounded-full h-12" onClick={() => { setShowResults(false); setCurrentStep(0); setAnswers({}); }}>Take Assessment Again</Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];
  return (
    <div className="pb-24">
      <TopBar title="PCOS Assessment" subtitle={`Question ${currentStep + 1} of ${totalQuestions}`} backButton />
      <div className="px-6 space-y-6 pt-6">
        <div>
          <div className="flex items-center justify-between mb-2"><span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span><span className="text-sm text-foreground">{currentStep + 1}/{totalQuestions}</span></div>
          <Progress value={progress} className="h-2" />
        </div>
        <Card className="p-6 rounded-3xl border-none shadow-lg bg-gradient-to-br from-card to-muted/30">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 mb-4"><Brain className="w-4 h-4 text-primary" /><span className="text-xs text-primary capitalize">{currentQuestion.category}</span></div>
            <h3 className="mb-2 text-foreground font-semibold">{currentQuestion.question}</h3>
            <p className="text-sm text-muted-foreground">Select the option that best describes your situation</p>
          </div>
          <div className="space-y-3">
            {currentQuestion.options.map(option => {
              const isSelected = answers[currentQuestion.id] === option.value;
              return (
                <button key={option.value} onClick={() => handleAnswer(currentQuestion.id, option.value)}
                  className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${isSelected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={isSelected ? 'text-primary' : 'text-muted-foreground'}>{isSelected ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}</div>
                    <span className={isSelected ? 'text-foreground' : 'text-muted-foreground'}>{option.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
        <div className="flex gap-3">
          {currentStep > 0 && <Button variant="outline" onClick={handlePrevious} className="flex-1 rounded-full h-12">Previous</Button>}
          <Button onClick={handleNext} className="flex-1 rounded-full h-12" disabled={!answers[currentQuestion.id]}>{currentStep === totalQuestions - 1 ? 'View Results' : 'Next'}</Button>
        </div>
      </div>
    </div>
  );
}
