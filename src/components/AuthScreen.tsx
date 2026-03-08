import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { Heart, Sparkles } from 'lucide-react';

interface AuthScreenProps { onComplete: () => void; }
type AuthView = 'login' | 'signup' | 'forgot';

export function AuthScreen({ onComplete }: AuthScreenProps) {
  const { setUser } = useApp();
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (view === 'forgot') { toast.success('Password reset link sent to your email!'); setView('login'); setIsLoading(false); return; }
    if (view === 'signup') { setUser({ name, email, joinDate: new Date().toISOString() }); toast.success(`Welcome to Sakhi, ${name}! 🌸`); }
    else { setUser({ name: email.split('@')[0], email, joinDate: new Date().toISOString() }); toast.success('Welcome back! 🌸'); }
    setIsLoading(false);
    onComplete();
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-[#FFF8F3] via-[#FFF5ED] to-[#F5DEB3] overflow-y-auto">
      <div className="min-h-full flex flex-col p-6">
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center pt-12 pb-8">
          <motion.div animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }} className="text-7xl mb-4 inline-block">🌸</motion.div>
          <h1 className="text-4xl font-display font-bold mb-2">Sakhi</h1>
          <p className="text-lg text-[var(--muted-foreground)] font-medium">Your PCOS Companion</p>
          <div className="relative mt-4 h-8">
            <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute left-1/2 -translate-x-12"><Heart className="w-6 h-6 text-[var(--primary)]/40 fill-[var(--primary)]/20" /></motion.div>
            <motion.div animate={{ y: [5, -5, 5] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} className="absolute left-1/2 translate-x-6"><Sparkles className="w-5 h-5 text-[var(--secondary)]/40" /></motion.div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <Card className="p-8 rounded-[2rem] border-0 shadow-2xl bg-white/95 backdrop-blur-xl max-w-md mx-auto">
            <h2 className="mb-6 text-center font-bold text-2xl">{view === 'login' && 'Welcome Back'}{view === 'signup' && 'Create Account'}{view === 'forgot' && 'Reset Password'}</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {view === 'signup' && <div className="space-y-2"><Label htmlFor="name">Full Name</Label><Input id="name" type="text" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required /></div>}
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              {view !== 'forgot' && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>}
              {view === 'login' && <div className="text-right"><button type="button" onClick={() => setView('forgot')} className="text-sm text-[var(--primary)] hover:underline font-medium">Forgot Password?</button></div>}
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>{isLoading ? 'Loading...' : <>{view === 'login' && 'Sign In'}{view === 'signup' && 'Create Account'}{view === 'forgot' && 'Send Reset Link'}</>}</Button>
            </form>
            <div className="mt-6 text-center">
              {view === 'login' && <p className="text-sm text-[var(--muted-foreground)]">Don't have an account? <button type="button" onClick={() => setView('signup')} className="text-[var(--primary)] hover:underline font-semibold">Sign Up</button></p>}
              {(view === 'signup' || view === 'forgot') && <p className="text-sm text-[var(--muted-foreground)]">Already have an account? <button type="button" onClick={() => setView('login')} className="text-[var(--primary)] hover:underline font-semibold">Sign In</button></p>}
            </div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-auto pt-8 pb-4 text-center"><p className="text-sm text-[var(--muted-foreground)]">Made with 💖 for Indian women</p></motion.div>
      </div>
    </div>
  );
}
