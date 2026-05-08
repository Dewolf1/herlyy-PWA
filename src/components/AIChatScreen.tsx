import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Send, Mic, Save } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { TopBar } from './TopBar';
import { getCurrentCycleInfo, getCycleHistory } from '../services/cycleService';
import { getPhaseInfo, getHormoneIntelligence } from '../services/hormoneEngine';

const fallbackResponses: Record<string, string> = {
  diet: 'For PCOS management, focus on a low-GI diet with plenty of vegetables, lean proteins, and healthy fats. 🥗',
  exercise: 'Regular exercise is crucial! Aim for 150 minutes of moderate activity per week. 💪',
  symptoms: 'Common PCOS symptoms include irregular periods, weight gain, acne. Which concerns you most?',
  weight: 'Weight management with PCOS: focus on consistent exercise, balanced meals, adequate sleep. 🌟',
  period: 'Period irregularity is common with PCOS. Tracking your cycle helps identify patterns.',
  mood: 'PCOS can affect mood due to hormonal imbalances. Practice yoga, meditation, and get adequate sleep. 🧘‍♀️',
  default: "I understand your concern. As your Herlyy companion, I'm here to help with diet, exercise, symptoms, and support. What would you like to discuss? 🌸",
};

export function AIChatScreen() {
  const { chatMessages, addChatMessage, toggleSaveMessage, cycleEntries, healthProfile, symptomEntries } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  const currentInfo = getCurrentCycleInfo(cycleEntries, healthProfile);
  const phaseInfo = currentInfo ? getPhaseInfo(currentInfo.phase) : null;

  const cycleHistory = useMemo(() => getCycleHistory(cycleEntries), [cycleEntries]);
  const avgCycleLength = useMemo(() => {
    if (cycleHistory.length === 0) return 28;
    return Math.round(cycleHistory.reduce((a, b) => a + b, 0) / cycleHistory.length);
  }, [cycleHistory]);

  const intelligence = useMemo(() => {
    if (!currentInfo) return null;
    return getHormoneIntelligence(currentInfo.cycleDay, avgCycleLength, cycleHistory, symptomEntries);
  }, [currentInfo, avgCycleLength, cycleHistory, symptomEntries]);

  const recentSymptoms = symptomEntries.slice(0, 3).flatMap(s => {
    const symps = [];
    if (s.cramps > 2) symps.push('cramps');
    if (s.cravings) symps.push('cravings');
    if (s.stressLevel > 3) symps.push('high stress');
    if (s.acne) symps.push('acne');
    return symps;
  });
  const uniqueSymptoms = [...new Set(recentSymptoms)];

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages, isTyping]);

  useEffect(() => {
    if (chatMessages.length === 0 && !hasShownWelcome) {
      setHasShownWelcome(true);
      const timer = setTimeout(() => { addChatMessage({ text: "Namaste! 🌸 I'm Herlyy AI, your PCOS wellness companion. How can I help you today?", sender: 'ai' }); }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const getFallbackResponse = (userInput: string): string => {
    const lower = userInput.toLowerCase();
    
    let prefix = '';
    if (currentInfo && phaseInfo && intelligence) {
      const energyEmoji = '⚡'.repeat(intelligence.predictedEnergy);
      const moodWord = intelligence.predictedMood >= 4 ? 'great' : intelligence.predictedMood >= 3 ? 'balanced' : 'fluctuating';

      if (currentInfo.phase === 'menstrual') {
        prefix = `You're on Day ${currentInfo.cycleDay} of your period (${intelligence.hormoneTrend} hormones). Predicted energy: ${energyEmoji}. `;
      } else if (currentInfo.phase === 'follicular') {
        prefix = `Follicular phase (Day ${currentInfo.cycleDay}), estrogen rising to ${intelligence.hormoneLevels.estrogen}%. Mood should feel ${moodWord}! `;
      } else if (currentInfo.phase === 'ovulation') {
        prefix = `Ovulation window! Peak estrogen at ${intelligence.hormoneLevels.estrogen}%, energy ${energyEmoji}. This is your power phase! `;
      } else {
        prefix = `Luteal phase (Day ${currentInfo.cycleDay}). Progesterone at ${intelligence.hormoneLevels.progesterone}%. `;
        if (intelligence.daysUntilPeriod <= 5) {
          prefix += `Period expected in ~${intelligence.daysUntilPeriod} days. `;
        }
      }
    } else if (currentInfo && phaseInfo) {
      prefix = `You're in your ${currentInfo.phase} phase (Day ${currentInfo.cycleDay}). `;
    }

    if (uniqueSymptoms.length > 0 && Math.random() > 0.5) {
      prefix += `I noticed you logged ${uniqueSymptoms.join(', ')} recently. `;
    }

    let response = fallbackResponses.default;
    for (const [key, text] of Object.entries(fallbackResponses)) {
      if (key !== 'default' && lower.includes(key)) {
        response = text;
        break;
      }
    }

    if (lower.includes('hi') || lower.includes('hello')) return "Namaste! 🌸 How are you feeling today?";
    
    return prefix + response;
  };

  const quickQuestions = currentInfo?.phase === 'menstrual' 
    ? ['🥗 Diet for cramps', '🧘‍♀️ Restorative yoga', '💧 Hydration tips', '🩸 Period care tips']
    : currentInfo?.phase === 'follicular'
    ? ['💪 Best workouts', '🥗 High-energy foods', '📈 Goal setting', '🧠 Brain-boosting tips']
    : currentInfo?.phase === 'ovulation'
    ? ['✨ Optimal wellness', '🥗 Balance hormones', '💪 Strength training', '🌟 Fertility insights']
    : ['🍩 Managing cravings', '😴 Better sleep', '🧘‍♀️ PMS relief', '🌙 Luteal self-care'];

  const callGeminiModel = async (model: string, apiKey: string, body: object): Promise<Response> => {
    return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  };

  const fetchGeminiResponse = async (userInput: string, prefixContext: string): Promise<string> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) return "API Key is missing. Please check your configuration.";

    const historyStr = chatMessages.map(m => `${m.sender === 'ai' ? 'Herlyy' : 'User'}: ${m.text}`).join('\n');
    const finalPrompt = `Previous Conversation:\n${historyStr}\n\nUser: ${userInput}`;
    const requestBody = {
      systemInstruction: {
        parts: [{ text: `You are Herlyy AI, a warm, supportive, and knowledgeable PCOS wellness companion. Here is the user's current health context to guide your response: ${prefixContext}. Keep responses concise, empathetic, and use emojis like 🌸, 🥗, 💪, 🧘‍♀️.` }]
      },
      contents: [{ role: 'user', parts: [{ text: finalPrompt }] }]
    };

    const models = ['gemini-2.0-flash', 'gemini-2.5-flash'];

    for (const model of models) {
      try {
        const response = await callGeminiModel(model, apiKey, requestBody);
        if (response.ok) {
          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        }
        console.warn(`Model ${model} failed (${response.status}), trying next...`);
      } catch (e) {
        console.warn(`Model ${model} threw error:`, e);
      }
    }

    return "Network failure: Unable to connect to the AI. Please try again later.";
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    addChatMessage({ text: input, sender: 'user' });
    const userInput = input;
    setInput(''); setIsTyping(true);
    
    let prefixContext = '';
    if (currentInfo && phaseInfo) {
      prefixContext = `User is in ${currentInfo.phase} phase (Day ${currentInfo.cycleDay}). `;
      if (intelligence) {
        prefixContext += `Predicted energy: ${intelligence.predictedEnergy}/5, Predicted mood: ${intelligence.predictedMood}/5, Hormone trend: ${intelligence.hormoneTrend}. `;
      }
    }
    if (uniqueSymptoms.length > 0) prefixContext += `Recent symptoms: ${uniqueSymptoms.join(', ')}.`;

    const aiResponse = await fetchGeminiResponse(userInput, prefixContext);
    addChatMessage({ text: aiResponse, sender: 'ai' });
    setIsTyping(false);
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-muted to-background">
      <TopBar title="Herlyy" subtitle="Your Wellness Companion ✨" rightContent={
        <motion.div animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity }}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><span className="text-xl">✨</span></motion.div>
      } />
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4" style={{ scrollbarWidth: 'none' }}>
        {chatMessages.map((message, index) => (
          <motion.div key={message.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: "spring", stiffness: 500, damping: 30 }}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%]`}>
              {message.sender === 'ai' && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center"><span className="text-xs">✨</span></div>
                  <span className="text-xs text-muted-foreground">Herlyy</span>
                </div>
              )}
              <Card className={`p-4 rounded-3xl border shadow-sm ${message.sender === 'user' ? 'bg-primary text-primary-foreground border-none rounded-tr-md' : 'bg-card border-secondary/30 rounded-tl-md'}`}>
                <p className={`text-sm leading-relaxed ${message.sender === 'user' ? 'text-primary-foreground' : 'text-foreground'}`}>{message.text}</p>
              </Card>
              <div className={`flex items-center gap-2 mt-1 px-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <span className="text-xs text-muted-foreground">{message.timestamp}</span>
                {message.sender === 'ai' && (
                  <button onClick={() => { toggleSaveMessage(message.id); toast.success(message.saved ? 'Removed from saved' : 'Message saved! 🌸'); }}
                    className={`text-xs hover:underline flex items-center gap-1 ${message.saved ? 'text-primary' : 'text-muted-foreground'}`}>
                    <Save className={`w-3 h-3 ${message.saved ? 'fill-current' : ''}`} />{message.saved ? 'Saved' : 'Save'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start"><div className="max-w-[80%]">
            <div className="flex items-center gap-2 mb-2"><div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center"><span className="text-xs">✨</span></div><span className="text-xs text-muted-foreground">Herlyy is thinking...</span></div>
            <Card className="p-4 rounded-3xl border border-secondary/30 shadow-sm rounded-tl-md"><div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-pulse" /><div className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-pulse" style={{ animationDelay: '150ms' }} /><div className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-pulse" style={{ animationDelay: '300ms' }} />
            </div></Card></div></div>
        )}
        {chatMessages.length <= 1 && !isTyping && (
          <div className="px-2 mt-4"><p className="text-xs text-muted-foreground mb-3 px-2">Quick questions for your phase:</p>
            <div className="flex flex-wrap gap-2">{quickQuestions.map(s => (
              <button key={s} onClick={() => { const text = s.substring(2).trim(); addChatMessage({ text, sender: 'user' }); setIsTyping(true); setTimeout(() => { addChatMessage({ text: getFallbackResponse(text), sender: 'ai' }); setIsTyping(false); }, 1200); }}
                className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm hover:bg-primary/20 transition-colors active:scale-95">{s}</button>
            ))}</div></div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="px-6 py-4 border-t border-border mb-20">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Input value={input} onChange={(e) => setInput(e.target.value)} 
              placeholder="Ask me anything about PCOS..." className="rounded-full border-none h-12 pr-12" disabled={isTyping} />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50" disabled={isTyping}><Mic className="w-5 h-5" /></button>
          </div>
          <button type="submit" disabled={!input.trim() || isTyping}
            className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 active:scale-95 transition-all"><Send className="w-5 h-5" /></button>
        </form>
      </div>
    </div>
  );
}
