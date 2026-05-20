import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { Heart, Sparkles, Eye, EyeOff } from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { Capacitor } from '@capacitor/core';
import { syncService } from '../services/syncService';

interface AuthScreenProps { onComplete: (isNewSignup?: boolean) => void; }
type AuthView = 'login' | 'signup' | 'forgot';

export function AuthScreen({ onComplete }: AuthScreenProps) {
  const { setUser, restoreData } = useApp();
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const completeFirebaseSignIn = async (firebaseUser: FirebaseUser, isNewUser: boolean) => {
    try {
      const cloudData = await syncService.syncFromCloud(firebaseUser.uid);
      if (cloudData) restoreData(cloudData);
    } catch (err) {
      console.error('Failed to restore from cloud', err);
      toast.warning('Signed in, but cloud restore failed. Your local data is still available.');
    }

    const appUser = {
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      email: firebaseUser.email || '',
      avatar: firebaseUser.photoURL || undefined,
      joinDate: firebaseUser.metadata.creationTime || new Date().toISOString(),
      uid: firebaseUser.uid,
    };

    setUser(appUser);
    await syncService.ensureUserProfile(appUser);
    onComplete(isNewUser);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (view === 'forgot') {
        if (!email.trim()) {
          toast.error('Please enter your email address to reset your password');
          setIsLoading(false);
          return;
        }
        await sendPasswordResetEmail(auth, email);
        toast.success('Password reset link sent to your email!');
        setView('login');
        return;
      }

      if (view === 'signup') {
        if (!name.trim()) {
          toast.error('Please enter your name');
          return;
        }
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, { displayName: name.trim() });
        toast.success(`Welcome to Herlyy, ${name.trim()}! 🌸`);
        await completeFirebaseSignIn(credential.user, true);
        return;
      }

      const credential = await signInWithEmailAndPassword(auth, email, password);
      toast.success('Welcome back! 🌸');
      await completeFirebaseSignIn(credential.user, false);
    } catch (error) {
      console.error('Email auth error:', error);
      const message = error instanceof Error ? error.message.replace('Firebase: ', '') : 'Authentication failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      let user;
      let isNewUser = false;

      if (Capacitor.isNativePlatform()) {
        const result = await FirebaseAuthentication.signInWithGoogle();
        if (result.credential?.idToken) {
          const credential = GoogleAuthProvider.credential(result.credential.idToken);
          const authResult = await signInWithCredential(auth, credential);
          user = authResult.user;
          const additionalInfo = getAdditionalUserInfo(authResult);
          isNewUser = additionalInfo?.isNewUser ?? false;
        } else {
          throw new Error('No idToken from Google Sign In');
        }
      } else {
        const provider = new GoogleAuthProvider();
        const authResult = await signInWithPopup(auth, provider);
        user = authResult.user;
        const additionalInfo = getAdditionalUserInfo(authResult);
        isNewUser = additionalInfo?.isNewUser ?? false;
      }
      
      toast.success(`Welcome to Herlyy, ${user.displayName || 'Beautiful'}! 🌸`);
      await completeFirebaseSignIn(user, isNewUser);

    } catch (error) {
      console.error('Google sign in error:', error);
      toast.error('Failed to sign in with Google');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-background via-muted to-background overflow-y-auto">
      <div className="min-h-full flex flex-col p-6">
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="text-center pt-12 pb-8">
          <motion.div
            animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
            className="text-7xl mb-4 inline-block">🌸</motion.div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-2">Herlyy</h1>
          <p className="text-lg text-muted-foreground font-medium">Your Wellness Companion</p>
          <div className="relative mt-4 h-8">
            <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 2, repeat: Infinity }}
              className="absolute left-1/2 -translate-x-12"><Heart className="w-6 h-6 text-primary/40 fill-primary/20" /></motion.div>
            <motion.div animate={{ y: [5, -5, 5] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              className="absolute left-1/2 translate-x-6"><Sparkles className="w-5 h-5 text-secondary/40" /></motion.div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <Card className="p-8 rounded-[2rem] border-0 shadow-2xl bg-card/95 backdrop-blur-xl max-w-md mx-auto">
            <h2 className="mb-6 text-center font-bold text-2xl text-foreground">
              {view === 'login' && 'Welcome Back'}
              {view === 'signup' && 'Create Account'}
              {view === 'forgot' && 'Reset Password'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {view === 'signup' && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" type="text" placeholder="Enter your name" value={name}
                    onChange={(e) => setName(e.target.value)} required className="rounded-xl h-12" />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Enter your email" value={email}
                  onChange={(e) => setEmail(e.target.value)} required className="rounded-xl h-12" />
              </div>
              {view !== 'forgot' && (
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password"
                      value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-xl h-12 pr-12" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              )}
              {view === 'login' && (
                <div className="text-right">
                  <button type="button" onClick={() => setView('forgot')}
                    className="text-sm text-primary hover:underline font-medium">Forgot Password?</button>
                </div>
              )}
              <Button type="submit" className="w-full rounded-xl h-12 text-base font-semibold" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Loading...
                  </div>
                ) : (
                  <>{view === 'login' && 'Sign In'}{view === 'signup' && 'Create Account'}{view === 'forgot' && 'Send Reset Link'}</>
                )}
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <Button 
                type="button" 
                variant="outline" 
                className="w-full rounded-xl h-12 text-base font-semibold bg-background" 
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 mr-2" />
                Google
              </Button>
            </form>
            <div className="mt-6 text-center">
              {view === 'login' && <p className="text-sm text-muted-foreground">Don't have an account? <button type="button" onClick={() => setView('signup')} className="text-primary hover:underline font-semibold">Sign Up</button></p>}
              {(view === 'signup' || view === 'forgot') && <p className="text-sm text-muted-foreground">Already have an account? <button type="button" onClick={() => setView('login')} className="text-primary hover:underline font-semibold">Sign In</button></p>}
            </div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="mt-auto pt-8 pb-4 text-center"><p className="text-sm text-muted-foreground">Made with 💖 for women's wellness</p></motion.div>
      </div>
    </div>
  );
}
