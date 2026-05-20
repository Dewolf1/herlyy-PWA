import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Check, Crown, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { toast } from 'sonner';
import { startSubscriptionCheckout } from '../services/subscriptionService';

const plans = [
  { id: 'free', name: 'Free', icon: '🌸', price: '₹0', period: 'forever', features: ['Basic cycle tracking', 'Mood logging', 'Limited AI queries (5/month)', 'Community access', 'Educational content'], highlighted: false },
  { id: 'pro', name: 'Pro', icon: '✨', price: '₹299', period: 'per month', features: ['Everything in Free', 'Unlimited AI consultations', 'Personalized diet plans', 'Custom workout routines', 'Advanced analytics', 'Report analysis', 'Priority support', 'Export all data'], highlighted: true, badge: 'Most Popular' },
  { id: 'premium', name: 'Premium', icon: '👑', price: '₹2,999', period: 'per year', features: ['Everything in Pro', 'Monthly doctor consultations', 'Personalized supplements', 'Advanced lab analysis', 'Research participation', 'Exclusive webinars', 'Dedicated health coach', '2 months free'], highlighted: false, badge: 'Best Value' },
];

export function SubscriptionScreen() {
  const { user, subscriptionTier } = useApp();
  const [loadingPlan, setLoadingPlan] = useState('');

  const handleSubscribe = async (planId: string) => {
    if (planId === 'free') { toast.info('You are on the free plan'); return; }
    if (planId === subscriptionTier) { toast.info('Already subscribed'); return; }

    try {
      setLoadingPlan(planId);
      const checkoutUrl = await startSubscriptionCheckout(user?.uid || '', planId as 'pro' | 'premium');
      window.location.href = checkoutUrl;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to start checkout';
      toast.error(message);
    } finally {
      setLoadingPlan('');
    }
  };

  return (
    <div className="pb-24 px-6 pt-6 space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-4"><Crown className="w-8 h-8 text-primary-foreground" /></div>
        <h2 className="text-foreground font-bold text-xl">Choose Your Plan</h2>
        <p className="text-sm text-muted-foreground mt-2">Upgrade for unlimited AI access and personalized care</p>
      </div>
      <div className="space-y-4">
        {plans.map(plan => (
          <Card key={plan.id} className={`p-6 rounded-3xl border-2 shadow-lg transition-all ${plan.highlighted ? 'border-primary bg-gradient-to-br from-primary/5 to-secondary/5 scale-[1.02]' : 'border-border'}`}>
            {plan.badge && <div className="mb-4"><span className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-primary text-primary-foreground"><Sparkles className="w-3 h-3" />{plan.badge}</span></div>}
            <div className="flex items-start justify-between mb-6"><div className="flex items-center gap-3"><div className="text-4xl">{plan.icon}</div><div><h3 className="text-foreground font-bold">{plan.name}</h3><div className="flex items-baseline gap-1 mt-1"><span className="text-2xl text-primary font-bold">{plan.price}</span><span className="text-sm text-muted-foreground">/{plan.period}</span></div></div></div></div>
            <ul className="space-y-3 mb-6">{plan.features.map((f, i) => <li key={i} className="flex items-start gap-2"><Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" /><span className="text-sm text-foreground">{f}</span></li>)}</ul>
            <Button onClick={() => handleSubscribe(plan.id)} disabled={subscriptionTier === plan.id || !!loadingPlan}
              className={`w-full rounded-2xl h-12 ${plan.highlighted ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90' : ''}`}>
              {subscriptionTier === plan.id ? 'Current Plan' : loadingPlan === plan.id ? 'Opening checkout...' : 'Subscribe Now'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
