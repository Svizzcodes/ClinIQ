import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Report, ReportType, ReportResult, AISummary } from '@/types';
import { Upload, AlertTriangle, CheckCircle, FileText, Brain, ArrowRight, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const reportTypes: { value: ReportType; label: string }[] = [
  { value: 'blood_test', label: 'Blood Test' },
  { value: 'xray', label: 'X-Ray' },
  { value: 'mri', label: 'MRI' },
  { value: 'ct_scan', label: 'CT Scan' },
  { value: 'ecg', label: 'ECG' },
  { value: 'urine_test', label: 'Urine Test' },
  { value: 'ultrasound', label: 'Ultrasound' },
];

const generateMockAI = (type: ReportType): { results: ReportResult[]; aiSummary: AISummary } => ({
  results: [
    { parameter: 'Parameter 1', value: 'Within range', normalRange: 'Normal', status: 'normal' },
    { parameter: 'Parameter 2', value: 'Slightly elevated', normalRange: 'Normal range', status: 'abnormal' },
  ],
  aiSummary: {
    patientView: {
      explanation: 'Your report shows mostly normal values with one parameter slightly outside the normal range.',
      meaning: 'This is not immediately concerning but should be monitored over time.',
      nextSteps: ['Follow up with your doctor', 'Maintain a healthy diet', 'Recheck in 3 months'],
    },
    doctorView: {
      clinicalSummary: `${type.replace('_', ' ')} results show mild deviations. No acute findings. Recommend follow-up.`,
      keyFindings: ['One parameter slightly elevated', 'All other values within normal limits'],
      abnormalValues: ['Parameter 2: Slightly elevated'],
    },
  },
});

const UploadReport = () => {
  const { user } = useAuth();
  const { addReport, checkDuplicate, getRecommendedDoctors } = useApp();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [type, setType] = useState<ReportType>('blood_test');
  const [hospital, setHospital] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<Report | null>(null);
  const [duplicate, setDuplicate] = useState<string | null>(null);

  if (!user) return null;

  const handleUpload = async () => {
    if (!file || !hospital) {
      toast({ title: 'Missing Info', description: 'Please select a file and enter hospital name.', variant: 'destructive' });
      return;
    }

    // Check duplicate
    const dup = checkDuplicate(user.id, type);
    if (dup) {
      setDuplicate(dup.date);
    }

    setAnalyzing(true);

    // Simulate AI analysis delay
    await new Promise(r => setTimeout(r, 2000));

    const { results, aiSummary } = generateMockAI(type);
    const newReport: Report = {
      id: `r_${Date.now()}`,
      patientId: user.id,
      type,
      title: reportTypes.find(r => r.value === type)?.label || type,
      date: new Date().toISOString().split('T')[0],
      hospital,
      results,
      aiSummary,
      isDuplicate: !!dup,
      duplicateDate: dup?.date,
    };

    addReport(newReport);
    setResult(newReport);
    setAnalyzing(false);
    toast({ title: 'Report Analyzed', description: 'AI analysis complete. View results below.' });
  };

  const recommendedDoctors = result ? getRecommendedDoctors(result.type) : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{t('patient.upload')}</h1>

      {!result ? (
        <GlassCard>
          {/* Privacy Notice */}
          <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg mb-6">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-sm text-muted-foreground">Your data is redacted before AI processing. Reports are watermarked with your username.</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={type} onValueChange={v => setType(v as ReportType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {reportTypes.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Hospital / Lab Name</Label>
              <Input value={hospital} onChange={e => setHospital(e.target.value)} placeholder="Enter hospital or lab name" />
            </div>

            <div className="space-y-2">
              <Label>Upload Report File</Label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-2">Drag & drop or click to upload</p>
                <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files?.[0] || null)} className="max-w-xs mx-auto" />
                {file && <p className="text-sm text-cliniq-success mt-2">✓ {file.name}</p>}
              </div>
            </div>

            {duplicate && (
              <div className="flex items-center gap-2 p-3 bg-cliniq-warning/10 border border-cliniq-warning/30 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-cliniq-warning" />
                <span className="text-sm">{t('common.duplicate')} {duplicate} — {t('common.avoidRepetition')}</span>
              </div>
            )}

            <Button onClick={handleUpload} disabled={analyzing} className="w-full">
              {analyzing ? (
                <><span className="animate-spin mr-2">⏳</span> Analyzing with AI...</>
              ) : (
                <><Brain className="h-4 w-4 mr-2" /> Analyze Report</>
              )}
            </Button>
          </div>
        </GlassCard>
      ) : (
        <>
          {/* Watermark overlay */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 opacity-[0.06] rotate-[-15deg]">
              <span className="text-6xl font-bold text-foreground select-none">{user.name}</span>
            </div>

            {result.isDuplicate && (
              <div className="flex items-center gap-2 p-3 bg-cliniq-warning/10 border border-cliniq-warning/30 rounded-lg mb-4">
                <AlertTriangle className="h-5 w-5 text-cliniq-warning" />
                <span className="text-sm font-medium">Duplicate detected: This test was already done on {result.duplicateDate}. Consider avoiding repetition.</span>
              </div>
            )}

            <Tabs defaultValue="patient">
              <TabsList className="mb-4">
                <TabsTrigger value="patient">Patient View</TabsTrigger>
                <TabsTrigger value="doctor">Doctor View</TabsTrigger>
              </TabsList>

              <TabsContent value="patient">
                <GlassCard>
                  <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" /> Your Report Summary
                  </h3>
                  <p className="text-foreground mb-3">{result.aiSummary?.patientView.explanation}</p>
                  <div className="p-3 bg-primary/5 rounded-lg mb-3">
                    <p className="font-medium text-foreground mb-1">What this means:</p>
                    <p className="text-sm text-muted-foreground">{result.aiSummary?.patientView.meaning}</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-2">What to do next:</p>
                    <ul className="space-y-1">
                      {result.aiSummary?.patientView.nextSteps.map((step, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-cliniq-success shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </GlassCard>
              </TabsContent>

              <TabsContent value="doctor">
                <GlassCard>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Clinical Summary</h3>
                  <p className="text-foreground mb-4">{result.aiSummary?.doctorView.clinicalSummary}</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="font-medium text-foreground mb-2">Key Findings</p>
                      {result.aiSummary?.doctorView.keyFindings.map((f, i) => (
                        <p key={i} className="text-sm text-muted-foreground">• {f}</p>
                      ))}
                    </div>
                    <div className="p-3 bg-destructive/5 rounded-lg">
                      <p className="font-medium text-destructive mb-2">Abnormal Values</p>
                      {result.aiSummary?.doctorView.abnormalValues.map((v, i) => (
                        <p key={i} className="text-sm text-destructive/80">⚠ {v}</p>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              </TabsContent>
            </Tabs>
          </div>

          {/* Smart Routing */}
          <GlassCard className="border-l-4 border-l-accent">
            <h3 className="text-lg font-semibold text-foreground mb-2">🧭 Smart Doctor Routing</h3>
            <p className="text-sm text-muted-foreground mb-3">Based on your {result.title}, we recommend these specialists:</p>
            <div className="space-y-2">
              {recommendedDoctors.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.department} • {doc.hospital} • ⭐ {doc.rating}</p>
                  </div>
                  <Button size="sm" onClick={() => navigate('/patient/find-doctor')}>
                    {t('common.book')} <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          </GlassCard>

          <Button variant="outline" onClick={() => { setResult(null); setFile(null); setDuplicate(null); setHospital(''); }}>
            Upload Another Report
          </Button>
        </>
      )}
    </div>
  );
};

export default UploadReport;
