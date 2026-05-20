import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { X, Check, Clock } from 'lucide-react';
import { useApp, PeriodConfirmation } from '../contexts/AppContext';
import { getCurrentCycleInfo } from '../services/cycleService';

export function PeriodConfirmationDialog() {
  const { healthProfile, cycleEntries, addPeriodConfirmation, addCycleEntry, periodConfirmations } = useApp();

  const currentInfo = getCurrentCycleInfo(cycleEntries, healthProfile);
  const today = new Date().toISOString().split('T')[0];

  // Calculate expected period date
  const cycleLength = healthProfile.averageCycleLength || 28;
  const lastPeriod = healthProfile.lastPeriodDate ? new Date(healthProfile.lastPeriodDate) : null;

  if (!lastPeriod) return null;

  const expectedDate = new Date(lastPeriod);
  expectedDate.setDate(expectedDate.getDate() + cycleLength);
  const expectedDateStr = expectedDate.toISOString().split('T')[0];

  // Check if we should show the dialog
  const todayDate = new Date(today);
  const isOnOrPastExpected = todayDate >= expectedDate;

  // Already confirmed or dismissed for this cycle?
  const existing = periodConfirmations.find(p => p.expectedDate === expectedDateStr);
  if (existing?.confirmedDate || existing?.dismissed) return null;

  // Only show if we're on or past the expected date
  if (!isOnOrPastExpected) return null;

  const delayDays = Math.floor((todayDate.getTime() - expectedDate.getTime()) / (1000 * 60 * 60 * 24));

  const handleConfirm = () => {
    addPeriodConfirmation({
      expectedDate: expectedDateStr,
      confirmedDate: today,
      delayDays,
      dismissed: false,
    });
    // Also add cycle entry
    addCycleEntry({
      date: today,
      isPeriod: true,
      symptoms: [],
      notes: delayDays > 0 ? `Period started ${delayDays} day(s) late` : 'Period started on time',
    });
  };

  const handleNotYet = () => {
    // Don't dismiss — we'll ask again tomorrow
    // Just update the delay counter
    addPeriodConfirmation({
      expectedDate: expectedDateStr,
      delayDays: delayDays + 1,
      dismissed: false,
    });
  };

  const handleDismiss = () => {
    addPeriodConfirmation({
      expectedDate: expectedDateStr,
      delayDays,
      dismissed: true,
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6"
      >
        <motion.div
          initial={{ scale: 0.8, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          <Card className="p-6 rounded-3xl shadow-2xl bg-card max-w-sm w-full relative">
            <button onClick={handleDismiss} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-5xl mb-4"
              >
                🩸
              </motion.div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                {delayDays === 0 ? 'Period Day!' : `Period Check-in`}
              </h3>
              <p className="text-sm text-muted-foreground">
                {delayDays === 0
                  ? 'Your period is expected today. Did it start?'
                  : `Your period was expected ${delayDays} day${delayDays > 1 ? 's' : ''} ago. Has it started?`}
              </p>
            </div>

            {delayDays > 0 && (
              <div className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl p-3 mb-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  {delayDays <= 3 ? 'A slight delay is normal. Track it here!' :
                   delayDays <= 7 ? 'Consider logging any stress or lifestyle changes.' :
                   'A significant delay — consider checking in with your doctor.'}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleNotYet}
                className="flex-1 rounded-2xl h-12 font-semibold"
              >
                Not Yet
              </Button>
              <Button
                onClick={handleConfirm}
                className="flex-1 rounded-2xl h-12 font-semibold bg-primary"
              >
                <Check className="w-4 h-4 mr-2" />
                Yes, Started!
              </Button>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
