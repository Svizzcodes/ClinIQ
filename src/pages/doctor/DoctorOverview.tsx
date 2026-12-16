import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, Users, ArrowRight, Clock, Bell } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { mockPatients } from '@/data/mockData';

const DoctorOverview = () => {
  const { user } = useAuth();
  const { getDoctorPatientIds } = useApp();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  if (!user) return null;

  const patientIds = getDoctorPatientIds(user.id);

  // Generate calendar days
  const today = new Date();
  const currentMonth = selectedDate.getMonth();
  const currentYear = selectedDate.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  
  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(currentYear, currentMonth, i));
  }

  // Generate deterministic mock appointments explicitly mapped to dates
  const generateMockAppointments = (date: Date) => {
    // Seeded random based on date
    const seed = date.getDate() + date.getMonth() * 31;
    const count = seed % 3 === 0 ? 0 : (seed % 6) + 1; // 0 to 6 apps
    if (count === 0) return [];
    
    return Array.from({ length: count }).map((_, i) => {
       const patIndex = (seed + i) % mockPatients.length;
       return {
         id: `appt_${seed}_${i}`,
         patientId: mockPatients[patIndex].id,
         time: `${9 + i}:00 AM`,
         status: 'upcoming',
         reason: 'Routine checkup and follow up.'
       };
    });
  };

  const selectedDayAppts = selectedDate ? generateMockAppointments(selectedDate) : [];

  const handleUpdateQueue = (apptId: string, minutes: string) => {
    toast({
      title: 'Queue Updated',
      description: `Patient notified: Estimated wait time is ${minutes} mins.`,
    });
  };

  return (
    <div className={`max-w-7xl mx-auto space-y-8`}>
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{t('nav.doctor')} Dashboard</h1>
          <p className="text-lg text-muted-foreground mt-1">Manage your active schedule</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Full Interactive Calendar Base */}
        <div className="lg:col-span-3">
          <GlassCard className="p-0 overflow-hidden shadow-xl">
            <div className="bg-muted/50 border-b border-border px-6 py-4 flex items-center justify-between">
               <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                 <CalendarDays className="text-primary w-6 h-6" />
                 {selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
               </h2>
               <div className="flex gap-2">
                 <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date(currentYear, currentMonth - 1, 1))}>Previous</Button>
                 <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())}>Today</Button>
                 <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date(currentYear, currentMonth + 1, 1))}>Next</Button>
               </div>
            </div>
            <div className="grid grid-cols-7 gap-px bg-border">
               {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                 <div key={day} className="bg-muted/60 p-2 text-center text-sm font-semibold text-muted-foreground">
                   {day}
                 </div>
               ))}
               {calendarDays.map((date, idx) => {
                 if (!date) return <div key={idx} className="bg-card/50 min-h-[120px] opacity-40"></div>;
                 
                 const dtString = date.toISOString().split('T')[0];
                 const isToday = dtString === today.toISOString().split('T')[0];
                 const isSelected = selectedDate && dtString === selectedDate.toISOString().split('T')[0];
                 const apptCount = generateMockAppointments(date).length;

                 return (
                   <div 
                     key={idx} 
                     onClick={() => setSelectedDate(date)}
                     className={`min-h-[120px] p-3 transition-colors cursor-pointer flex flex-col items-start 
                       ${isSelected ? 'bg-primary/15 border-2 border-primary z-10' : 'bg-card/85 hover:bg-muted/60'}
                     `}
                   >
                     <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold mb-2
                       ${isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'}
                     `}>
                       {date.getDate()}
                     </span>
                     
                     {apptCount > 0 && (
                       <Badge variant={isSelected ? 'default' : 'secondary'} className="w-full justify-center">
                         {apptCount} Patients
                       </Badge>
                     )}
                   </div>
                 );
               })}
            </div>
          </GlassCard>
        </div>

        {/* Schedule View Details */}
        <div className="lg:col-span-3">
          <GlassCard className="shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Clock className="w-6 h-6 text-primary" /> Daily Schedule Stream
              </h2>
              <p className="text-base font-bold text-muted-foreground border border-border px-4 py-2 rounded-xl bg-muted/50">
                {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
            
            <div className="space-y-4">
              {selectedDayAppts.length === 0 && (
                <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-muted/30">
                  <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-60" />
                  <p className="text-lg text-muted-foreground font-medium">No appointments scheduled for this date.</p>
                </div>
              )}
              {selectedDayAppts.map((a, index) => {
                const pat = mockPatients.find(p => p.id === a.patientId);
                return (
                  <div key={a.id} className="relative pl-8 py-2">
                    <div className="absolute left-[15px] top-4 bottom-[-20px] w-0.5 bg-border"></div>
                    <div className="absolute left-1.5 top-3 w-7 h-7 rounded-full bg-card border-4 border-primary z-10 flex items-center justify-center"></div>
                    
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between p-5 rounded-2xl bg-muted/40 shadow-sm border border-border gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <span className="font-black text-xl text-primary bg-primary/10 px-3 py-1 rounded-lg">{a.time}</span>
                          <span className="font-bold text-xl text-foreground">{pat?.name || 'Patient Unknown'}</span>
                          <Badge variant="outline" className="text-cliniq-success border-cliniq-success/40 uppercase">Q-Pos: {index + 1}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium pl-1">{a.reason}</p>
                      </div>
                      
                      <div className="flex flex-col gap-3 min-w-[240px]">
                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-border bg-card/80">
                          <div className="flex items-center gap-1.5 px-1">
                            <Bell className="w-4 h-4 text-cliniq-warning" />
                            <span className="text-xs font-bold uppercase text-cliniq-warning tracking-wider">Delay</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Input 
                              placeholder="Mins..." 
                              className="w-16 h-8 text-center text-sm font-bold"
                              defaultValue={index * 15}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleUpdateQueue(a.id, e.currentTarget.value);
                              }}
                            />
                            <Button size="sm" variant="secondary" className="h-8 text-xs font-bold" onClick={(e) => {
                              const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                              handleUpdateQueue(a.id, input.value);
                            }}>Send</Button>
                          </div>
                        </div>
                        <Button className="w-full font-bold shadow-md" onClick={() => navigate(`/doctor/patient/${a.patientId}`)}>
                          Open Medical Chart <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default DoctorOverview;
