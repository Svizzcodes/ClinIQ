import React, { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import HospitalMap from '@/components/maps/HospitalMap';
import { mockDoctors, mockHospitals } from '@/data/mockData';
import { Hospital } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Star, CalendarDays, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FindDoctor = () => {
  const { user } = useAuth();
  const { bookAppointment } = useApp();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [bookingDoctor, setBookingDoctor] = useState<typeof mockDoctors[0] | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);

  const handleBook = () => {
    if (!bookingDoctor || !selectedSlot) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    bookAppointment({
      id: `a_${Date.now()}`,
      patientId: user.id,
      doctorId: bookingDoctor.id,
      date: tomorrow.toISOString().split('T')[0],
      time: selectedSlot,
      status: 'upcoming',
      reason: 'Consultation based on smart routing',
    });
    toast({ title: 'Appointment Booked!', description: `With ${bookingDoctor.name} on ${tomorrow.toISOString().split('T')[0]} at ${selectedSlot}` });
    setBookingDoctor(null);
    setSelectedSlot('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
        <MapPin className="h-8 w-8 text-primary" />
        {t('patient.findDoctor')}
      </h1>

      <div className="h-[480px]">
        <HospitalMap
          hospitals={mockHospitals}
          selectedHospitalId={selectedHospital?.id}
          onSelectHospital={(h) => setSelectedHospital(h)}
          autoLocate={true}
          fetchLiveNearby={false}
        />
      </div>

      {selectedHospital && (
        <div className="flex items-center justify-between mt-8 mb-4">
          <h2 className="text-xl font-semibold text-foreground">
            Doctors at {selectedHospital.name}
          </h2>
          <Button variant="outline" size="sm" onClick={() => setSelectedHospital(null)}>
            Show All Hospitals
          </Button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockDoctors
          .filter(doc => !selectedHospital || doc.hospital === selectedHospital.name)
          .map(doc => (
          <GlassCard key={doc.id} hover className={selectedDoctor === doc.id ? 'ring-2 ring-primary' : ''} onClick={() => setSelectedDoctor(doc.id)}>
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground">{doc.name}</h3>
              <p className="text-sm text-muted-foreground">{doc.specialization}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="outline">{doc.department}</Badge>
                <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-cliniq-warning" />{doc.rating}</span>
                <span className="ml-auto font-semibold text-primary">₹{doc.consultationFee}</span>
              </div>
              <p className="text-xs text-muted-foreground">🏥 {doc.hospital} • {doc.experience}y exp</p>
              <Button size="sm" className="w-full mt-2" onClick={(e) => { e.stopPropagation(); setBookingDoctor(doc); }}>
                <CalendarDays className="h-4 w-4 mr-1" /> {t('common.book')}
              </Button>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Booking Dialog */}
      <Dialog open={!!bookingDoctor} onOpenChange={() => setBookingDoctor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book Appointment with {bookingDoctor?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">{bookingDoctor?.department} • {bookingDoctor?.hospital}</p>
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Time Slot</label>
              <Select value={selectedSlot} onValueChange={setSelectedSlot}>
                <SelectTrigger><SelectValue placeholder="Choose a time" /></SelectTrigger>
                <SelectContent>
                  {bookingDoctor?.availableSlots.map(s => (
                    <SelectItem key={s} value={s}><Clock className="h-3 w-3 inline mr-1" />{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDoctor(null)}>{t('common.cancel')}</Button>
            <Button onClick={handleBook} disabled={!selectedSlot}>{t('common.book')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FindDoctor;
