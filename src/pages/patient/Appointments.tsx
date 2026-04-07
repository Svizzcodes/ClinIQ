import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Badge } from '@/components/ui/badge';
import { mockDoctors } from '@/data/mockData';
import { CalendarDays } from 'lucide-react';

const Appointments = () => {
  const { user } = useAuth();
  const { getPatientAppointments } = useApp();
  const { t } = useLanguage();
  if (!user) return null;
  const appts = getPatientAppointments(user.id);
  const upcoming = appts.filter(a => a.status === 'upcoming');
  const past = appts.filter(a => a.status !== 'upcoming');

  const renderAppt = (a: typeof appts[0]) => {
    const doc = mockDoctors.find(d => d.id === a.doctorId);
    return (
      <div key={a.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
        <div>
          <p className="font-medium text-foreground">{doc?.name}</p>
          <p className="text-sm text-muted-foreground">{doc?.department} • {doc?.hospital}</p>
          <p className="text-xs text-muted-foreground mt-1">{a.reason}</p>
        </div>
        <div className="text-right">
          <p className="font-medium text-foreground">{a.date}</p>
          <p className="text-sm text-muted-foreground">{a.time}</p>
          <Badge variant={a.status === 'upcoming' ? 'default' : 'secondary'} className="mt-1">{a.status}</Badge>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
        <CalendarDays className="h-8 w-8 text-primary" /> {t('patient.appointments')}
      </h1>
      <GlassCard>
        <h2 className="text-lg font-semibold mb-4">Upcoming</h2>
        <div className="space-y-3">{upcoming.length ? upcoming.map(renderAppt) : <p className="text-muted-foreground text-sm">No upcoming appointments</p>}</div>
      </GlassCard>
      <GlassCard>
        <h2 className="text-lg font-semibold mb-4">Past</h2>
        <div className="space-y-3">{past.length ? past.map(renderAppt) : <p className="text-muted-foreground text-sm">No past appointments</p>}</div>
      </GlassCard>
    </div>
  );
};

export default Appointments;
