import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { TopBar } from './TopBar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Stethoscope, Heart, Baby, Thermometer, Activity, Brain, Pill, Phone, MapPin, Star, Clock, ChevronRight, Search, Filter, FileText, ShoppingCart, ClipboardList, CalendarCheck, X } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { BookingModal } from './BookingModal';
import { TelemedicineOverlay } from './TelemedicineOverlay';
import { useApp } from '../contexts/AppContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

const specialties = [
  { id: 'pcos', name: 'PCOS Specialists', icon: Heart, iconBg: 'bg-primary/10', iconColor: 'text-primary', description: 'Expert care for PCOS' },
  { id: 'fertility', name: 'Fertility Experts', icon: Baby, iconBg: 'bg-secondary/10', iconColor: 'text-secondary', description: 'Reproductive health' },
  { id: 'menopause', name: 'Menopause Care', icon: Thermometer, iconBg: 'bg-accent/10', iconColor: 'text-accent-foreground', description: 'Menopause management' },
  { id: 'gynecology', name: 'Gynecologists', icon: Activity, iconBg: 'bg-primary/10', iconColor: 'text-primary', description: "Women's health experts" },
  { id: 'endocrinology', name: 'Endocrinologists', icon: Brain, iconBg: 'bg-secondary/10', iconColor: 'text-secondary', description: 'Hormonal specialists' },
  { id: 'nutrition', name: 'Nutritionists', icon: Pill, iconBg: 'bg-accent/10', iconColor: 'text-accent-foreground', description: 'Diet experts for PCOS' },
];

const indianStates = [
  'All States', 'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Telangana',
  'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Kerala', 'Madhya Pradesh', 'Punjab',
];

const mockDoctors = [
  { id: 1, name: 'Dr. Priya Sharma', specialty: 'PCOS Specialist', experience: '15 years', rating: 4.8, reviews: 234, location: 'Mumbai', state: 'Maharashtra', availability: 'Available Today', fee: 'Free', image: '👩‍⚕️', specialtyId: 'pcos' },
  { id: 2, name: 'Dr. Anjali Mehta', specialty: 'Fertility Expert', experience: '12 years', rating: 4.9, reviews: 189, location: 'Delhi NCR', state: 'Delhi', availability: 'Available Tomorrow', fee: 'Free', image: '👩‍⚕️', specialtyId: 'fertility' },
  { id: 3, name: 'Dr. Kavita Reddy', specialty: 'Endocrinologist', experience: '18 years', rating: 4.7, reviews: 312, location: 'Bangalore', state: 'Karnataka', availability: 'Available Today', fee: 'Free', image: '👩‍⚕️', specialtyId: 'endocrinology' },
  { id: 4, name: 'Dr. Sneha Gupta', specialty: 'Gynecologist', experience: '10 years', rating: 4.6, reviews: 156, location: 'Pune', state: 'Maharashtra', availability: 'Available Today', fee: 'Free', image: '👩‍⚕️', specialtyId: 'gynecology' },
  { id: 5, name: 'Dr. Meera Iyer', specialty: 'Menopause Specialist', experience: '14 years', rating: 4.8, reviews: 201, location: 'Chennai', state: 'Tamil Nadu', availability: 'Available Tomorrow', fee: 'Free', image: '👩‍⚕️', specialtyId: 'menopause' },
  { id: 6, name: 'Nutritionist Riya Patel', specialty: 'PCOS Nutrition Expert', experience: '8 years', rating: 4.9, reviews: 145, location: 'Ahmedabad', state: 'Gujarat', availability: 'Available Today', fee: 'Free', image: '👩‍🍳', specialtyId: 'nutrition' },
  { id: 7, name: 'Dr. Lakshmi Nair', specialty: 'Gynecologist', experience: '20 years', rating: 4.9, reviews: 410, location: 'Kochi', state: 'Kerala', availability: 'Available Today', fee: 'Free', image: '👩‍⚕️', specialtyId: 'gynecology' },
  { id: 8, name: 'Dr. Sunita Rao', specialty: 'PCOS Specialist', experience: '11 years', rating: 4.7, reviews: 178, location: 'Hyderabad', state: 'Telangana', availability: 'Available Tomorrow', fee: 'Free', image: '👩‍⚕️', specialtyId: 'pcos' },
];

const mockPrescriptions = [
  { id: 1, doctor: 'Dr. Priya Sharma', date: 'Feb 15, 2026', medicines: ['Metformin 500mg', 'Inositol 2g', 'Vitamin D3'], status: 'Active' },
  { id: 2, doctor: 'Dr. Kavita Reddy', date: 'Jan 20, 2026', medicines: ['Spironolactone 50mg', 'Folic Acid'], status: 'Completed' },
];

const mockMedicines = [
  { id: 1, name: 'Metformin 500mg', price: '₹120', availability: 'In Stock', image: '💊' },
  { id: 2, name: 'Inositol Powder 2g', price: '₹450', availability: 'In Stock', image: '🧪' },
  { id: 3, name: 'Vitamin D3 60K IU', price: '₹180', availability: 'In Stock', image: '☀️' },
  { id: 4, name: 'Omega-3 Fish Oil', price: '₹350', availability: 'Low Stock', image: '🐟' },
];

const mockAppointments = [
  { id: 1, doctor: 'Dr. Priya Sharma', specialty: 'PCOS Specialist', date: 'Mar 12, 2026', time: '10:00 AM', type: '📹 Video Call', status: 'upcoming' as const, fee: 'Free' },
  { id: 2, doctor: 'Dr. Kavita Reddy', specialty: 'Endocrinologist', date: 'Mar 05, 2026', time: '02:30 PM', type: '🏥 In-Clinic', status: 'completed' as const, fee: 'Free' },
  { id: 3, doctor: 'Dr. Anjali Mehta', specialty: 'Fertility Expert', date: 'Feb 20, 2026', time: '11:00 AM', type: '📞 Audio Call', status: 'completed' as const, fee: 'Free' },
];

export function DoctorsScreen() {
  const { appointments } = useApp();
  const [dbDoctors, setDbDoctors] = useState<any[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('doctors');

  const [selectedState, setSelectedState] = useState('All States');
  const [bookingDoctor, setBookingDoctor] = useState<any>(null);
  const [activeCall, setActiveCall] = useState<any>(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const q = query(collection(db, 'users'), where('role', '==', 'doctor'));
        const snapshot = await getDocs(q);
        const getSpecialtyId = (spec: string = '') => {
          const s = spec.toLowerCase();
          if (s.includes('pcos')) return 'pcos';
          if (s.includes('fertil')) return 'fertility';
          if (s.includes('menopause')) return 'menopause';
          if (s.includes('gyneco') || s.includes('gynaeco')) return 'gynecology';
          if (s.includes('endo') || s.includes('hormon')) return 'endocrinology';
          if (s.includes('nutri') || s.includes('diet')) return 'nutrition';
          return 'gynecology';
        };
        const loaded = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || 'Dr. Unknown',
            specialty: data.specialization || 'Gynecologist',
            experience: '10+ years',
            rating: 4.9,
            reviews: 124,
            location: data.clinic_name || 'Clinic',
            state: 'Maharashtra', // default for indianStates filter
            availability: 'Available Today',
            fee: 'Free', // Available for free
            image: '👩‍⚕️',
            specialtyId: getSpecialtyId(data.specialization),
          };
        });
        setDbDoctors(loaded);
      } catch (err) {
        console.error('Error fetching doctors:', err);
      }
    };
    fetchDoctors();
  }, []);

  const allDoctors = [...dbDoctors, ...mockDoctors];

  const filteredDoctors = allDoctors.filter(d => {
    const matchSpecialty = !selectedSpecialty || d.specialtyId === selectedSpecialty;
    const matchSearch = !searchQuery || d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.specialty.toLowerCase().includes(searchQuery.toLowerCase()) || d.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchState = selectedState === 'All States' || d.state === selectedState;
    return matchSpecialty && matchSearch && matchState;
  });
  const displayedAppointments = [
    ...appointments.map(apt => ({
      id: apt.id,
      doctorId: apt.doctorId,
      doctor: apt.doctorName,
      specialty: apt.specialty,
      date: new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: apt.time,
      type: apt.type === 'video' ? '📹 Video Call' : apt.type === 'audio' ? '📞 Audio Call' : '🏥 In-Clinic',
      status: apt.status,
      fee: apt.fee,
    })),
    ...mockAppointments,
  ];

  return (
    <div className="pb-32 min-h-screen bg-background">
      <TopBar title="Health Hub" subtitle="Doctors, prescriptions & medicines" />

      <div className="px-5 space-y-5">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-4 h-12 bg-muted/50 rounded-2xl p-1">
            <TabsTrigger value="doctors" className="rounded-xl text-[10px] font-medium">
              <Stethoscope className="w-3 h-3 mr-1" />Doctors
            </TabsTrigger>
            <TabsTrigger value="appointments" className="rounded-xl text-[10px] font-medium">
              <CalendarCheck className="w-3 h-3 mr-1" />Bookings
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="rounded-xl text-[10px] font-medium">
              <ClipboardList className="w-3 h-3 mr-1" />Rx
            </TabsTrigger>
            <TabsTrigger value="medicines" className="rounded-xl text-[10px] font-medium">
              <ShoppingCart className="w-3 h-3 mr-1" />Meds
            </TabsTrigger>
          </TabsList>

          <TabsContent value="doctors" className="mt-5 space-y-5">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input type="text" placeholder="Search doctors, specialties..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-6 rounded-2xl bg-card border-0 shadow-md text-base" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              {indianStates.map(state => (
                <button
                  key={state}
                  onClick={() => setSelectedState(state)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedState === state
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {state}
                </button>
              ))}
            </div>

            {!selectedSpecialty && (
              <>
                <h3 className="font-bold text-foreground">Select Specialty</h3>
                <div className="grid grid-cols-2 gap-3">
                  {specialties.map((spec, i) => {
                    const Icon = spec.icon;
                    return (
                      <motion.div key={spec.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.05 * i }} whileTap={{ scale: 0.95 }} onClick={() => setSelectedSpecialty(spec.id)}>
                        <Card className="p-4 bg-card border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                          <div className={`w-12 h-12 rounded-2xl ${spec.iconBg} flex items-center justify-center mb-3`}>
                            <Icon className={`w-6 h-6 ${spec.iconColor}`} />
                          </div>
                          <h4 className="font-bold text-foreground text-sm mb-1">{spec.name}</h4>
                          <p className="text-xs text-muted-foreground">{spec.description}</p>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}

            {selectedSpecialty && (
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-foreground">{specialties.find(s => s.id === selectedSpecialty)?.name}</h3>
                  <p className="text-sm text-muted-foreground">{filteredDoctors.length} doctors available</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setSelectedSpecialty(null)}>View All</Button>
              </div>
            )}

            <h3 className="font-bold text-foreground">🩺 Doctors Near You</h3>
            <div className="space-y-4">
              <AnimatePresence>
                {filteredDoctors.map((doctor, i) => (
                  <motion.div key={doctor.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }} transition={{ delay: 0.05 * i }}>
                    <Card className="p-4 bg-card border-0 shadow-md">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-3xl flex-shrink-0">
                          {doctor.image}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <div className="min-w-0">
                              <h4 className="font-bold text-foreground text-sm truncate">{doctor.name}</h4>
                              <p className="text-xs text-muted-foreground">{doctor.specialty}</p>
                            </div>
                            <div className="flex items-center gap-1 bg-secondary/10 px-2 py-0.5 rounded-lg flex-shrink-0">
                              <Star className="w-3 h-3 text-secondary fill-secondary" />
                              <span className="text-xs font-bold text-secondary">{doctor.rating}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 mb-2 text-xs text-muted-foreground">
                            <span>{doctor.experience}</span>
                            <span>·</span>
                            <span>{doctor.reviews} reviews</span>
                          </div>
                          <div className="flex items-center gap-1 mb-2 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" /><span>{doctor.location}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-green-600" />
                              <span className="text-xs font-medium text-green-600">{doctor.availability}</span>
                            </div>
                            <span className="text-sm font-bold text-primary">{doctor.fee}</span>
                          </div>
                        </div>
                      </div>
                      <Button className="w-full mt-3 rounded-xl h-10" onClick={() => setBookingDoctor(doctor)}>
                        <Phone className="w-4 h-4 mr-2" />Book Consultation
                      </Button>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredDoctors.length === 0 && (
                <div className="text-center py-12">
                  <Stethoscope className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-bold text-foreground mb-2">No doctors found</h3>
                  <p className="text-sm text-muted-foreground">Try adjusting your search</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">Your Appointments</h3>
              <span className="text-xs text-muted-foreground">{displayedAppointments.filter(a => a.status === 'upcoming').length} upcoming</span>
            </div>

            {displayedAppointments.filter(a => a.status === 'upcoming').length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-primary">📅 Upcoming</p>
                {displayedAppointments.filter(a => a.status === 'upcoming').map(apt => (
                  <Card key={apt.id} className="p-4 bg-card border-0 shadow-md rounded-2xl">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl">👩‍⚕️</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-foreground text-sm">{apt.doctor}</h4>
                        <p className="text-xs text-muted-foreground">{apt.specialty}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarCheck className="w-3 h-3" />{apt.date}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{apt.time}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-muted-foreground">{apt.type}</span>
                          <span className="text-sm font-bold text-primary">{apt.fee}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button variant="outline" size="sm" className="flex-1 rounded-xl" onClick={() => toast.info('Reschedule coming soon')}>Reschedule</Button>
                      <Button size="sm" className="flex-1 rounded-xl" onClick={() => setActiveCall({
                        id: String(apt.id),
                        doctorId: apt.doctorId || '1',
                        doctorName: apt.doctor,
                        specialty: apt.specialty,
                        date: apt.date,
                        time: apt.time,
                        type: apt.type,
                        fee: apt.fee
                      })}>
                        <Phone className="w-3.5 h-3.5 mr-1" />Join
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {displayedAppointments.filter(a => a.status === 'completed').length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground">✅ Completed</p>
                {displayedAppointments.filter(a => a.status === 'completed').map(apt => (
                  <Card key={apt.id} className="p-4 bg-card border-0 shadow-sm rounded-2xl opacity-80">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-xl">👩‍⚕️</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-foreground text-sm">{apt.doctor}</h4>
                        <p className="text-xs text-muted-foreground">{apt.specialty}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{apt.date} · {apt.time}</span>
                          <span>{apt.type}</span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded-full bg-secondary/10 text-secondary font-medium">Done</span>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3 rounded-xl" onClick={() => toast.info('Booking again...')}>
                      Book Again
                    </Button>
                  </Card>
                ))}
              </div>
            )}

            {displayedAppointments.length === 0 && (
              <div className="text-center py-12">
                <CalendarCheck className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-bold text-foreground mb-2">No appointments yet</h3>
                <p className="text-sm text-muted-foreground">Book a doctor to see your appointments here</p>
                <Button className="mt-4 rounded-xl" onClick={() => setActiveTab('doctors')}>Find a Doctor</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="prescriptions" className="mt-5 space-y-4">
            <h3 className="font-bold text-foreground">Your Prescriptions</h3>
            {mockPrescriptions.map(rx => (
              <Card key={rx.id} className="p-4 bg-card border-0 shadow-md">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground text-sm">{rx.doctor}</h4>
                      <p className="text-xs text-muted-foreground">{rx.date}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${rx.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>{rx.status}</span>
                </div>
                <div className="bg-muted/30 rounded-xl p-3">
                  <p className="text-xs text-muted-foreground mb-2">Medicines prescribed:</p>
                  <ul className="space-y-1">
                    {rx.medicines.map((med, i) => (
                      <li key={i} className="text-sm text-foreground flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />{med}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm" className="flex-1 rounded-xl" onClick={() => toast.info('Download coming soon')}>
                    <FileText className="w-3.5 h-3.5 mr-1.5" />Download PDF
                  </Button>
                  <Button size="sm" className="flex-1 rounded-xl" onClick={() => { setActiveTab('medicines'); toast.success('Showing medicines to buy'); }}>
                    <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />Buy Medicines
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="medicines" className="mt-5 space-y-4">
            <h3 className="font-bold text-foreground">Buy Medicines</h3>
            <Card className="p-4 bg-gradient-to-br from-primary/10 to-secondary/10 border-0 rounded-2xl">
              <p className="text-sm text-foreground font-medium">💊 PCOS Essentials</p>
              <p className="text-xs text-muted-foreground mt-1">Curated medicines recommended for PCOS management</p>
            </Card>
            <div className="space-y-3">
              {mockMedicines.map(med => (
                <Card key={med.id} className="p-4 bg-card border-0 shadow-md">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center text-2xl flex-shrink-0">{med.image}</div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-foreground text-sm">{med.name}</h4>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-base font-bold text-primary">{med.price}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${med.availability === 'In Stock' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{med.availability}</span>
                      </div>
                    </div>
                    <Button size="sm" className="rounded-xl flex-shrink-0" onClick={() => toast.success(`${med.name} added to cart!`)}>
                      Add
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            <Button className="w-full rounded-2xl h-12 mt-2" onClick={() => toast.info('Checkout coming soon!')}>
              <ShoppingCart className="w-4 h-4 mr-2" />View Cart & Checkout
            </Button>
          </TabsContent>
        </Tabs>
      </div>
      {bookingDoctor && <BookingModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} />}
      {activeCall && <TelemedicineOverlay appointment={activeCall} onClose={() => setActiveCall(null)} />}
    </div>
  );
}
