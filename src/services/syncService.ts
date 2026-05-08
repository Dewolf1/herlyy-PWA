import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

const COLLECTION_NAME = 'user_backups';

export interface SyncData {
  cycleEntries: any[];
  weightEntries: any[];
  healthProfile: any;
  symptomEntries: any[];
  habitCompletions: any[];
  periodConfirmations: any[];
  lastUpdated?: any;
}

export const syncService = {
  /**
   * Pushes local app data to Firestore for a specific user.
   */
  async syncToCloud(userId: string, data: Partial<SyncData>): Promise<void> {
    if (!userId || !db) return;
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      await setDoc(docRef, {
        ...data,
        lastUpdated: serverTimestamp()
      }, { merge: true });
      console.log('Successfully synced data to cloud.');
    } catch (error) {
      console.error('Error syncing to cloud:', error);
      throw error;
    }
  },

  /**
   * Fetches the user backup from Firestore.
   */
  async syncFromCloud(userId: string): Promise<SyncData | null> {
    if (!userId || !db) return null;
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        console.log('Successfully restored data from cloud.');
        return docSnap.data() as SyncData;
      }
      return null;
    } catch (error) {
      console.error('Error syncing from cloud:', error);
      throw error;
    }
  }
};
