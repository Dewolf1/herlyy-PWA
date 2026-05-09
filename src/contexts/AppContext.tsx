import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { syncService } from '../services/syncService';

export interface SymptomEntry {
  id: string;
  date: string;
  cycleDay: number;
  mood?: string;
  cramps: number; // 1-5
  cravings: boolean;
  sleepHours: number;
  stressLevel: number; // 1-5
  acne: boolean;
  energyLevel: number; // 1-5
}

export interface InsightEntry {
  id: string;
  date: string;
  insightText: string;
  phase: string;
  type: 'daily' | 'pattern' | 'hormone';
}

export interface HealthProfile {
  lastPeriodDate?: string;
  averageCycleLength?: number;
  averagePeriodDuration?: number;
  isPregnant?: 'yes' | 'no' | 'not_sure';
  pregnancyWeek?: number;
  pcosSymptoms?: string[];
  menstrualFlow?: 'light' | 'moderate' | 'heavy';
  hasPCOS?: 'yes' | 'no' | 'not_sure';
  cycleRegularity?: 'regular' | 'irregular' | 'very_irregular';
  fertilityGoal?: 'trying' | 'not_trying' | 'not_sure';
  weight?: number;
  height?: number;
  age?: number;
  concerns?: string[];
  userCategory?: 'regular' | 'pcos' | 'pregnant' | 'fertility';
}

export interface PeriodConfirmation {
  expectedDate: string;
  confirmedDate?: string;
  delayDays: number;
  dismissed: boolean;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
  joinDate: string;
  uid?: string;
}

export interface CycleEntry {
  date: string;
  isPeriod: boolean;
  mood?: string;
  weight?: number;
  symptoms?: string[];
  notes?: string;
}

export interface WeightEntry {
  date: string;
  weight: number;
  time: 'morning' | 'evening';
}

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  timestamp: string;
  saved?: boolean;
}

export interface HealthReport {
  id: string;
  type: 'blood' | 'ultrasound';
  name: string;
  date: string;
  data: any;
}

export interface Assessment {
  date: string;
  score: number;
  maxScore: number;
  percentage: number;
  riskLevel: 'low' | 'moderate' | 'high';
  answers: Record<string, string>;
}

export interface HabitCompletionEntry {
  habitId: string;
  date: string;
  completed: boolean;
}

interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  language: 'en' | 'hi';
  researchConsent: boolean;
  motivationalNudges: boolean;
  wellnessReminders: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  };
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  cycleEntries: CycleEntry[];
  addCycleEntry: (entry: CycleEntry) => void;
  updateCycleEntry: (date: string, entry: Partial<CycleEntry>) => void;
  getCycleEntry: (date: string) => CycleEntry | undefined;
  weightEntries: WeightEntry[];
  addWeightEntry: (entry: WeightEntry) => void;
  deleteWeightEntry: (date: string) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  toggleSaveMessage: (id: number) => void;
  reports: HealthReport[];
  addReport: (report: HealthReport) => void;
  deleteReport: (id: string) => void;
  assessments: Assessment[];
  saveAssessment: (assessment: Assessment) => void;
  getLatestAssessment: () => Assessment | undefined;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  subscriptionTier: 'free' | 'pro' | 'premium';
  setSubscriptionTier: (tier: 'free' | 'pro' | 'premium') => void;
  healthProfile: HealthProfile;
  setHealthProfile: (profile: HealthProfile) => void;
  symptomEntries: SymptomEntry[];
  addSymptomEntry: (entry: SymptomEntry) => void;
  getSymptomEntries: () => SymptomEntry[];
  insights: InsightEntry[];
  addInsight: (entry: InsightEntry) => void;
  getInsights: () => InsightEntry[];
  habitCompletions: HabitCompletionEntry[];
  addHabitCompletion: (entry: HabitCompletionEntry) => void;
  getHabitCompletions: () => HabitCompletionEntry[];
  periodConfirmations: PeriodConfirmation[];
  addPeriodConfirmation: (entry: PeriodConfirmation) => void;
  getPendingConfirmation: () => PeriodConfirmation | undefined;
  getStats: () => {
    daysTracked: number;
    totalChats: number;
    totalReports: number;
    currentWeight: number;
    avgCycleLength: number;
  };
  restoreData: (data: any) => void;
  clearData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'sakhi_app_data';

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cycleEntries, setCycleEntries] = useState<CycleEntry[]>([]);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      text: "Hello! I'm Herlyy, your PCOS wellness companion. I'm here to answer your questions, provide personalized advice, and support you on your health journey. How can I help you today? 🌸",
      sender: 'ai',
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
  ]);
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: false,
    notifications: true,
    language: 'en',
    researchConsent: false,
    motivationalNudges: true,
    wellnessReminders: { morning: true, afternoon: true, evening: true },
  });
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'pro' | 'premium'>('free');
  const [healthProfile, setHealthProfile] = useState<HealthProfile>({});
  const [symptomEntries, setSymptomEntries] = useState<SymptomEntry[]>([]);
  const [insights, setInsights] = useState<InsightEntry[]>([]);
  const [habitCompletions, setHabitCompletions] = useState<HabitCompletionEntry[]>([]);
  const [periodConfirmations, setPeriodConfirmations] = useState<PeriodConfirmation[]>([]);

  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        if (data.user) setUser(data.user);
        if (data.cycleEntries) setCycleEntries(data.cycleEntries);
        if (data.weightEntries) setWeightEntries(data.weightEntries);
        if (data.chatMessages) setChatMessages(data.chatMessages);
        if (data.reports) setReports(data.reports);
        if (data.assessments) setAssessments(data.assessments);
        if (data.settings) setSettings(data.settings);
        if (data.subscriptionTier) setSubscriptionTier(data.subscriptionTier);
        if (data.healthProfile) setHealthProfile(data.healthProfile);
        if (data.symptomEntries) setSymptomEntries(data.symptomEntries);
        if (data.insights) setInsights(data.insights);
        if (data.habitCompletions) setHabitCompletions(data.habitCompletions);
        if (data.periodConfirmations) setPeriodConfirmations(data.periodConfirmations);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    }
  }, []);

  const isRestoring = useRef(false);

  useEffect(() => {
    if (isRestoring.current) return;
    const data = { user, cycleEntries, weightEntries, chatMessages, reports, assessments, settings, subscriptionTier, healthProfile, symptomEntries, insights, habitCompletions, periodConfirmations };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    if (user?.uid) {
      const { user: _, ...syncData } = data;
      syncService.syncToCloud(user.uid, syncData).catch(err => console.error('Sync failed', err));
    }
  }, [user, cycleEntries, weightEntries, chatMessages, reports, assessments, settings, subscriptionTier, healthProfile, symptomEntries, insights, habitCompletions, periodConfirmations]);

  const restoreData = (data: any) => {
    isRestoring.current = true;
    if (data.cycleEntries) setCycleEntries(data.cycleEntries);
    if (data.weightEntries) setWeightEntries(data.weightEntries);
    if (data.chatMessages) setChatMessages(data.chatMessages);
    if (data.reports) setReports(data.reports);
    if (data.assessments) setAssessments(data.assessments);
    if (data.settings) setSettings(data.settings);
    if (data.subscriptionTier) setSubscriptionTier(data.subscriptionTier);
    if (data.healthProfile) setHealthProfile(data.healthProfile);
    if (data.symptomEntries) setSymptomEntries(data.symptomEntries);
    if (data.insights) setInsights(data.insights);
    if (data.habitCompletions) setHabitCompletions(data.habitCompletions);
    if (data.periodConfirmations) setPeriodConfirmations(data.periodConfirmations);
    
    setTimeout(() => {
      isRestoring.current = false;
      // Trigger a save to localStorage after restoring
      const freshData = { user, ...data };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(freshData));
    }, 100);
  };

  const clearData = () => {
    setUser(null);
    setCycleEntries([]);
    setWeightEntries([]);
    setChatMessages([
      {
        id: 1,
        text: "Hello! I'm Herlyy, your PCOS wellness companion. I'm here to answer your questions, provide personalized advice, and support you on your health journey. How can I help you today? 🌸",
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      }
    ]);
    setReports([]);
    setAssessments([]);
    setSettings({
      darkMode: false,
      notifications: true,
      language: 'en',
      researchConsent: false,
      motivationalNudges: true,
      wellnessReminders: { morning: true, afternoon: true, evening: true },
    });
    setSubscriptionTier('free');
    setHealthProfile({});
    setSymptomEntries([]);
    setInsights([]);
    setHabitCompletions([]);
    setPeriodConfirmations([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const addCycleEntry = (entry: CycleEntry) => {
    setCycleEntries(prev => {
      const filtered = prev.filter(e => e.date !== entry.date);
      return [...filtered, entry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  };

  const updateCycleEntry = (date: string, update: Partial<CycleEntry>) => {
    setCycleEntries(prev => prev.map(entry => entry.date === date ? { ...entry, ...update } : entry));
  };

  const getCycleEntry = (date: string) => cycleEntries.find(e => e.date === date);

  const addWeightEntry = (entry: WeightEntry) => {
    setWeightEntries(prev => {
      const filtered = prev.filter(e => e.date !== entry.date);
      return [...filtered, entry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  };

  const deleteWeightEntry = (date: string) => {
    setWeightEntries(prev => prev.filter(e => e.date !== date));
  };

  const addChatMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now() + Math.random(),
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  const toggleSaveMessage = (id: number) => {
    setChatMessages(prev => prev.map(msg => msg.id === id ? { ...msg, saved: !msg.saved } : msg));
  };

  const addReport = (report: HealthReport) => { setReports(prev => [report, ...prev]); };
  const deleteReport = (id: string) => { setReports(prev => prev.filter(r => r.id !== id)); };

  const saveAssessment = (assessment: Assessment) => { setAssessments(prev => [assessment, ...prev]); };
  const getLatestAssessment = () => assessments[0];

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const addSymptomEntry = (entry: SymptomEntry) => {
    setSymptomEntries(prev => {
      const filtered = prev.filter(e => e.date !== entry.date);
      return [...filtered, entry].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  };
  const getSymptomEntries = () => symptomEntries;

  const addInsight = (entry: InsightEntry) => {
    setInsights(prev => [entry, ...prev]);
  };
  const getInsights = () => insights;

  const addHabitCompletion = (entry: HabitCompletionEntry) => {
    setHabitCompletions(prev => {
      const filtered = prev.filter(e => !(e.habitId === entry.habitId && e.date === entry.date));
      return [...filtered, entry];
    });
  };
  const getHabitCompletions = () => habitCompletions;

  const addPeriodConfirmation = (entry: PeriodConfirmation) => {
    setPeriodConfirmations(prev => {
      const filtered = prev.filter(e => e.expectedDate !== entry.expectedDate);
      return [...filtered, entry].sort((a, b) => new Date(b.expectedDate).getTime() - new Date(a.expectedDate).getTime());
    });
  };

  const getPendingConfirmation = (): PeriodConfirmation | undefined => {
    const today = new Date().toISOString().split('T')[0];
    return periodConfirmations.find(e => !e.confirmedDate && !e.dismissed && e.expectedDate <= today);
  };

  const getStats = () => {
    const daysTracked = cycleEntries.length;
    const totalChats = chatMessages.filter(m => m.sender === 'user').length;
    const totalReports = reports.length;
    const currentWeight = weightEntries[0]?.weight || 0;
    const periodDates = cycleEntries.filter(e => e.isPeriod).map(e => new Date(e.date)).sort((a, b) => a.getTime() - b.getTime());
    let avgCycleLength = 28;
    if (periodDates.length >= 2) {
      const cycles = [];
      for (let i = 1; i < periodDates.length; i++) {
        const diff = Math.floor((periodDates[i].getTime() - periodDates[i - 1].getTime()) / (1000 * 60 * 60 * 24));
        cycles.push(diff);
      }
      avgCycleLength = Math.round(cycles.reduce((a, b) => a + b, 0) / cycles.length);
    }
    return { daysTracked, totalChats, totalReports, currentWeight, avgCycleLength };
  };

  return (
    <AppContext.Provider value={{
      user, setUser, isAuthenticated: !!user,
      cycleEntries, addCycleEntry, updateCycleEntry, getCycleEntry,
      weightEntries, addWeightEntry, deleteWeightEntry,
      chatMessages, addChatMessage, toggleSaveMessage,
      reports, addReport, deleteReport,
      assessments, saveAssessment, getLatestAssessment,
      settings, updateSettings,
      subscriptionTier, setSubscriptionTier,
      healthProfile, setHealthProfile,
      symptomEntries, addSymptomEntry, getSymptomEntries,
      insights, addInsight, getInsights,
      habitCompletions, addHabitCompletion, getHabitCompletions,
      periodConfirmations, addPeriodConfirmation, getPendingConfirmation,
      getStats,
      restoreData,
      clearData,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
