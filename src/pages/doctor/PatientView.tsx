import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import GlassCard from '@/components/GlassCard';
import HealthTimeline from '@/components/HealthTimeline';
import { mockPatients } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, User, AlertTriangle } from 'lucide-react';

const PatientView = () => {
  const { id } = useParams<{ id: string }>();
  const { getPatientTimeline, getPatientReports } = useApp();
  const navigate = useNavigate();

  const patient = mockPatients.find(p => p.id === id);
  if (!patient) return <p>Patient not found</p>;

  const timeline = getPatientTimeline(patient.id);
  const reports = getPatientReports(patient.id);
  const abnormals = reports.flatMap(r => r.results).filter(r => r.status !== 'normal');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate('/doctor')}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>

      <GlassCard>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{patient.name}</h1>
            <p className="text-muted-foreground">Age: {patient.age} • Blood Group: {patient.bloodGroup} • {patient.phone}</p>
            {patient.allergies.length > 0 && (
              <div className="flex gap-1 mt-1">{patient.allergies.map(a => <Badge key={a} variant="destructive" className="text-xs">{a}</Badge>)}</div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* AI Summary */}
      {reports.length > 0 && reports[0].aiSummary && (
        <GlassCard className="border-l-4 border-l-primary">
          <h2 className="text-lg font-semibold mb-2">AI Clinical Summary</h2>
          <p className="text-muted-foreground mb-3">{reports[0].aiSummary.doctorView.clinicalSummary}</p>
          {abnormals.length > 0 && (
            <div className="flex items-start gap-2 p-3 bg-destructive/5 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-destructive mb-1">Risk Indicators</p>
                {abnormals.slice(0, 5).map((a, i) => <p key={i} className="text-sm text-destructive/80">• {a.parameter}: {a.value} ({a.status})</p>)}
              </div>
            </div>
          )}
        </GlassCard>
      )}

      <GlassCard>
        <h2 className="text-lg font-semibold mb-4">Complete Medical History</h2>
        <HealthTimeline events={timeline} />
      </GlassCard>
    </div>
  );
};

export default PatientView;
