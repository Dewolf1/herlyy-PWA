import React from 'react';
import { motion } from 'motion/react';
import { Home, Stethoscope, Sparkles, Heart, Users } from 'lucide-react';

interface BottomNavProps { activeTab: string; onTabChange: (tab: string) => void; }

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'doctors', label: 'Doctor', icon: Stethoscope },
  { id: 'ai', label: 'Herlyy AI', icon: Sparkles, isCenter: true },
  { id: 'tracker', label: 'Lifestyle', icon: Heart },
  { id: 'community', label: 'Community', icon: Users },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-[400px] mx-auto px-4 pb-4" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <svg width="100%" height="90" viewBox="0 0 400 90" fill="none" xmlns="http://www.w3.org/2000/svg" className="pointer-events-auto" style={{ filter: 'drop-shadow(0 -4px 20px hsl(340 90% 76% / 0.15))' }}>
          <path d="M 0,20 Q 200,-20 400,20 L 400,90 L 0,90 Z" fill="hsl(340, 100%, 98%)" />
        </svg>
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-2 pointer-events-auto" style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
          <div className="flex items-end justify-around max-w-[400px] mx-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              if (item.isCenter) {
                return (
                  <motion.button key={item.id} onClick={() => onTabChange(item.id)} className="relative flex flex-col items-center" style={{ transform: 'translateY(-28px)' }} whileTap={{ scale: 0.9 }}>
                    <motion.div animate={isActive ? { scale: 1.1 } : { scale: 1 }} className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F48FB1, #FF6F91)', boxShadow: '0 6px 24px rgba(244, 143, 177, 0.45)' }}><Icon className="w-6 h-6 text-white" strokeWidth={2.2} /></motion.div>
                    <span className="mt-1.5 font-bold" style={{ fontSize: '10px', color: isActive ? '#6A1B4D' : '#7A6C75' }}>{item.label}</span>
                  </motion.button>
                );
              }
              return (
                <motion.button key={item.id} onClick={() => onTabChange(item.id)} className="relative flex flex-col items-center gap-1" style={{ transform: isActive ? 'translateY(-18px)' : 'translateY(0)', transition: '0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }} whileTap={{ scale: 0.9 }}>
                  <div className={`flex items-center justify-center rounded-full ${isActive ? 'shadow-lg' : ''}`} style={{ width: isActive ? '48px' : '40px', height: isActive ? '48px' : '40px', background: isActive ? 'linear-gradient(135deg, #F48FB1, #6A1B4D)' : 'transparent', transition: '0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                    <Icon className={isActive ? 'text-white' : ''} style={{ width: isActive ? '22px' : '20px', height: isActive ? '22px' : '20px', color: isActive ? 'white' : '#7A6C75' }} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className="font-semibold" style={{ fontSize: '10px', opacity: isActive ? 1 : 0.7, color: isActive ? '#6A1B4D' : '#7A6C75' }}>{item.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
