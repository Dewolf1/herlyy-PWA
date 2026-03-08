interface WellnessReminder {
  message: string;
  icon: string;
}

interface WellnessReminderSettings {
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
}

export function initializeWellnessReminders(
  settings: WellnessReminderSettings,
  onReminder: (reminder: WellnessReminder) => void
): () => void {
  // Placeholder - would set up interval-based reminders
  return () => {};
}
