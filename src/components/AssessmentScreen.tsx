import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TopBar } from './TopBar';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import {
  CheckCircle2, Circle, AlertCircle, Brain, Heart, Baby,
  Stethoscope, ChevronRight, ArrowLeft, FileText, Phone,
  Activity, Sparkles, Shield, TrendingUp, Calendar
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { predictPCOSRisk } from '../utils/randomForest';

interface Question {
  id: string;
  question: string;
  category: string;
  options: Array<{ value: string; label: string; score: number }>;
}

const pcosQuestions: Question[] = [
  { id: 'q1', question: 'How regular is your menstrual cycle?', category: 'Menstrual Health', options: [{ value: 'regular', label: 'Very regular (every 21-35 days)', score: 0 }, { value: 'irregular', label: 'Somewhat irregular (varies by 7+ days)', score: 2 }, { value: 'very-irregular', label: 'Very irregular or absent for 3+ months', score: 4 }] },
  { id: 'q2', question: 'Have you experienced absence of periods for 3+ months?', category: 'Menstrual Health', options: [{ value: 'no', label: 'No, never', score: 0 }, { value: 'once', label: 'Yes, once or twice', score: 2 }, { value: 'frequent', label: 'Yes, frequently', score: 4 }] },
  { id: 'q3', question: 'Do you experience excessive hair growth (hirsutism)?', category: 'Hormonal Signs', options: [{ value: 'no', label: 'No unusual hair growth', score: 0 }, { value: 'mild', label: 'Mild (upper lip, chin)', score: 2 }, { value: 'moderate', label: 'Moderate to severe (face, chest, back)', score: 4 }] },
  { id: 'q4', question: 'Do you struggle with persistent acne or oily skin?', category: 'Hormonal Signs', options: [{ value: 'no', label: 'No, clear skin', score: 0 }, { value: 'occasional', label: 'Occasional breakouts', score: 1 }, { value: 'persistent', label: 'Persistent, hormonal acne', score: 3 }] },
  { id: 'q5', question: 'Have you experienced unexplained weight gain?', category: 'Metabolic Health', options: [{ value: 'no', label: 'No significant weight changes', score: 0 }, { value: 'some', label: 'Some weight gain (2-5 kg)', score: 2 }, { value: 'significant', label: 'Significant weight gain (5+ kg)', score: 3 }] },
  { id: 'q6', question: 'Do you experience hair thinning or hair loss?', category: 'Hormonal Signs', options: [{ value: 'no', label: 'No hair thinning', score: 0 }, { value: 'mild', label: 'Mild thinning at parting', score: 2 }, { value: 'noticeable', label: 'Noticeable hair loss', score: 3 }] },
  { id: 'q7', question: 'Do you have darkened skin patches (acanthosis nigricans)?', category: 'Metabolic Health', options: [{ value: 'no', label: 'No dark patches', score: 0 }, { value: 'yes', label: 'Yes, on neck, armpits, or groin', score: 3 }] },
  { id: 'q8', question: 'Have you been diagnosed with insulin resistance or pre-diabetes?', category: 'Metabolic Health', options: [{ value: 'no', label: 'No', score: 0 }, { value: 'suspected', label: 'Suspected but not confirmed', score: 2 }, { value: 'diagnosed', label: 'Yes, diagnosed', score: 4 }] },
  { id: 'q9', question: 'Family history of PCOS, diabetes, or thyroid issues?', category: 'Family History', options: [{ value: 'no', label: 'No family history', score: 0 }, { value: 'distant', label: 'Distant relatives', score: 1 }, { value: 'immediate', label: 'Immediate family (mother/sister)', score: 3 }] },
  { id: 'q10', question: 'How would you rate your stress levels?', category: 'Lifestyle', options: [{ value: 'low', label: 'Low, well-managed', score: 0 }, { value: 'moderate', label: 'Moderate stress', score: 1 }, { value: 'high', label: 'High, constantly stressed', score: 2 }] },
  { id: 'q11', question: 'How often do you exercise?', category: 'Lifestyle', options: [{ value: 'regular', label: '3+ times per week', score: 0 }, { value: 'occasional', label: '1-2 times per week', score: 1 }, { value: 'sedentary', label: 'Rarely or never', score: 2 }] },
  { id: 'q12', question: 'How would you describe your diet?', category: 'Lifestyle', options: [{ value: 'healthy', label: 'Balanced, whole foods', score: 0 }, { value: 'moderate', label: 'Mix of healthy and processed', score: 1 }, { value: 'unhealthy', label: 'Frequent processed/sugary foods', score: 2 }] },
];

const fertilityQuestions: Question[] = [
  { id: 'f1', question: 'How long have you been trying to conceive?', category: 'Fertility History', options: [{ value: 'not-trying', label: 'Not currently trying', score: 0 }, { value: 'less-6', label: 'Less than 6 months', score: 1 }, { value: '6-12', label: '6-12 months', score: 2 }, { value: 'over-12', label: 'Over 12 months', score: 4 }] },
  { id: 'f2', question: 'How regular are your menstrual cycles?', category: 'Cycle Health', options: [{ value: 'regular', label: 'Regular (21-35 days)', score: 0 }, { value: 'somewhat', label: 'Somewhat irregular', score: 2 }, { value: 'very-irregular', label: 'Very irregular or absent', score: 4 }] },
  { id: 'f3', question: 'Do you track your ovulation?', category: 'Cycle Health', options: [{ value: 'yes-confirmed', label: 'Yes, with OPK/BBT — I ovulate', score: 0 }, { value: 'yes-no-ovulation', label: 'Yes, but I don\'t seem to ovulate', score: 4 }, { value: 'no', label: 'No, I don\'t track', score: 1 }] },
  { id: 'f4', question: 'Have you been diagnosed with any reproductive conditions?', category: 'Medical History', options: [{ value: 'none', label: 'No conditions', score: 0 }, { value: 'pcos', label: 'PCOS', score: 3 }, { value: 'endo', label: 'Endometriosis', score: 3 }, { value: 'other', label: 'Other reproductive condition', score: 2 }] },
  { id: 'f5', question: 'Have you had any previous pregnancies?', category: 'Fertility History', options: [{ value: 'yes-successful', label: 'Yes, successful pregnancy', score: 0 }, { value: 'miscarriage', label: 'Yes, but had miscarriage(s)', score: 3 }, { value: 'no', label: 'No previous pregnancies', score: 1 }] },
  { id: 'f6', question: 'What is your age range?', category: 'Personal', options: [{ value: 'under-30', label: 'Under 30', score: 0 }, { value: '30-35', label: '30-35', score: 1 }, { value: '35-40', label: '35-40', score: 3 }, { value: 'over-40', label: 'Over 40', score: 4 }] },
  { id: 'f7', question: 'How would you describe your weight?', category: 'Lifestyle', options: [{ value: 'healthy', label: 'Healthy BMI range', score: 0 }, { value: 'underweight', label: 'Underweight', score: 2 }, { value: 'overweight', label: 'Overweight', score: 2 }, { value: 'obese', label: 'Significantly overweight', score: 3 }] },
  { id: 'f8', question: 'Do you experience painful periods?', category: 'Cycle Health', options: [{ value: 'no', label: 'Mild or no pain', score: 0 }, { value: 'moderate', label: 'Moderate pain, manageable', score: 1 }, { value: 'severe', label: 'Severe pain affecting daily life', score: 3 }] },
  { id: 'f9', question: 'Have you had any hormonal blood tests done?', category: 'Medical History', options: [{ value: 'normal', label: 'Yes, results were normal', score: 0 }, { value: 'abnormal', label: 'Yes, some were abnormal', score: 3 }, { value: 'no', label: 'No, haven\'t tested', score: 1 }] },
  { id: 'f10', question: 'How is your partner\'s fertility status?', category: 'Partner', options: [{ value: 'tested-normal', label: 'Tested, normal results', score: 0 }, { value: 'issues', label: 'Known issues', score: 3 }, { value: 'not-tested', label: 'Not tested', score: 1 }, { value: 'no-partner', label: 'N/A', score: 0 }] },
];

type AssessmentType = 'pcos' | 'fertility';
type ViewState = 'select' | 'quiz' | 'results';

const specialistsByType: Record<AssessmentType, { name: string; specialty: string; avatar: string; available: string }[]> = {
  pcos: [
    { name: 'Dr. Priya Sharma', specialty: 'Endocrinologist — PCOS Specialist', avatar: '👩‍⚕️', available: 'Available today' },
    { name: 'Dr. Kavitha Rao', specialty: 'Gynecologist — Hormonal Health', avatar: '👩‍⚕️', available: 'Next available: Tomorrow' },
  ],
  fertility: [
    { name: 'Dr. Anita Desai', specialty: 'Reproductive Endocrinologist', avatar: '👩‍⚕️', available: 'Available today' },
    { name: 'Dr. Meera Gupta', specialty: 'Fertility Specialist — IVF Expert', avatar: '👩‍⚕️', available: 'Next available: Wed' },
  ],
};

export function AssessmentScreen() {
  const { saveAssessment } = useApp();
  const [view, setView] = useState<ViewState>('select');
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('pcos');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [resultData, setResultData] = useState<any>(null);

  const questions = assessmentType === 'pcos' ? pcosQuestions : fertilityQuestions;
  const totalQuestions = questions.length;
  const progress = ((currentStep + 1) / totalQuestions) * 100;

  const startAssessment = (type: AssessmentType) => {
    setAssessmentType(type);
    setCurrentStep(0);
    setAnswers({});
    setResultData(null);
    setView('quiz');
  };

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (!answers[questions[currentStep].id]) { toast.error('Please select an answer'); return; }
    if (currentStep < totalQuestions - 1) setCurrentStep(prev => prev + 1);
    else calculateResults();
  };

  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const calculateResults = () => {
    const score = questions.reduce((sum, q) => {
      const a = answers[q.id];
      const o = q.options.find(o => o.value === a);
      return sum + (o?.score || 0);
    }, 0);
    const maxScore = questions.reduce((sum, q) => sum + Math.max(...q.options.map(o => o.score)), 0);
    const pct = (score / maxScore) * 100;
    const riskLevel: 'low' | 'moderate' | 'high' = pct <= 30 ? 'low' : pct <= 60 ? 'moderate' : 'high';

    const result = { score, maxScore, pct, riskLevel };
    setResultData(result);

    if (assessmentType === 'pcos') {
      const prediction = predictPCOSRisk(answers, questions as any);
      saveAssessment({
        date: new Date().toISOString(), score: Math.round(prediction.riskScore),
        maxScore: 100, percentage: prediction.riskScore, riskLevel: prediction.riskLevel, answers,
      });
    } else {
      saveAssessment({
        date: new Date().toISOString(), score, maxScore,
        percentage: pct, riskLevel, answers,
      });
    }

    setView('results');
    toast.success('Assessment completed! 🎯');
  };

  const getRecommendations = () => {
    if (assessmentType === 'pcos') {
      const recs = [];
      if (resultData.pct > 60) recs.push({ icon: '🏥', text: 'Consult an endocrinologist for comprehensive hormone testing' });
      if (resultData.pct > 30) recs.push({ icon: '🩸', text: 'Get blood work done: LH, FSH, testosterone, insulin, AMH' });
      if (answers.q5 === 'significant') recs.push({ icon: '🥗', text: 'Follow a low-GI, anti-inflammatory diet for weight management' });
      if (answers.q11 === 'sedentary') recs.push({ icon: '💪', text: 'Start with 30 min walks daily, progressing to strength training' });
      if (answers.q10 === 'high') recs.push({ icon: '🧘', text: 'Practice daily meditation or yoga to lower cortisol levels' });
      if (answers.q8 !== 'no') recs.push({ icon: '💊', text: 'Discuss Metformin or Inositol supplementation with your doctor' });
      recs.push({ icon: '📊', text: 'Track your cycle, symptoms, and weight consistently in Herlyy' });
      recs.push({ icon: '📋', text: 'Get a pelvic ultrasound to check for ovarian cysts' });
      return recs.slice(0, 6);
    } else {
      const recs = [];
      if (answers.f1 === 'over-12') recs.push({ icon: '🏥', text: 'See a fertility specialist — 12+ months qualifies for evaluation' });
      if (answers.f3 === 'yes-no-ovulation') recs.push({ icon: '💊', text: 'Ask your doctor about ovulation induction medications' });
      if (answers.f2 !== 'regular') recs.push({ icon: '📅', text: 'Regulate your cycles with lifestyle changes and supplements' });
      if (answers.f6 === '35-40' || answers.f6 === 'over-40') recs.push({ icon: '⏰', text: 'Consider getting AMH and AFC tests to check ovarian reserve' });
      if (answers.f4 === 'pcos') recs.push({ icon: '🫘', text: 'Inositol and metformin may help with PCOS-related infertility' });
      if (answers.f4 === 'endo') recs.push({ icon: '🩺', text: 'Discuss surgical options for endometriosis with your specialist' });
      if (answers.f10 === 'not-tested') recs.push({ icon: '👨‍⚕️', text: 'Get a semen analysis for your partner — covers 40% of infertility' });
      recs.push({ icon: '🌡️', text: 'Track BBT and use OPKs to pinpoint your fertile window' });
      recs.push({ icon: '🥑', text: 'Take folate, vitamin D, and omega-3 for fertility support' });
      return recs.slice(0, 6);
    }
  };

  const getCategoryBreakdown = () => {
    const categories: Record<string, { score: number; maxScore: number }> = {};
    questions.forEach(q => {
      if (!categories[q.category]) categories[q.category] = { score: 0, maxScore: 0 };
      const a = answers[q.id];
      const o = q.options.find(o => o.value === a);
      categories[q.category].score += o?.score || 0;
      categories[q.category].maxScore += Math.max(...q.options.map(o => o.score));
    });
    return Object.entries(categories).map(([name, data]) => ({
      name, score: data.score, maxScore: data.maxScore,
      pct: data.maxScore > 0 ? Math.round((data.score / data.maxScore) * 100) : 0,
    }));
  };

  // ASSESSMENT SELECTION VIEW
  if (view === 'select') {
    return (
      <div className="pb-24 min-h-screen bg-background">
        <TopBar title="Health Assessments" subtitle="Understand your health better" />
        <div className="px-6 space-y-5 pt-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-5 rounded-3xl border-0 shadow-md bg-gradient-to-br from-primary/15 to-secondary/10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">AI-Powered Assessments</h3>
                  <p className="text-[10px] text-muted-foreground">Clinically-informed questionnaires with personalized reports</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* PCOS Assessment Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            whileTap={{ scale: 0.98 }} onClick={() => startAssessment('pcos')} className="cursor-pointer">
            <Card className="p-5 rounded-3xl border-0 shadow-sm overflow-hidden relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full -translate-y-10 translate-x-10" />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <span className="text-2xl">🩺</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-foreground">PCOS Risk Assessment</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">12 questions · 5 min</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground mt-2" />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Evaluate your risk for Polycystic Ovary Syndrome based on symptoms, hormonal signs, metabolic factors, and lifestyle.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Menstrual Health', 'Hormonal Signs', 'Metabolic', 'Lifestyle'].map(tag => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{tag}</span>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Fertility Assessment Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.98 }} onClick={() => startAssessment('fertility')} className="cursor-pointer">
            <Card className="p-5 rounded-3xl border-0 shadow-sm overflow-hidden relative">
              <div className="absolute top-0 right-0 w-20 h-20 bg-secondary/5 rounded-full -translate-y-10 translate-x-10" />
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary/20 to-mint/20 flex items-center justify-center">
                      <span className="text-2xl">🌸</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-foreground">Fertility Assessment</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">10 questions · 4 min</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground mt-2" />
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Understand factors affecting your fertility including cycle health, medical history, age, and partner factors.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Cycle Health', 'Medical History', 'Lifestyle', 'Partner'].map(tag => (
                    <span key={tag} className="text-[10px] px-2.5 py-1 rounded-full bg-secondary/10 text-secondary font-medium">{tag}</span>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Disclaimer */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="p-4 rounded-2xl border-0 shadow-sm bg-muted/50">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  These assessments are for informational purposes only and do not replace professional medical diagnosis. Always consult a healthcare provider for medical advice.
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  // RESULTS VIEW
  if (view === 'results' && resultData) {
    const { score, maxScore, pct, riskLevel } = resultData;
    const riskLabel = riskLevel === 'low' ? 'Low Risk' : riskLevel === 'moderate' ? 'Moderate Risk' : 'High Risk';
    const riskColor = riskLevel === 'low' ? 'text-green-600' : riskLevel === 'moderate' ? 'text-amber-500' : 'text-destructive';
    const riskBg = riskLevel === 'low' ? 'bg-green-500' : riskLevel === 'moderate' ? 'bg-amber-500' : 'bg-destructive';
    const riskEmoji = riskLevel === 'low' ? '✅' : riskLevel === 'moderate' ? '⚠️' : '🔴';
    const title = assessmentType === 'pcos' ? 'PCOS Risk Report' : 'Fertility Assessment Report';
    const recommendations = getRecommendations();
    const categories = getCategoryBreakdown();
    const specialists = specialistsByType[assessmentType];

    return (
      <div className="pb-24 min-h-screen bg-background">
        <TopBar title={title} subtitle="Your personalized health report" />
        <div className="px-6 space-y-5 pt-4">
          {/* Score Overview */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-6 rounded-3xl border-0 shadow-lg bg-gradient-to-br from-primary/10 to-secondary/10 text-center">
              <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center relative">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-muted" />
                  <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className={`${riskLevel === 'low' ? 'stroke-green-500' : riskLevel === 'moderate' ? 'stroke-amber-500' : 'stroke-destructive'}`}
                    strokeDasharray="97.4" strokeDashoffset={97.4 * (1 - pct / 100)} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-foreground">
                  {Math.round(pct)}%
                </span>
              </div>
              <h2 className="text-lg font-bold text-foreground mb-1">{riskLabel}</h2>
              <p className="text-xs text-muted-foreground mb-3">Score: {score} / {maxScore} points</p>
              <div className="flex items-center justify-center gap-2">
                <span className={`text-[10px] px-3 py-1 rounded-full font-semibold ${riskLevel === 'low' ? 'bg-green-100 text-green-700' : riskLevel === 'moderate' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                  {riskEmoji} {riskLabel}
                </span>
              </div>
            </Card>
          </motion.div>

          {/* Category Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="p-5 rounded-3xl border-0 shadow-sm">
              <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Detailed Breakdown
              </h3>
              <div className="space-y-3.5">
                {categories.map((cat, i) => (
                  <div key={cat.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-foreground">{cat.name}</span>
                      <span className={`text-xs font-bold ${cat.pct <= 30 ? 'text-green-600' : cat.pct <= 60 ? 'text-amber-500' : 'text-destructive'}`}>
                        {cat.pct}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.pct}%` }}
                        transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
                        className={`h-full rounded-full ${cat.pct <= 30 ? 'bg-green-500' : cat.pct <= 60 ? 'bg-amber-500' : 'bg-destructive'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Recommendations */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> Personalized Recommendations
            </h3>
            <div className="space-y-2.5">
              {recommendations.map((rec, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}>
                  <Card className="p-3.5 rounded-2xl border-0 shadow-sm">
                    <div className="flex items-start gap-3">
                      <span className="text-lg flex-shrink-0">{rec.icon}</span>
                      <p className="text-xs text-foreground leading-relaxed">{rec.text}</p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Consult Specialist Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-secondary" /> Consult a Specialist
            </h3>
            <Card className="p-4 rounded-3xl border-0 shadow-sm bg-gradient-to-br from-secondary/10 to-mint/10">
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                {assessmentType === 'pcos'
                  ? 'Based on your assessment, we recommend consulting with a PCOS specialist for proper diagnosis and treatment plan.'
                  : 'A fertility specialist can provide comprehensive evaluation and discuss your options for conception.'}
              </p>
              <div className="space-y-3">
                {specialists.map((doc, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-center gap-3 p-3 bg-card rounded-2xl shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-xl">
                      {doc.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{doc.name}</p>
                      <p className="text-[10px] text-muted-foreground">{doc.specialty}</p>
                      <p className="text-[10px] text-primary font-medium mt-0.5">{doc.available}</p>
                    </div>
                    <Button size="sm" className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 text-xs"
                      onClick={() => toast.success(`Booking request sent to ${doc.name}! 📞`)}>
                      Book
                    </Button>
                  </motion.div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-3 rounded-xl h-10 text-xs"
                onClick={() => toast.info('Viewing all specialists...')}>
                <Phone className="w-3.5 h-3.5 mr-1.5" /> View All Specialists
              </Button>
            </Card>
          </motion.div>

          {/* Disclaimer */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Card className="p-4 rounded-2xl border-0 bg-muted/50">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  This report is for informational purposes only and does not constitute medical diagnosis. Always consult with a qualified healthcare professional.
                </p>
              </div>
            </Card>
          </motion.div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => { setView('select'); setCurrentStep(0); setAnswers({}); }}
              className="flex-1 rounded-2xl h-12">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            <Button onClick={() => { setCurrentStep(0); setAnswers({}); setView('quiz'); }}
              className="flex-1 rounded-2xl h-12 bg-gradient-to-r from-primary to-secondary text-primary-foreground">
              Retake
            </Button>
          </div>
          <div className="h-4" />
        </div>
      </div>
    );
  }

  // QUIZ VIEW
  const currentQuestion = questions[currentStep];
  return (
    <div className="pb-24 min-h-screen bg-background">
      <TopBar
        title={assessmentType === 'pcos' ? 'PCOS Assessment' : 'Fertility Assessment'}
        subtitle={`Question ${currentStep + 1} of ${totalQuestions}`}
      />
      <div className="px-6 space-y-5 pt-4">
        {/* Progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">{Math.round(progress)}% Complete</span>
            <span className="text-xs font-medium text-foreground">{currentStep + 1}/{totalQuestions}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div key={currentStep}
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}>
            <Card className="p-5 rounded-3xl border-0 shadow-md bg-gradient-to-br from-card to-muted/20">
              <div className="mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-xs text-primary font-medium mb-3">
                  <Brain className="w-3.5 h-3.5" /> {currentQuestion.category}
                </span>
                <h3 className="text-base font-bold text-foreground leading-snug">{currentQuestion.question}</h3>
              </div>
              <div className="space-y-2.5">
                {currentQuestion.options.map(option => {
                  const isSelected = answers[currentQuestion.id] === option.value;
                  return (
                    <motion.button key={option.value} whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswer(currentQuestion.id, option.value)}
                      className={`w-full p-4 rounded-2xl border-2 transition-all text-left
                        ${isSelected ? 'border-primary bg-primary/10 shadow-sm' : 'border-border bg-card hover:border-primary/40'}`}>
                      <div className="flex items-center gap-3">
                        {isSelected
                          ? <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                          : <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0" />}
                        <span className={`text-sm ${isSelected ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                          {option.label}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={currentStep > 0 ? handlePrevious : () => setView('select')}
            className="flex-1 rounded-2xl h-12">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> {currentStep > 0 ? 'Previous' : 'Back'}
          </Button>
          <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}
            className="flex-1 rounded-2xl h-12 bg-gradient-to-r from-primary to-secondary text-primary-foreground">
            {currentStep === totalQuestions - 1 ? 'View Report' : 'Next'}
            {currentStep < totalQuestions - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
