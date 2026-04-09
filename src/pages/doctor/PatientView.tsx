import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import GlassCard from '@/components/GlassCard';
import HealthTimeline from '@/components/HealthTimeline';
import { mockPatients } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, User, AlertTriangle, FileText } from 'lucide-react';
import { PatientProgressLog } from '@/components/doctor/PatientProgressLog';
import { VoiceRecorder } from '@/components/shared/VoiceRecorder';
import { BillingModule } from '@/components/doctor/BillingModule';
import { VisitSummaryReport } from '@/components/shared/VisitSummaryReport';
import { useAuth } from '@/contexts/AuthContext';
import { Bill, BillItem, PatientLog, VoiceRecordSummary, FollowUp, Report } from '@/types';
import { Input } from '@/components/ui/input';

const PatientView = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const { getPatientTimeline, getPatientReports, getPatientFollowUps, toggleFollowUp } = useApp();
  const navigate = useNavigate();
  const [showSummary, setShowSummary] = React.useState(false);
  const [activeBill, setActiveBill] = React.useState<Bill | undefined>();
  const [activeLog, setActiveLog] = React.useState<PatientLog | undefined>();
  const [activeVoiceSummary, setActiveVoiceSummary] = React.useState<VoiceRecordSummary | undefined>();
  const [activeReport, setActiveReport] = React.useState<Report | null>(null);
  
  // Follow Up Management State
  const initialFollowUps = getPatientTimeline(id!).filter(e => e.type === 'followup') as unknown as FollowUp[]; 
  const [localFollowUps, setLocalFollowUps] = React.useState<FollowUp[]>([]);
  const [newFollowUp, setNewFollowUp] = React.useState('');

  const patient = mockPatients.find(p => p.id === id);

  React.useEffect(() => {
    if (patient) {
      setLocalFollowUps(mockPatients.length > 0 ? [] : []); // Fetch mock if needed. In this case we'll rely on global or local.
      // Fetching from AppContext directly
    }
  }, [patient]);

  const handleGenerateBill = (items: BillItem[], total: number) => {
    setActiveBill({
      id: `bill_${Date.now()}`,
      patientId: id!,
      doctorId: user?.id || '',
      date: new Date().toISOString(),
      items,
      total,
      status: 'pending'
    });
    setShowSummary(true);
  };

  if (!patient) return <p className="text-center p-10 text-muted-foreground font-semibold">Patient not found</p>;

  const timeline = getPatientTimeline(patient.id);
  const reports = getPatientReports(patient.id);
  const followUps = getPatientFollowUps(patient.id);
  const abnormals = reports.flatMap(r => r.results).filter(r => r.status !== 'normal');

  const handleAddFollowUp = () => {
    if (!newFollowUp) return;
    // We are simulating adding a follow-up directly here locally for the mock
    setLocalFollowUps(prev => [...prev, { id: `f_${Date.now()}`, patientId: patient.id, type: 'appointment', message: newFollowUp, date: new Date().toISOString().split('T')[0], completed: false }]);
    setNewFollowUp('');
  };

  const combinedFollowUps = [...followUps, ...localFollowUps];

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

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <PatientProgressLog onAddLog={(log) => setActiveLog({ ...log, id: `log_${Date.now()}`, date: new Date().toISOString() })} />
          <VoiceRecorder onSummaryGenerated={(summary) => setActiveVoiceSummary({ ...summary, id: `vs_${Date.now()}`, date: new Date().toISOString() })} />
        </div>
        <div className="space-y-6">
          <BillingModule patientId={patient.id} doctorId={user?.id || ''} onGenerateBill={handleGenerateBill} />
          
          <GlassCard className="border-border">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><User className="w-5 h-5" /> Active Follow-Ups</h2>
            <div className="space-y-2 mb-4">
              {combinedFollowUps.map(f => (
                <div key={f.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 shadow-sm p-2 rounded-xl text-sm border border-border">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={f.completed} onChange={() => toggleFollowUp(f.id)} className="rounded" />
                    <span className={f.completed ? 'line-through opacity-50' : ''}>{f.message}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">{f.date}</Badge>
                </div>
              ))}
              {combinedFollowUps.length === 0 && <p className="text-xs text-muted-foreground italic">No active follow ups.</p>}
            </div>
            <div className="flex gap-2">
              <Input placeholder="New follow up task..." value={newFollowUp} onChange={(e) => setNewFollowUp(e.target.value)} className="bg-white dark:bg-slate-900 border-border h-8 text-sm" />
              <Button size="sm" onClick={handleAddFollowUp} className="h-8">Add</Button>
            </div>
          </GlassCard>
        </div>
      </div>

      <GlassCard>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Patient Reports</h2>
        {reports.length === 0 ? (
          <p className="text-muted-foreground text-sm italic">No reports uploaded yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {reports.map(r => (
               <div key={r.id} className="p-4 bg-muted/50 rounded-xl border flex items-center justify-between">
                 <div>
                   <p className="font-semibold text-foreground">{r.title}</p>
                   <p className="text-xs text-muted-foreground">{r.date} • {r.hospital}</p>
                 </div>
                 <Button size="sm" variant="outline" onClick={() => setActiveReport(r)}>View Analysis</Button>
               </div>
            ))}
          </div>
        )}

        <h2 className="text-lg font-semibold mb-4 mt-8 pt-4 border-t">Complete Medical History</h2>
        <HealthTimeline events={timeline} />
      </GlassCard>

      {/* Render Full-Screen Summary Overlay when triggered */}
      {showSummary && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 overflow-y-auto p-4 md:p-10 flex items-start justify-center">
          <div className="w-full max-w-4xl animate-in slide-in-from-bottom-8">
            <VisitSummaryReport
              bill={activeBill}
              log={activeLog}
              voiceSummary={activeVoiceSummary}
              patientName={patient.name}
              doctorId={user?.id || ''}
              date={new Date().toISOString()}
              onClose={() => setShowSummary(false)}
              viewerRole="doctor"
            />
          </div>
        </div>
      )}

      {/* Render Active Medical Report Detail */}
      {activeReport && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 overflow-y-auto p-4 md:p-10 flex items-start justify-center">
          <div className="w-full max-w-4xl bg-card text-card-foreground rounded-2xl shadow-xl border overflow-hidden animate-in slide-in-from-bottom-8 p-6 mt-10">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold">{activeReport.title}</h2>
               <Button variant="ghost" onClick={() => setActiveReport(null)}>Close</Button>
             </div>
             
             {activeReport.aiSummary?.doctorView && (
               <div className="mb-6">
                 <h3 className="text-lg font-semibold mb-2">Clinical Analysis Summary</h3>
                 <p className="text-muted-foreground mb-4">{activeReport.aiSummary.doctorView.clinicalSummary}</p>
                 <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/50 rounded-xl">
                      <p className="font-medium mb-3">Key Findings</p>
                      {activeReport.aiSummary.doctorView.keyFindings.map((f, i) => <p key={i} className="text-sm text-muted-foreground mb-1">• {f}</p>)}
                    </div>
                    <div className="p-4 bg-destructive/5 rounded-xl border border-destructive/10">
                      <p className="font-medium text-destructive mb-3">Abnormal Values</p>
                      {activeReport.aiSummary.doctorView.abnormalValues.map((v, i) => <p key={i} className="text-sm text-destructive/80 mb-1">⚠ {v}</p>)}
                    </div>
                 </div>
               </div>
             )}

             <h3 className="text-lg font-semibold mb-3">Detailed Parameters</h3>
             <table className="w-full text-sm text-left border rounded-lg overflow-hidden">
               <thead className="bg-muted text-muted-foreground">
                 <tr>
                   <th className="px-4 py-3">Parameter</th>
                   <th className="px-4 py-3">Value</th>
                   <th className="px-4 py-3">Normal Range</th>
                   <th className="px-4 py-3">Status</th>
                 </tr>
               </thead>
               <tbody>
                 {activeReport.results.map((res, i) => (
                   <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                     <td className="px-4 py-3 font-medium">{res.parameter}</td>
                     <td className="px-4 py-3 font-mono">{res.value}</td>
                     <td className="px-4 py-3 text-muted-foreground">{res.normalRange}</td>
                     <td className="px-4 py-3">
                       <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${res.status === 'normal' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : res.status === 'critical' ? 'bg-red-500 text-white' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                         {res.status}
                       </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientView;
