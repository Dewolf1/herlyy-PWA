import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type {
  Assessment,
  ChatMessage,
  CycleEntry,
  HabitCompletionEntry,
  HealthProfile,
  HealthReport,
  PeriodConfirmation,
  User,
  WeightEntry,
  SymptomEntry,
  InsightEntry,
  Appointment,
  UserHabit,
  DailyWellnessEntry,
} from '../contexts/AppContext';

const USERS_COLLECTION = 'users';

type AppSettings = {
  darkMode: boolean;
  notifications: boolean;
  language: 'en' | 'hi';
  researchConsent: boolean;
  motivationalNudges: boolean;
  wellnessReminders: {
    morning: boolean;
    afternoon: boolean;
    evening: boolean;
  };
};

export interface SyncData {
  cycleEntries: CycleEntry[];
  weightEntries: WeightEntry[];
  chatMessages: ChatMessage[];
  reports: HealthReport[];
  appointments: Appointment[];
  assessments: Assessment[];
  settings: AppSettings;
  subscriptionTier: 'free' | 'pro' | 'premium';
  healthProfile: HealthProfile;
  symptomEntries: SymptomEntry[];
  insights: InsightEntry[];
  habitCompletions: HabitCompletionEntry[];
  userHabits: UserHabit[];
  wellnessEntries: DailyWellnessEntry[];
  periodConfirmations: PeriodConfirmation[];
  lastUpdated?: unknown;
}

const collectionKeys = [
  'cycleEntries',
  'weightEntries',
  'chatMessages',
  'reports',
  'appointments',
  'assessments',
  'symptomEntries',
  'insights',
  'habitCompletions',
  'userHabits',
  'wellnessEntries',
  'periodConfirmations',
] as const;

type CollectionKey = typeof collectionKeys[number];

const removeUndefined = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(removeUndefined);
  } else if (obj !== null && typeof obj === 'object' && obj.constructor === Object) {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, removeUndefined(v)])
    );
  }
  return obj;
};

const getDocumentId = (key: CollectionKey, item: Record<string, unknown>, index: number) => {
  if (typeof item.id === 'string' || typeof item.id === 'number') return String(item.id);
  if (typeof item.date === 'string') {
    if (key === 'habitCompletions' && typeof item.habitId === 'string') return `${item.habitId}_${item.date}`;
    return item.date;
  }
  return String(index);
};

export const syncService = {
  async ensureUserProfile(user: User): Promise<void> {
    if (!user.uid) return;
    const userRef = doc(db, USERS_COLLECTION, user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      name: user.name,
      email: user.email,
      avatar: user.avatar || null,
      joinDate: user.joinDate,
      role: 'patient',
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async syncToCloud(userId: string, data: Partial<SyncData>): Promise<void> {
    if (!userId || !db) return;
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      const metadata: Record<string, unknown> = {
        healthProfile: removeUndefined(data.healthProfile || {}),
        settings: removeUndefined(data.settings || {}),
        subscriptionTier: data.subscriptionTier || 'free',
        lastUpdated: serverTimestamp(),
      };

      await setDoc(userRef, metadata, { merge: true });

      await Promise.all(collectionKeys.map(async (key) => {
        const value = data[key];
        if (!Array.isArray(value)) return;

        const subcollection = collection(userRef, key);
        const existing = await getDocs(subcollection);
        const batch = writeBatch(db);

        existing.docs.forEach((existingDoc) => batch.delete(existingDoc.ref));
        value.forEach((item, index) => {
          const itemRecord = removeUndefined(item) as Record<string, unknown>;
          batch.set(doc(subcollection, getDocumentId(key, itemRecord, index)), itemRecord);
        });

        await batch.commit();
      }));

      console.log('Successfully synced data to Firestore user model.');
    } catch (error) {
      console.error('Error syncing to cloud:', error);
      throw error;
    }
  },

  async syncFromCloud(userId: string): Promise<Partial<SyncData> | null> {
    if (!userId || !db) return null;
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      const result: Partial<SyncData> = {};
      const docSnap = await getDoc(userRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        result.healthProfile = (data.healthProfile || {}) as HealthProfile;
        if (data.settings) result.settings = data.settings as AppSettings;
        if (data.subscriptionTier) result.subscriptionTier = data.subscriptionTier as 'free' | 'pro' | 'premium';
      }

      await Promise.all(collectionKeys.map(async (key) => {
        const snapshot = await getDocs(collection(userRef, key));
        const records = snapshot.docs.map((d) => d.data());
        (result as Record<string, unknown>)[key] = records;
      }));

      if (!docSnap.exists() && collectionKeys.every((key) => ((result as Record<string, unknown>)[key] as unknown[]).length === 0)) {
        return null;
      }

      console.log('Successfully restored data from Firestore user model.');
      return result;
    } catch (error) {
      console.error('Error syncing from cloud:', error);
      throw error;
    }
  },

  async savePushToken(userId: string, token: string): Promise<void> {
    if (!userId || !token) return;
    await setDoc(doc(db, USERS_COLLECTION, userId, 'pushTokens', token), {
      token,
      platform: 'capacitor',
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async deleteUserSubcollectionDocument(userId: string, subcollection: string, id: string): Promise<void> {
    if (!userId || !id) return;
    await deleteDoc(doc(db, USERS_COLLECTION, userId, subcollection, id));
  },

  async createSubscriptionRequest(userId: string, tier: 'pro' | 'premium'): Promise<string> {
    const requestId = `${tier}_${Date.now()}`;
    await setDoc(doc(db, USERS_COLLECTION, userId, 'subscriptionRequests', requestId), {
      tier,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return requestId;
  },

  async createAppointment(userId: string, data: Record<string, unknown>): Promise<string> {
    const appointmentId = `${data.doctorId || 'doctor'}_${data.date}_${data.time}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    
    // Fetch patient info from users/{userId}
    let patientData: any = null;
    try {
      const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
      if (userDoc.exists()) {
        const u = userDoc.data();
        patientData = {
          id: userId,
          name: u.name || 'Unknown Patient',
          age: u.healthProfile?.age || 25,
          blood_group: u.healthProfile?.bloodGroup || 'O+',
          pcos_status: u.healthProfile?.hasPCOS || 'unknown',
        };
      }
    } catch (e) {
      console.error("Failed to fetch patient profile for appointment", e);
    }

    const appDoc = {
      ...data,
      id: appointmentId,
      patientId: userId,
      patient: patientData || { id: userId, name: 'Patient' },
      status: 'upcoming',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Write to subcollection
    await setDoc(doc(db, USERS_COLLECTION, userId, 'appointments', appointmentId), appDoc, { merge: true });

    // Write to root appointments collection
    await setDoc(doc(db, 'appointments', appointmentId), appDoc, { merge: true });

    return appointmentId;
  },

  async getAppointments(userId: string): Promise<Record<string, unknown>[]> {
    if (!userId) return [];
    const snapshot = await getDocs(collection(db, USERS_COLLECTION, userId, 'appointments'));
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async createMedicalReport(userId: string, report: HealthReport): Promise<void> {
    if (!userId) return;
    await setDoc(doc(db, USERS_COLLECTION, userId, 'reports', report.id), {
      ...report,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async updateUserProfile(user: User, data: Partial<SyncData>): Promise<void> {
    if (!user.uid) return;
    await setDoc(doc(db, USERS_COLLECTION, user.uid), {
      uid: user.uid,
      name: user.name,
      email: user.email,
      avatar: user.avatar || null,
      joinDate: user.joinDate,
      role: 'patient',
      healthProfile: removeUndefined(data.healthProfile || {}),
      settings: removeUndefined(data.settings || {}),
      subscriptionTier: data.subscriptionTier || 'free',
      updatedAt: serverTimestamp(),
      }, { merge: true });
  }
};
