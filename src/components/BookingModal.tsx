import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Calendar, Clock, Phone, MapPin, Star, CheckCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../contexts/AppContext';
import { bookAppointment } from '../services/bookingService';

interface Doctor {
  id: number | string;
  name: string;
  specialty: string;
  experience: string;
  rating: number;
  reviews: number;
  location: string;
  fee: string;
  image: string;
}

interface Props {
  doctor: Doctor;
  onClose: () => void;
}

const timeSlots = [
  { time: '09:00 AM', available: true },
  { time: '09:30 AM', available: false },
  { time: '10:00 AM', available: true },
  { time: '10:30 AM', available: true },
  { time: '11:00 AM', available: false },
  { time: '11:30 AM', available: true },
  { time: '02:00 PM', available: true },
  { time: '02:30 PM', available: true },
  { time: '03:00 PM', available: false },
  { time: '03:30 PM', available: true },
  { time: '04:00 PM', available: true },
  { time: '04:30 PM', available: true },
];

const consultTypes = [
  { id: 'video', label: '📹 Video Call', desc: 'Face-to-face virtual consultation' },
  { id: 'audio', label: '📞 Audio Call', desc: 'Voice consultation' },
  { id: 'clinic', label: '🏥 In-Clinic', desc: 'Visit the doctor in person' },
];

function getNextDays(count: number) {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      date: d.toISOString().split('T')[0],
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      isToday: i === 0,
    });
  }
  return days;
}

export function BookingModal({ doctor, onClose }: Props) {
  const { user, addAppointment } = useApp();
  const [step, setStep] = useState<'schedule' | 'confirm' | 'success'>('schedule');
  const [selectedDate, setSelectedDate] = useState(getNextDays(7)[0].date);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedType, setSelectedType] = useState('video');
  const days = getNextDays(7);

  const handleConfirm = async () => {
    try {
      const appointment = await bookAppointment(user?.uid || '', {
        doctorId: String(doctor.id),
        doctorName: doctor.name,
        specialty: doctor.specialty,
        location: doctor.location,
        fee: doctor.fee,
        date: selectedDate,
        time: selectedTime,
        type: selectedType as 'video' | 'audio' | 'clinic',
      });
      addAppointment(appointment);
      setStep('success');
      toast.success('Appointment booked successfully! 🎉');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Booking failed';
      toast.error(message);
    }
  };

  const selectedDay = days.find(d => d.date === selectedDate);
  const selectedConsultType = consultTypes.find(c => c.id === selectedType);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[200]" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-x-0 bottom-0 z-[200] max-w-md mx-auto">
        <div className="bg-card rounded-t-[2.5rem] shadow-2xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-card z-10 px-6 pt-6 pb-3 border-b border-border/50">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-foreground">
                {step === 'schedule' && 'Book Appointment'}
                {step === 'confirm' && 'Confirm Booking'}
                {step === 'success' && 'Booking Confirmed!'}
              </h2>
              <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <X className="w-4 h-4" />
              </motion.button>
            </div>
            {/* Doctor info */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-2xl">{doctor.image}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-foreground text-sm truncate">{doctor.name}</h3>
                <p className="text-xs text-muted-foreground">{doctor.specialty} · {doctor.experience}</p>
              </div>
              <div className="flex items-center gap-1 bg-secondary/10 px-2 py-0.5 rounded-lg">
                <Star className="w-3 h-3 text-secondary fill-secondary" />
                <span className="text-xs font-bold text-secondary">{doctor.rating}</span>
              </div>
            </div>
          </div>

          <div className="p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
            {step === 'schedule' && (
              <div className="space-y-5">
                {/* Consultation Type */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Consultation Type</h4>
                  <div className="space-y-2">
                    {consultTypes.map(type => (
                      <motion.button key={type.id} whileTap={{ scale: 0.98 }} onClick={() => setSelectedType(type.id)}
                        className={`w-full p-3 rounded-2xl text-left transition-all flex items-center gap-3 ${
                          selectedType === type.id ? 'bg-primary/10 ring-2 ring-primary' : 'bg-muted/50'
                        }`}>
                        <span className="text-lg">{type.label.split(' ')[0]}</span>
                        <div>
                          <p className="text-sm font-medium text-foreground">{type.label.split(' ').slice(1).join(' ')}</p>
                          <p className="text-[10px] text-muted-foreground">{type.desc}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Date Selection */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Select Date</h4>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {days.map(day => (
                      <motion.button key={day.date} whileTap={{ scale: 0.95 }} onClick={() => setSelectedDate(day.date)}
                        className={`flex flex-col items-center px-3.5 py-2.5 rounded-2xl min-w-[60px] transition-all ${
                          selectedDate === day.date ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted/50 text-foreground'
                        }`}>
                        <span className="text-[10px] font-medium opacity-80">{day.day}</span>
                        <span className="text-lg font-bold">{day.num}</span>
                        <span className="text-[10px] opacity-70">{day.month}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Available Slots</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map(slot => (
                      <motion.button key={slot.time} whileTap={slot.available ? { scale: 0.95 } : {}}
                        onClick={() => slot.available && setSelectedTime(slot.time)}
                        disabled={!slot.available}
                        className={`py-2.5 rounded-xl text-xs font-medium transition-all ${
                          !slot.available ? 'bg-muted/30 text-muted-foreground/50 line-through cursor-not-allowed' :
                          selectedTime === slot.time ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted/50 text-foreground hover:bg-muted'
                        }`}>
                        {slot.time}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Fee */}
                <Card className="p-4 border-0 bg-muted/30 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Consultation Fee</span>
                    <span className="text-lg font-bold text-primary">{doctor.fee}</span>
                  </div>
                </Card>

                <Button className="w-full rounded-2xl h-12 text-base font-semibold" disabled={!selectedTime}
                  onClick={() => setStep('confirm')}>
                  Continue to Confirm
                </Button>
              </div>
            )}

            {step === 'confirm' && (
              <div className="space-y-5">
                <Card className="p-5 border-0 bg-muted/30 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm font-bold text-foreground">{selectedDay?.day}, {selectedDay?.num} {selectedDay?.month}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Time</p>
                      <p className="text-sm font-bold text-foreground">{selectedTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Type</p>
                      <p className="text-sm font-bold text-foreground">{selectedConsultType?.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="text-sm font-bold text-foreground">{doctor.location}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4 border-0 bg-primary/10 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Total Amount</span>
                    <span className="text-xl font-bold text-primary">{doctor.fee}</span>
                  </div>
                </Card>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1 rounded-2xl h-12" onClick={() => setStep('schedule')}>
                    <ChevronLeft className="w-4 h-4 mr-1" />Back
                  </Button>
                  <Button className="flex-1 rounded-2xl h-12 text-base font-semibold" onClick={handleConfirm}>
                    Confirm Booking
                  </Button>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="text-center py-6 space-y-5">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  className="w-20 h-20 rounded-full bg-secondary/15 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10 text-secondary" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Booking Confirmed! 🎉</h3>
                  <p className="text-sm text-muted-foreground">Your appointment with {doctor.name} has been booked</p>
                </div>
                <Card className="p-4 border-0 bg-muted/30 rounded-2xl text-left space-y-2">
                  <p className="text-xs text-muted-foreground">📅 {selectedDay?.day}, {selectedDay?.num} {selectedDay?.month} at {selectedTime}</p>
                  <p className="text-xs text-muted-foreground">{selectedConsultType?.label} · {doctor.location}</p>
                  <p className="text-xs font-bold text-primary">Fee: {doctor.fee}</p>
                </Card>
                <Button className="w-full rounded-2xl h-12" onClick={onClose}>Done</Button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
