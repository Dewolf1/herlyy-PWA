import React, { useState } from 'react';
import { Button } from './ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingScreenProps { onComplete: () => void; }

const slides = [
  { icon: '📅', title: 'Track Your Cycle Easily', description: 'Monitor your menstrual cycle, mood, and symptoms effortlessly with our intuitive calendar interface.', gradient: 'from-[#E07856] via-[#DAA520] to-[#E07856]' },
  { icon: '✨', title: 'AI-Powered PCOS Insights', description: 'Get personalized insights and answers to your PCOS questions from our intelligent AI assistant.', gradient: 'from-[#6B1C1C] via-[#4A0E0E] to-[#6B1C1C]' },
  { icon: '🥗', title: 'Personalized Diet & Lifestyle', description: 'Receive customized meal plans and workout routines designed specifically for managing PCOS.', gradient: 'from-[#DAA520] via-[#F4C430] to-[#DAA520]' },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const handleNext = () => { if (currentSlide < slides.length - 1) setCurrentSlide(currentSlide + 1); else onComplete(); };
  const handlePrev = () => { if (currentSlide > 0) setCurrentSlide(currentSlide - 1); };
  const slide = slides[currentSlide];

  return (
    <div className="fixed inset-0 bg-[var(--background)]">
      <div className="h-full flex flex-col">
        <div className="p-6 flex justify-end"><button onClick={onComplete} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">Skip</button></div>
        <div className="flex-1 flex flex-col items-center justify-center px-8 pb-12">
          <div className={`w-64 h-64 rounded-full bg-gradient-to-br ${slide.gradient} flex items-center justify-center mb-12 shadow-lg`}><div className="text-9xl">{slide.icon}</div></div>
          <h2 className="text-center mb-4 text-2xl font-bold">{slide.title}</h2>
          <p className="text-center text-[var(--muted-foreground)] px-4 mb-12">{slide.description}</p>
          <div className="flex gap-2 mb-12">{slides.map((_, index) => (<div key={index} className={`h-2 rounded-full transition-all ${index === currentSlide ? 'w-8 bg-[var(--primary)]' : 'w-2 bg-[var(--primary)]/30'}`} />))}</div>
        </div>
        <div className="p-6 flex gap-4">
          {currentSlide > 0 && <Button variant="outline" size="lg" onClick={handlePrev} className="rounded-full"><ChevronLeft className="w-5 h-5 mr-2" />Back</Button>}
          <Button size="lg" onClick={handleNext} className="flex-1 rounded-full">{currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}{currentSlide < slides.length - 1 && <ChevronRight className="w-5 h-5 ml-2" />}</Button>
        </div>
      </div>
    </div>
  );
}
