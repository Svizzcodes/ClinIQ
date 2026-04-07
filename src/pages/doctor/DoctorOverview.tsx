import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import GlassCard from '@/components/GlassCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { mockPatients } from '@/data/mockData';
import { CalendarDays, Users, ArrowRight } from 'lucide-react';

const DoctorOverview = () => {
  const { user } = useAuth();
  const { getDoctorAppointments, getDoctorPatientIds } = useApp();
  const navigate = useNavigate();
  if (!user) return null;

  const appts = getDoctorAppointments(user.id);
  const todayAppts = appts.filter(a => a.status === 'upcoming');
  const patientIds = getDoctorPatientIds(user.id);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground">Today's Schedule</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><CalendarDays className="h-6 w-6 text-primary" /></div>
            <div><p className="text-2xl font-bold">{todayAppts.length}</p><p className="text-sm text-muted-foreground">Today's Appointments</p></div>
          </div>
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"><Users className="h-6 w-6 text-accent" /></div>
            <div><p className="text-2xl font-bold">{patientIds.length}</p><p className="text-sm text-muted-foreground">Assigned Patients</p></div>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="text-lg font-semibold mb-4">Upcoming Appointments</h2>
        <div className="space-y-3">
          {todayAppts.length === 0 && <p className="text-muted-foreground text-sm">No appointments scheduled</p>}
          {todayAppts.map(a => {
            const pat = mockPatients.find(p => p.id === a.patientId);
            return (
              <div key={a.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div>
                  <p className="font-medium text-foreground">{pat?.name || 'Patient'}</p>
                  <p className="text-sm text-muted-foreground">{a.reason}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-medium">{a.time}</p>
                    <Badge>{a.status}</Badge>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/doctor/patient/${a.patientId}`)}>
                    View <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Patient List */}
      <GlassCard>
        <h2 className="text-lg font-semibold mb-4">My Patients</h2>
        <div className="space-y-3">
          {patientIds.map(pid => {
            const pat = mockPatients.find(p => p.id === pid);
            if (!pat) return null;
            return (
              <div key={pid} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted" onClick={() => navigate(`/doctor/patient/${pid}`)}>
                <div>
                  <p className="font-medium text-foreground">{pat.name}</p>
                  <p className="text-xs text-muted-foreground">Age: {pat.age} • Blood: {pat.bloodGroup}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

export default DoctorOverview;
