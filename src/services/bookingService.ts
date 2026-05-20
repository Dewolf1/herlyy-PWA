import { Appointment } from '../contexts/AppContext';
import { syncService } from './syncService';

interface BookingInput {
  doctorId: string;
  doctorName: string;
  specialty: string;
  location: string;
  fee: string;
  date: string;
  time: string;
  type: Appointment['type'];
}

export async function bookAppointment(userId: string, input: BookingInput): Promise<Appointment> {
  if (!userId) throw new Error('Please sign in before booking an appointment.');

  const appointment: Appointment = {
    id: `${input.doctorId}_${input.date}_${input.time}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    ...input,
    status: 'upcoming',
    createdAt: new Date().toISOString(),
  };

  await syncService.createAppointment(userId, appointment);
  return appointment;
}
