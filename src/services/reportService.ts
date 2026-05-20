import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { HealthReport } from '../contexts/AppContext';
import { syncService } from './syncService';

const getReportType = (file: File): HealthReport['type'] => {
  const lower = file.name.toLowerCase();
  if (lower.includes('ultrasound') || lower.includes('scan')) return 'ultrasound';
  return 'blood';
};

export async function uploadHealthReport(userId: string, file: File): Promise<HealthReport> {
  if (!userId) throw new Error('You must be signed in to upload reports.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Report must be 10MB or smaller.');

  const id = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storagePath = `users/${userId}/reports/${id}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, {
    contentType: file.type || 'application/octet-stream',
    customMetadata: { originalName: file.name },
  });

  const fileUrl = await getDownloadURL(storageRef);
  const report: HealthReport = {
    id,
    type: getReportType(file),
    name: file.name,
    date: new Date().toISOString(),
    fileName: file.name,
    fileUrl,
    storagePath,
    contentType: file.type,
    size: file.size,
    data: {},
  };

  await syncService.createMedicalReport(userId, report);
  return report;
}
