import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { mockDoctors } from '@/data/mockData';
import { Activity, FileText, CalendarDays, Brain, AlertTriangle, ArrowRight } from 'lucide-react';

const PatientOverview = () => {
  const { user } = useAuth();
  const { getPatientReports, getPatientAppointments, getPatientFollowUps } = useApp();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (!user) return null;

  const reports = getPatientReports(user.id);
  const appointments = getPatientAppointments(user.id);
  const followUps = getPatientFollowUps(user.id);
  const upcoming = appointments.filter(a => a.status === 'upcoming');
  const pendingFollowUps = followUps.filter(f => !f.completed);
  const abnormalCount = reports.flatMap(r => r.results).filter(r => r.status !== 'normal').length;

  const healthScore = Math.max(40, 100 - abnormalCount * 8);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{t('patient.overview')}</h1>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="cursor-pointer" onClick={() => navigate('/patient/history')}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{reports.length}</p>
              <p className="text-sm text-muted-foreground">Reports</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="cursor-pointer" onClick={() => navigate('/patient/appointments')}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <CalendarDays className="h-6 w-6 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{upcoming.length}</p>
              <p className="text-sm text-muted-foreground">Upcoming</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="cursor-pointer" onClick={() => navigate('/patient/follow-ups')}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-cliniq-warning/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-cliniq-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{pendingFollowUps.length}</p>
              <p className="text-sm text-muted-foreground">Pending Follow-ups</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-cliniq-success/10 flex items-center justify-center">
              <Activity className="h-6 w-6 text-cliniq-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{healthScore}%</p>
              <p className="text-sm text-muted-foreground">Health Score</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Reports */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Reports</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/patient/history')}>
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {reports.slice(0, 3).map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <p className="font-medium text-foreground">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.hospital} • {r.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  {r.isDuplicate && <Badge variant="outline" className="text-cliniq-warning border-cliniq-warning/30">Duplicate</Badge>}
                  {r.results.some(res => res.status === 'critical') && <Badge variant="destructive">Critical</Badge>}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Upcoming Appointments */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Upcoming Appointments</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/patient/appointments')}>
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {upcoming.length === 0 && <p className="text-muted-foreground text-sm">No upcoming appointments</p>}
            {upcoming.map(a => {
              const doc = mockDoctors.find(d => d.id === a.doctorId);
              return (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium text-foreground">{doc?.name}</p>
                    <p className="text-xs text-muted-foreground">{doc?.department} • {a.date} at {a.time}</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-0">{a.status}</Badge>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* AI Health Guidance Preview */}
      <GlassCard className="border-l-4 border-l-primary">
        <div className="flex items-start gap-4">
          <Brain className="h-8 w-8 text-primary shrink-0" />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground mb-1">AI Health Guidance Available</h2>
            <p className="text-sm text-muted-foreground mb-3">Based on your reports, we have personalized health recommendations for you.</p>
            <Button size="sm" onClick={() => navigate('/patient/guidance')}>
              View Guidance <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default PatientOverview;
