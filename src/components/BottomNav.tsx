import React from 'react';
import { motion } from 'motion/react';
import { Home, Stethoscope, Sparkles, Heart, Users } from 'lucide-react';

interface BottomNavProps { activeTab: string; onTabChange: (tab: string) => void; }

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'doctors', label: 'Doctor', icon: Stethoscope },
  { id: 'ai', label: 'Herlyy AI', icon: Sparkles, isCenter: true },
  { id: 'lifestyle', label: 'Lifestyle', icon: Heart },
  { id: 'community', label: 'Community', icon: Users },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-[400px] mx-auto px-4 pb-4" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <div data-tutorial="bottom-nav" className="pointer-events-auto rounded-[2rem] bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl mx-2"
          style={{ boxShadow: '0 -4px 30px hsl(var(--primary) / 0.12)' }}>
          <div className="flex items-end justify-around px-2 pt-2 pb-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              if (item.isCenter) {
                return (
                  <motion.button key={item.id} onClick={() => onTabChange(item.id)}
                    className="relative flex flex-col items-center -mt-7" whileTap={{ scale: 0.9 }}>
                    <motion.div animate={isActive ? { scale: 1.1 } : { scale: 1 }}
                      className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg"
                      style={{ boxShadow: '0 6px 24px hsl(var(--primary) / 0.45)' }}>
                      <Icon className="w-6 h-6 text-primary-foreground" strokeWidth={2.2} />
                    </motion.div>
                    <span className={`mt-1.5 font-bold text-[10px] ${isActive ? 'text-secondary' : 'text-muted-foreground'}`}>
                      {item.label}
                    </span>
                  </motion.button>
                );
              }
              return (
                <motion.button key={item.id} onClick={() => onTabChange(item.id)}
                  className="relative flex flex-col items-center gap-1 pt-1"
                  style={{ transform: isActive ? 'translateY(-10px)' : 'translateY(0)', transition: '0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                  whileTap={{ scale: 0.9 }}>
                  <div className={`flex items-center justify-center rounded-full transition-all duration-300
                    ${isActive ? 'w-12 h-12 bg-gradient-to-br from-primary to-secondary shadow-lg' : 'w-10 h-10'}`}>
                    <Icon className={isActive ? 'w-[22px] h-[22px] text-primary-foreground' : 'w-5 h-5 text-muted-foreground'}
                      strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className={`font-semibold text-[10px] ${isActive ? 'text-secondary opacity-100' : 'text-muted-foreground opacity-70'}`}>
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
