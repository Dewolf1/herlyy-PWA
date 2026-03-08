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
import { SubscriptionScreen } from './components/SubscriptionScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { DoctorsScreen } from './components/DoctorsScreen';
import { CommunityScreen } from './components/CommunityScreen';
import { BottomNav } from './components/BottomNav';
import { AppProvider, useApp } from './contexts/AppContext';
import { Toaster } from '@/components/ui/sonner';
import './styles/globals.css';

type AppFlow = 'splash' | 'onboarding' | 'auth' | 'questionnaire' | 'app';
type AppScreen = 'home' | 'assessment' | 'tracker' | 'weight' | 'ai' | 'plans' | 'reports' | 'subscription' | 'profile' | 'doctors' | 'community' | 'lifestyle';

function AppContent() {
  const { isAuthenticated, setUser, user } = useApp();
  const [flow, setFlow] = useState<AppFlow>('splash');
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem('sakhi_onboarding_seen');
    if (seen === 'true') setHasSeenOnboarding(true);
  }, []);

  useEffect(() => {
    if (flow === 'onboarding' && hasSeenOnboarding) setFlow('auth');
  }, [flow, hasSeenOnboarding]);

  useEffect(() => {
    if (isAuthenticated && flow !== 'app') {
      const hasShownWelcome = sessionStorage.getItem('sakhi_session_welcome_shown');
      if (!hasShownWelcome) {
        setShowWelcome(true);
        sessionStorage.setItem('sakhi_session_welcome_shown', 'true');
      }
      setFlow('app');
    }
  }, [isAuthenticated, flow]);

  const handleOnboardingComplete = () => {
    localStorage.setItem('sakhi_onboarding_seen', 'true');
    setHasSeenOnboarding(true);
    setFlow('auth');
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('sakhi_session_welcome_shown');
    setFlow('auth');
    setActiveScreen('home');
  };

  const handleNavigate = (screen: string) => setActiveScreen(screen as AppScreen);

  if (flow === 'splash') return <SplashScreen onComplete={() => setFlow('onboarding')} />;
  if (flow === 'onboarding') return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  if (flow === 'auth') return <AuthScreen onComplete={() => setFlow('app')} />;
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
          {activeScreen === 'subscription' && <SubscriptionScreen />}
          {activeScreen === 'profile' && <ProfileScreen onLogout={handleLogout} />}
          {activeScreen === 'doctors' && <DoctorsScreen />}
          {activeScreen === 'community' && <CommunityScreen />}
          {activeScreen === 'lifestyle' && <LifestyleScreen onNavigate={handleNavigate} />}
        </div>
        <BottomNav activeTab={activeScreen} onTabChange={(tab) => setActiveScreen(tab as AppScreen)} />
      </div>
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
