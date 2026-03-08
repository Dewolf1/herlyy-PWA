import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Bell, X, Droplets, Pill, Calendar, Stethoscope, Check, Clock } from 'lucide-react';
import { toast } from 'sonner';

export interface AppNotification {
  id: string;
  type: 'water' | 'medication' | 'period' | 'appointment' | 'wellness';
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon: string;
}

const defaultNotifications: AppNotification[] = [
  { id: '1', type: 'water', title: 'Hydration Reminder', message: 'Time for a glass of water! 💧 You\'ve had 3/8 cups today.', time: '2 min ago', read: false, icon: '💧' },
  { id: '2', type: 'medication', title: 'Medication Due', message: 'Time to take Metformin (500mg). Don\'t skip!', time: '15 min ago', read: false, icon: '💊' },
  { id: '3', type: 'period', title: 'Period Prediction', message: 'Your period is expected in 3 days. Be prepared! 🌸', time: '1 hour ago', read: false, icon: '📅' },
  { id: '4', type: 'wellness', title: 'Wellness Check', message: 'How are you feeling today? Log your mood & symptoms.', time: '3 hours ago', read: true, icon: '🧘' },
  { id: '5', type: 'appointment', title: 'Upcoming Appointment', message: 'Dr. Priya Sharma tomorrow at 10:00 AM (Video)', time: '5 hours ago', read: true, icon: '🩺' },
];

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationCenter({ open, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>(defaultNotifications);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'water': return 'bg-primary/15';
      case 'medication': return 'bg-accent/15';
      case 'period': return 'bg-secondary/15';
      case 'appointment': return 'bg-primary/10';
      case 'wellness': return 'bg-mint/20';
      default: return 'bg-muted';
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-[200]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 inset-x-4 z-[201] max-w-sm mx-auto">
            <Card className="rounded-3xl border-0 shadow-2xl bg-card/98 backdrop-blur-xl overflow-hidden">
              <div className="p-5 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-foreground">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <motion.button whileTap={{ scale: 0.9 }} onClick={markAllRead}
                        className="text-[10px] font-medium text-primary">
                        Mark all read
                      </motion.button>
                    )}
                    <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                      className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                      <X className="w-3.5 h-3.5 text-muted-foreground" />
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-3 space-y-2">
                {notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">All caught up! 🎉</p>
                  </div>
                ) : (
                  notifications.map((notif, i) => (
                    <motion.div key={notif.id}
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => markAsRead(notif.id)}
                      className={`p-3.5 rounded-2xl flex items-start gap-3 cursor-pointer transition-all
                        ${notif.read ? 'bg-muted/30' : `${getTypeColor(notif.type)} shadow-sm`}`}>
                      <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                        {notif.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-xs font-semibold ${notif.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                            {notif.title}
                          </p>
                          <motion.button whileTap={{ scale: 0.8 }} onClick={(e) => { e.stopPropagation(); dismissNotification(notif.id); }}
                            className="text-muted-foreground/50 hover:text-muted-foreground flex-shrink-0">
                            <X className="w-3 h-3" />
                          </motion.button>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{notif.message}</p>
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <Clock className="w-3 h-3 text-muted-foreground/60" />
                          <span className="text-[9px] text-muted-foreground/60">{notif.time}</span>
                          {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-primary ml-1" />}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Hook for scheduling in-app notifications
export function useNotificationScheduler(settings: { notifications: boolean; wellnessReminders: any }) {
  useEffect(() => {
    if (!settings.notifications) return;

    const intervals: NodeJS.Timeout[] = [];

    // Water reminder every 2 hours
    if (settings.wellnessReminders?.morning || settings.wellnessReminders?.afternoon) {
      const waterInterval = setInterval(() => {
        toast('💧 Time for a glass of water!', { duration: 5000 });
      }, 2 * 60 * 60 * 1000);
      intervals.push(waterInterval);
    }

    return () => intervals.forEach(clearInterval);
  }, [settings.notifications, settings.wellnessReminders]);
}
