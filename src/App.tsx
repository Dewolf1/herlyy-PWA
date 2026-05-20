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
import { CycleIntelligenceDashboard } from './components/CycleIntelligenceDashboard';
import { AppTutorial } from './components/AppTutorial';
import { BottomNav } from './components/BottomNav';
import { AppProvider, HealthProfile, useApp } from './contexts/AppContext';
import { Toaster } from '@/components/ui/sonner';
import { useFirebaseMessaging } from './hooks/useFirebaseMessaging';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { syncService } from './services/syncService';
import './styles/globals.css';

type AppFlow = 'splash' | 'onboarding' | 'auth' | 'questionnaire' | 'app';
type AppScreen = 'home' | 'assessment' | 'tracker' | 'weight' | 'ai' | 'plans' | 'reports' | 'subscription' | 'profile' | 'doctors' | 'community' | 'lifestyle' | 'progress' | 'medications' | 'intelligence';

function AppContent() {
  const { isAuthenticated, user, setUser, setHealthProfile, restoreData, clearData } = useApp();
  const [flow, setFlow] = useState<AppFlow>('splash');
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  useFirebaseMessaging(user?.uid);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) return;

      const appUser = {
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
        email: firebaseUser.email || '',
        avatar: firebaseUser.photoURL || undefined,
        joinDate: firebaseUser.metadata.creationTime || new Date().toISOString(),
        uid: firebaseUser.uid,
      };

      setUser(appUser);
      try {
        const cloudData = await syncService.syncFromCloud(firebaseUser.uid);
        if (cloudData) restoreData(cloudData);
      } catch (error) {
        console.error('Failed to restore session data', error);
      }
    });

    return unsubscribe;
    // AppContext action references are stable enough for this auth bootstrap, but not memoized.
    // Re-subscribing on every render would repeatedly restore the same Firebase session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const seen = localStorage.getItem('sakhi_onboarding_seen');
    if (seen === 'true') setHasSeenOnboarding(true);
  }, []);

  useEffect(() => {
    if (flow === 'onboarding' && hasSeenOnboarding) setFlow('auth');
  }, [flow, hasSeenOnboarding]);

  useEffect(() => {
    if (isAuthenticated && (flow === 'splash' || flow === 'auth')) {
      setFlow('app');
    }
  }, [isAuthenticated, flow]);

  useEffect(() => {
    const initNative = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await StatusBar.setStyle({ style: Style.Dark });
          // Note: Configure status bar appearance as appropriate for your design
        } catch (e) {
          console.log('StatusBar not available', e);
        }

        CapacitorApp.addListener('backButton', () => {
          setActiveScreen((prev) => {
            if (prev !== 'home') {
              return 'home';
            }
            CapacitorApp.exitApp();
            return prev;
          });
        });
      }
    };
    initNative();

    return () => {
      if (Capacitor.isNativePlatform()) {
        CapacitorApp.removeAllListeners();
      }
    };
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

  const handleQuestionnaireComplete = (profile: HealthProfile) => {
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

  const handleLogout = async () => {
    try {
      const { auth } = await import('./lib/firebase');
      await auth.signOut();
      if (Capacitor.isNativePlatform()) {
        const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
        await FirebaseAuthentication.signOut();
      }
    } catch (e) {
      console.error('Sign out error', e);
    }
    clearData();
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
    <div className="min-h-screen bg-[var(--background)] w-full overflow-hidden relative pt-[var(--safe-area-top)] pb-[var(--safe-area-bottom)]">
      <div className="w-full h-full overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-y-auto">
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
          {activeScreen === 'intelligence' && <CycleIntelligenceDashboard onBack={() => setActiveScreen('home')} />}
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
