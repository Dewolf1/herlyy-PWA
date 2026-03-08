import React, { useState, useEffect } from 'react';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { AuthScreen } from './components/AuthScreen';
import { HealthQuestionnaireScreen } from './components/HealthQuestionnaireScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeScreen } from './components/HomeScreen';
import { AssessmentScreen } from './components/AssessmentScreen';
import { CycleTrackerScreen } from './components/CycleTrackerScreen';
import { WeightTrackerScreen } from './components/WeightTrackerScreen';
import { LifestyleScreen } from './components/LifestyleScreen';
import { AIChatScreen } from './components/AIChatScreen';
import { PlansScreen } from './components/PlansScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { MedicationScreen } from './components/MedicationScreen';
import { SubscriptionScreen } from './components/SubscriptionScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { DoctorsScreen } from './components/DoctorsScreen';
import { CommunityScreen } from './components/CommunityScreen';
import { ProgressChartsScreen } from './components/ProgressChartsScreen';
import { AppTutorial } from './components/AppTutorial';
import { BottomNav } from './components/BottomNav';
import { AppProvider, useApp } from './contexts/AppContext';
import { Toaster } from '@/components/ui/sonner';
import './styles/globals.css';

type AppFlow = 'splash' | 'onboarding' | 'auth' | 'questionnaire' | 'app';
type AppScreen = 'home' | 'assessment' | 'tracker' | 'weight' | 'ai' | 'plans' | 'reports' | 'subscription' | 'profile' | 'doctors' | 'community' | 'lifestyle' | 'progress' | 'medications';

function AppContent() {
  const { isAuthenticated, setUser, user, setHealthProfile } = useApp();
  const [flow, setFlow] = useState<AppFlow>('splash');
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem('sakhi_onboarding_seen');
    if (seen === 'true') setHasSeenOnboarding(true);
  }, []);

  useEffect(() => {
    if (flow === 'onboarding' && hasSeenOnboarding) setFlow('auth');
  }, [flow, hasSeenOnboarding]);

  useEffect(() => {
    if (isAuthenticated && flow === 'splash') {
      setFlow('app');
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('sakhi_onboarding_seen', 'true');
    setHasSeenOnboarding(true);
    setFlow('auth');
  };

  const handleAuthComplete = (newSignup?: boolean) => {
    const filledQuestionnaire = localStorage.getItem('sakhi_questionnaire_done');

    if (newSignup) {
      if (!filledQuestionnaire) {
        setFlow('questionnaire');
        return;
      }
      setShowTutorial(true);
      setFlow('app');
      return;
    }

    const hasShownWelcome = sessionStorage.getItem('sakhi_session_welcome_shown');
    if (!hasShownWelcome) {
      setShowWelcome(true);
      sessionStorage.setItem('sakhi_session_welcome_shown', 'true');
    }
    setFlow('app');
  };

  const handleQuestionnaireComplete = (profile: any) => {
    setHealthProfile(profile);
    localStorage.setItem('sakhi_questionnaire_done', 'true');
    // Show tutorial for new users
    const hasSeenTutorial = localStorage.getItem('herlyy_tutorial_seen');
    if (!hasSeenTutorial) {
      setShowTutorial(true);
    } else {
      const hasShownWelcome = sessionStorage.getItem('sakhi_session_welcome_shown');
      if (!hasShownWelcome) {
        setShowWelcome(true);
        sessionStorage.setItem('sakhi_session_welcome_shown', 'true');
      }
    }
    setFlow('app');
  };

  const handleQuestionnaireSkip = () => {
    localStorage.setItem('sakhi_questionnaire_done', 'true');
    const hasSeenTutorial = localStorage.getItem('herlyy_tutorial_seen');
    if (!hasSeenTutorial) {
      setShowTutorial(true);
    }
    setFlow('app');
  };

  const handleTutorialComplete = () => {
    localStorage.setItem('herlyy_tutorial_seen', 'true');
    setShowTutorial(false);
    const hasShownWelcome = sessionStorage.getItem('sakhi_session_welcome_shown');
    if (!hasShownWelcome) {
      setShowWelcome(true);
      sessionStorage.setItem('sakhi_session_welcome_shown', 'true');
    }
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('sakhi_session_welcome_shown');
    setFlow('auth');
    setActiveScreen('home');
  };

  const handleNavigate = (screen: string) => {
    if (screen === 'tutorial') {
      setShowTutorial(true);
      return;
    }
    setActiveScreen(screen as AppScreen);
  };

  if (flow === 'splash') return <SplashScreen onComplete={() => setFlow('onboarding')} />;
  if (flow === 'onboarding') return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  if (flow === 'auth') return <AuthScreen onComplete={handleAuthComplete} />;
  if (flow === 'questionnaire') return <HealthQuestionnaireScreen onComplete={handleQuestionnaireComplete} onSkip={handleQuestionnaireSkip} />;
  if (showWelcome && user) return <WelcomeScreen userName={user.name} onComplete={() => setShowWelcome(false)} />;

  return (
    <div className="min-h-screen bg-[var(--muted)] flex items-center justify-center p-2 sm:p-4">
      <div className="w-full sm:w-[390px] h-screen sm:h-[844px] bg-[var(--background)] sm:rounded-[3rem] shadow-2xl overflow-hidden relative">
        <div className="h-full overflow-y-auto">
          {activeScreen === 'home' && <HomeScreen onNavigate={handleNavigate} />}
          {activeScreen === 'assessment' && <AssessmentScreen />}
          {activeScreen === 'tracker' && <CycleTrackerScreen />}
          {activeScreen === 'weight' && <WeightTrackerScreen />}
          {activeScreen === 'ai' && <AIChatScreen />}
          {activeScreen === 'plans' && <PlansScreen />}
          {activeScreen === 'reports' && <ReportsScreen />}
          {activeScreen === 'medications' && <MedicationScreen />}
          {activeScreen === 'subscription' && <SubscriptionScreen />}
          {activeScreen === 'profile' && <ProfileScreen onLogout={handleLogout} onNavigate={handleNavigate} />}
          {activeScreen === 'doctors' && <DoctorsScreen />}
          {activeScreen === 'community' && <CommunityScreen />}
          {activeScreen === 'lifestyle' && <LifestyleScreen onNavigate={handleNavigate} />}
          {activeScreen === 'progress' && <ProgressChartsScreen />}
        </div>
        <BottomNav activeTab={activeScreen} onTabChange={(tab) => setActiveScreen(tab as AppScreen)} />
      </div>
      {showTutorial && <AppTutorial onComplete={handleTutorialComplete} />}
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
